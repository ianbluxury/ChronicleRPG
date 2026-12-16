'use strict';
const { Pool }=require('pg');
const {createHash}=require('node:crypto');
const E=require('../lib/chronicle-engine.js');
const {TABLES,need,obj,key,stable,planCommit,planUndo,planMutation,planRestore}=E;
let pool;
function getPool(){if(!pool){need(process.env.CHRONICLE_DATABASE_URL,'Managed database is not configured');pool=new Pool({connectionString:process.env.CHRONICLE_DATABASE_URL,max:3,connectionTimeoutMillis:10000,idleTimeoutMillis:10000});}return pool;}
const mutations=new Set(['commitTurn','undoTurn','restoreCopy','editCampaign','editNpcs','editChapter','setPortrait','deleteCampaign']);
const capabilities={ok:true,protocol:2,atomicCommit:true,atomicUndo:true,chunkStorage:true,manualEdits:true,consistentLoad:true,pagedBundle:true,restoreCopy:true,continuityGuard:true,knowledgeRegressionGuard:true,epistemicAudit:true,independentVerification:true,beliefEvolution:true,informationPropagation:true,powerGrowth:true,worldIntegrity:true,durableMemory:true,managedNeon:true,sheetName:'Chronicle managed database'};
const safeHost=h=>typeof h==='string'&&[process.env.VERCEL_URL,process.env.VERCEL_BRANCH_URL,'chronicle-rpg-personal-preview.vercel.app'].filter(Boolean).includes(h);
function authorized(req){return safeHost(req.headers.host)&&req.headers.origin==='https://'+req.headers.host&&req.headers['x-chronicle-client']==='managed-v1'&&(!req.headers['sec-fetch-site']||req.headers['sec-fetch-site']==='same-origin');}
function send(res,status,data){res.statusCode=status;res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('Cache-Control','private, no-store');res.setHeader('X-Content-Type-Options','nosniff');res.end(JSON.stringify(data));}
const vals=m=>Array.from(m.values(),r=>r.value);
const hash=s=>createHash('sha256').update(s).digest('hex');
async function fetchTables(db,names,cid=null,turnId=null){
 const t=Object.fromEntries(TABLES.map(n=>[n,new Map()]));
 const q=await db.query("SELECT table_name,record_key,payload FROM chronicle_store.records WHERE table_name=ANY($1::text[]) AND ($2::text IS NULL OR (table_name='App_Campaigns' AND record_key=$2) OR (table_name IN ('App_Characters','App_Turns') AND lookup_campaign=$2) OR (table_name='App_Turns' AND record_key=$3) OR table_name='App_Portraits') ORDER BY table_name,record_key",[names,cid,turnId]);
 for(const r of q.rows)t[r.table_name].set(r.record_key,{index:t[r.table_name].size,value:JSON.parse(r.payload)});
 return t;
}
async function applyWrites(db,p){for(const w of p.writes){need(TABLES.includes(w.table),'Invalid table write');if(w.data===null){need(typeof w.key==='string','Invalid deletion key');await db.query('DELETE FROM chronicle_store.records WHERE table_name=$1 AND record_key=$2',[w.table,w.key]);}else{const d=w.data;need(d&&typeof d.key==='string'&&typeof d.payload==='string','Invalid planned write');await db.query('INSERT INTO chronicle_store.records(table_name,record_key,payload,source_timestamp) VALUES($1,$2,$3,$4) ON CONFLICT(table_name,record_key) DO UPDATE SET payload=EXCLUDED.payload,source_timestamp=EXCLUDED.source_timestamp',[w.table,d.key,d.payload,d.sourceTimestamp]);}}}
async function bundle(db,b,first){
 need(key(b.campaignId),'Invalid campaign ID');
 const id=b.campaignId,q=await db.query("SELECT payload FROM chronicle_store.records WHERE table_name='App_Campaigns' AND record_key=$1",[id]);need(q.rowCount===1,'Campaign not found');
 const campaign=JSON.parse(q.rows[0].payload),world=String(campaign.state.world||'').toLowerCase().trim();
 const tk=await db.query("SELECT md5(string_agg(md5(record_key)||lookup_digest,'' ORDER BY table_name,record_key)) AS token FROM chronicle_store.records WHERE lookup_campaign=$1 OR (table_name='App_Portraits' AND lookup_world=$2)",[id,world]);
 const token=tk.rows[0].token;
 if(!first)need(b.bundleToken===token,'Campaign changed during load; reload.');
 const after=first?0:b.afterTurn;need(Number.isSafeInteger(after)&&after>=0,'Invalid page cursor');
 const meta=(await db.query("SELECT record_key,lookup_turn,lookup_bytes FROM chronicle_store.records WHERE table_name='App_Turns' AND lookup_campaign=$1 AND lookup_turn>$2 ORDER BY lookup_turn LIMIT 21",[id,after])).rows;
 let bytes=0;const keys=[];
 for(const r of meta){if(keys.length>=20||bytes+r.lookup_bytes>1800000)break;keys.push(r.record_key);bytes+=r.lookup_bytes;}
 need(!meta.length||keys.length,'A chapter exceeds the managed page limit.');
 const rows=keys.length?(await db.query("SELECT payload FROM chronicle_store.records WHERE table_name='App_Turns' AND record_key=ANY($1::text[]) ORDER BY lookup_turn",[keys])).rows:[];
 const turns=rows.map(r=>JSON.parse(r.payload));
 need(turns.length===keys.length,'Campaign history changed during load; reload.');
 const nextAfter=turns.length<meta.length?turns.at(-1).turnNumber:null;
 const response={ok:true,turns,bundleToken:token,nextAfter};
 if(first){
   const nr=await db.query("SELECT payload FROM chronicle_store.records WHERE table_name='App_Characters' AND lookup_campaign=$1 ORDER BY record_key",[id]);
   const pr=await db.query("SELECT payload FROM chronicle_store.records WHERE table_name='App_Portraits' AND lookup_world=$1 ORDER BY record_key",[world]);
   response.campaign=campaign;response.npcs=nr.rows.map(r=>JSON.parse(r.payload));response.portraits=Object.create(null);
   for(const r of pr.rows){const p=JSON.parse(r.payload);response.portraits[p.portrait_key]=p.data_url;}
 }
 need(Buffer.byteLength(JSON.stringify(response))<4200000,'Bundle page exceeds the transport limit; contact developer.');
 return response;
}
async function dispatch(db,b){
 if(b.action==='ping')return capabilities;
 if(b.action==='getBundle'||b.action==='getBundlePage')return bundle(db,b,b.action==='getBundle');
 if(b.action==='listCampaigns'||b.action==='getCampaign'){
   const t=await fetchTables(db,['App_Campaigns'],b.action==='getCampaign'?b.id:null);
   return b.action==='listCampaigns'?{ok:true,campaigns:vals(t.App_Campaigns)}:{ok:true,campaign:t.App_Campaigns.get(b.id)?.value||null};
 }
 if(b.action==='listNpcs'||b.action==='listTurns'){
   need(key(b.campaignId),'Invalid campaign ID');const table=b.action==='listNpcs'?'App_Characters':'App_Turns';const t=await fetchTables(db,[table],b.campaignId);const rows=vals(t[table]);
   return b.action==='listNpcs'?{ok:true,npcs:rows}:{ok:true,turns:rows.sort((a,b)=>a.turnNumber-b.turnNumber)};
 }
 if(b.action==='listPortraits'){
   need(typeof b.world==='string'&&b.world.length<300,'Invalid world');const t=await fetchTables(db,['App_Portraits']);const portraits=Object.create(null);for(const p of vals(t.App_Portraits))if(p.world===b.world)portraits[p.portrait_key]=p.data_url;return {ok:true,portraits};
 }
 need(mutations.has(b.action),'Unsupported managed operation');
 const now=new Date().toISOString();
 if(b.action==='restoreCopy'){const t=await fetchTables(db,TABLES);const p=planRestore(t,b,now);await applyWrites(db,p);return {ok:true,campaign:p.campaign,skippedPortraits:p.skippedPortraits};}
 if(b.action==='commitTurn'){const t=await fetchTables(db,TABLES.slice(0,3),b.row?.id,b.turn?.id);const p=planCommit(t,b,now,hash(stable({row:b.row,npcs:b.npcs,turn:b.turn})));if(!p.duplicate)await applyWrites(db,p);return {ok:true,duplicate:p.duplicate,turnNumber:b.turn.turnNumber,turnId:b.turn.id};}
 if(b.action==='undoTurn'){const t=await fetchTables(db,TABLES.slice(0,3),b.campaignId,b.turnId);const p=planUndo(t,b,now);if(!p.duplicate)await applyWrites(db,p);return {ok:true,duplicate:p.duplicate,campaign:p.row};}
 const names=b.action==='setPortrait'?['App_Portraits']:b.action==='editCampaign'?['App_Campaigns']:b.action==='editNpcs'?['App_Campaigns','App_Characters']:TABLES.slice(0,3);
 const t=await fetchTables(db,names,b.action==='editCampaign'?b.row?.id:b.campaignId||null,b.turnId||null);const p=planMutation(t,b,now);await applyWrites(db,p);return {ok:true};
}
async function handler(req,res){
 if(!safeHost(req.headers.host))return send(res,403,{ok:false,error:'Unapproved deployment host'});
 // Vercel Authentication protects all deployment URLs. Do not publish this project without it.
 if(req.method==='GET'&&req.url.split('?')[0]==='/api/chronicle'){
  try{const q=await getPool().query("SELECT count(*)::int AS records FROM chronicle_store.records");return send(res,200,{ok:true,version:'managed-load-repair',databaseReady:q.rows[0].records>0});}catch(e){return send(res,503,{ok:false,error:'Database unavailable'});}
 }
 if(req.method!=='POST'||!authorized(req))return send(res,403,{ok:false,error:'Same-origin authenticated POST required'});
 let db;
 try{
  const raw=typeof req.body==='string'?req.body:Buffer.isBuffer(req.body)?req.body.toString('utf8'):JSON.stringify(req.body||{});
  need(Buffer.byteLength(raw)<=2000000,'Request too large');const b=JSON.parse(raw);need(obj(b)&&typeof b.action==='string','Invalid request');
  db=await getPool().connect();await db.query('BEGIN');
  await db.query("SET LOCAL statement_timeout='20s'");
  await db.query("SET LOCAL lock_timeout='8s'");
  // Single transaction lock covers every managed write and every coherent read.
  await db.query('SELECT pg_advisory_xact_lock(641729,20125)');
  const data=await dispatch(db,b);
  await db.query('COMMIT');return send(res,200,data);
 }catch(e){if(db){try{await db.query('ROLLBACK');}catch(_){}}
  console.warn('Chronicle request failed', {code:e?.code||null,kind:e?.name||'Error',message:e?.code?'database error':String(e?.message||'Request failed').slice(0,200)});
  const msg=e&&e.code?'Database transaction failed; retry or reload.':String(e?.message||'Request failed').slice(0,600);
  return send(res,200,{ok:false,error:msg});
 }finally{if(db)db.release();}
}
module.exports=handler;
module.exports.dispatch=dispatch;
module.exports.authorized=authorized;
module.exports.applyWrites=applyWrites;
