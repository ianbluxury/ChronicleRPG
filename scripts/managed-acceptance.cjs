'use strict';
/* Run against an authorized acceptance database; everything is rolled back. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{Pool}=require('pg');
if(process.env.CHRONICLE_ACCEPTANCE_ROLLBACK!=='YES'||!process.env.CHRONICLE_DATABASE_URL)throw Error('Set explicit rollback-test opt-in and a restricted acceptance database URL.');
const server=require('../api/chronicle.js'),E=require('../lib/chronicle-engine.js');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const start=html.indexOf('const RPGEngine = (() => {'),end=html.indexOf('\n    })();',start);
assert(start>=0&&end>=0,'Browser engine boundary missing');
const B=Function(html.slice(start,end+'\n    })();'.length)+'\nreturn RPGEngine;')();
const pool=new Pool({connectionString:process.env.CHRONICLE_DATABASE_URL});
const D=server.dispatch;
let count=0;
function check(name,fn){fn();count++;console.log('PASS '+name);}
async function rejects(name,fn){let failed=false;try{await fn()}catch(e){failed=true;}assert(failed,name);count++;console.log('PASS '+name);}
(async()=>{const db=await pool.connect();try{
 await db.query('BEGIN');await db.query('SELECT pg_advisory_xact_lock(641729,20125)');
 const list=await D(db,{action:'listCampaigns'});
 check('campaigns loaded',()=>assert(list.campaigns.length>0));
 const ping=await D(db,{action:'ping'});
 check('managed protocol and world integrity',()=>assert(ping.managedNeon&&ping.worldIntegrity&&ping.atomicCommit&&ping.atomicUndo&&ping.pagedBundle));
 check('same-origin header accepted',()=>assert(server.authorized({headers:{host:'chronicle-rpg-personal-preview.vercel.app',origin:'https://chronicle-rpg-personal-preview.vercel.app','x-chronicle-client':'managed-v1','sec-fetch-site':'same-origin'}})));
 check('cross-origin header rejected',()=>assert(!server.authorized({headers:{host:'chronicle-rpg-personal-preview.vercel.app',origin:'https://other.example','x-chronicle-client':'managed-v1'}})));
 for(const campaign of list.campaigns){
  const id=campaign.id,base=campaign.state,first=await D(db,{action:'getBundle',campaignId:id}),turns=[...first.turns];let next=first.nextAfter;
  while(next!=null){const page=await D(db,{action:'getBundlePage',campaignId:id,afterTurn:next,bundleToken:first.bundleToken});turns.push(...page.turns);next=page.nextAfter;}
  check(id+' complete contiguous chapters',()=>{assert.equal(turns.length,base.turnCount);assert(turns.every((x,i)=>x.turnNumber===i+1));});
  check(id+' original campaign payload',()=>assert.equal(E.stable(first.campaign),E.stable(campaign)));
  let n=0;for(const t of turns){if(t.snapshot){const s=E.restoreCampaignSnapshot(t.snapshot,base);assert.equal(s.turnCount,t.turnNumber-1);n++;}}
  check(id+' all '+n+' rollback snapshots valid',()=>assert(n===base.turnCount-1));
  if(base.continuity?.enabled){console.log('SKIP generic no-op commit for strict campaign; use its dedicated evidence-aware acceptance fixtures');continue;}
  const patch={time:{...base.time},pc:{hpChange:0,staminaChange:0,energyChange:0,moneyChange:0,bounty:null},xp:0,npcs:[],present:base.present||[],chronicle:'Acceptance fixture: no in-world action occurs.'};
  const prose=patch.chronicle,a=B.applyTurnPatch(base,first.npcs,patch,base.turnCount+1,prose);
  const row={...campaign,state:a.nextState},turn={id:id+'-managed-qa-'+(base.turnCount+1),turnNumber:base.turnCount+1,mode:'continue',playerInput:'Acceptance fixture, not gameplay.',prose,statePatch:patch,events:a.events,snapshot:a.snapshot};
  const request={action:'commitTurn',row,npcs:a.upsertedNpcs,turn},receipt=await D(db,request);
  check(id+' actual transactional commit',()=>{assert.equal(receipt.turnNumber,base.turnCount+1);assert(!receipt.duplicate);});
  const again=await D(db,request);check(id+' idempotent commit retry',()=>assert(again.duplicate));
  await rejects(id+' stale bundle rejected',()=>D(db,{action:'getBundlePage',campaignId:id,afterTurn:20,bundleToken:first.bundleToken}));
  const expectedNpcs=Object.fromEntries(Object.keys(a.snapshot.touchedNpcs).map(k=>[k,a.nextNpcs.find(x=>x.id===k)||null]));
  const undo=await D(db,{action:'undoTurn',campaignId:id,turnId:turn.id,expectedState:a.nextState,expectedNpcs});
  check(id+' undo restores state',()=>assert.equal(E.stable(undo.campaign.state),E.stable(base)));
  const loaded=await D(db,{action:'getCampaign',id});
  check(id+' restored readback',()=>assert.equal(E.stable(loaded.campaign.state),E.stable(base)));
  if(base.pc.name==='King D. Kairo'&&base.turnCount===62){
   check('Arlong cash not duplicated',()=>{assert.equal(a.nextState.pc.money,base.pc.money);assert.equal(a.nextState.economy.accounts[0].balance,0);assert.equal(a.nextState.economy.accounts[1].balance,null);});
   await rejects('forged captain blocked',()=>Promise.resolve(E.validateWorldIntegrity(base,patch,'Captain Verrick arrived.')));
   await rejects('duplicate recovered cash blocked',()=>Promise.resolve(E.validateWorldIntegrity(base,{...patch,pc:{...patch.pc,moneyChange:4613000}},'The strongbox pays out again.')));
  }
 }
 await db.query('ROLLBACK');console.log('ALL '+count+' CHECKS PASSED; transaction rolled back.');
}catch(e){try{await db.query('ROLLBACK')}catch(_){}console.error('FAIL '+String(e.message).slice(0,400));process.exitCode=1;}finally{db.release();await pool.end();}})().catch(()=>{console.error('FAIL test runtime');process.exitCode=1;});
