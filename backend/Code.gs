// Chronicle RPG 2.0 — STAGING ONLY. Advanced Google Sheets service required.
function validatePatch(patch, currentDay = 1, opening = false) {
        const fail = message => { throw new Error(message); };
        const obj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
        const str = v => typeof v === 'string' && v.trim().length > 0;
        const num = (v,min,max) => typeof v === 'number' && Number.isSafeInteger(v) && v >= min && v <= max;
        const check = (v, test, label) => { if (v !== undefined && v !== null && !test(v)) fail('Invalid ' + label); };
        const arr = (key, validate) => {
          if (patch[key] === undefined) return;
          if (!Array.isArray(patch[key]) || patch[key].length > 256) fail('Invalid ' + key);
          for (const v of patch[key]) if (!validate(v)) fail('Invalid ' + key + ' entry');
        };
        if (!obj(patch) || !str(patch.chronicle)) fail('Missing state chronicle');
        if (!obj(patch.time) || !num(patch.time.day,opening ? 1 : currentDay,100000) || !str(patch.time.timeOfDay) || !str(patch.time.location)) fail('Invalid or missing timeline');
        if (!obj(patch.pc)) fail('Missing protagonist state');
        for (const key of ['hpChange','staminaChange','energyChange','moneyChange']) check(patch.pc[key],v=>num(v,-1000000000,1000000000),'pc.'+key);
        for (const key of ['level','maxHp','maxStamina','maxEnergy']) check(patch.pc[key],v=>num(v,1,1000000),'pc.'+key);
        for (const key of ['money','abilityPoints','attributePoints']) check(patch.pc[key],v=>num(v,0,1000000000),'pc.'+key);
        check(patch.pc.statusEffects,v=>Array.isArray(v)&&v.every(str),'statusEffects');
        check(patch.xp,v=>num(v,0,1000000),'xp');
        if (!Array.isArray(patch.npcs) || !Array.isArray(patch.present)) fail('Missing NPC or present roster');
        const safeId = v => str(v) && !['__proto__','constructor','prototype'].includes(v.trim().toLowerCase());
        arr('npcs',v=>obj(v)&&safeId(v.id)&&str(v.name)&&(v.health==null||num(v.health,0,100))&&(v.inParty==null||typeof v.inParty==='boolean')&&(v.status==null||['alive','injured','dead','captured'].includes(v.status)));
        arr('present',safeId);
        arr('skills',v=>obj(v)&&str(v.name)&&(v.xp==null||num(v.xp,0,1000000))&&(v.level==null||num(v.level,1,1000000)));
        arr('items',v=>obj(v)&&str(v.name)&&(opening?num(v.qty,1,1000000000):num(v.change,-1000000000,1000000000)));
        arr('newAbilities',v=>obj(v)&&str(v.name));
        arr('abilities',v=>obj(v)&&str(v.name));
        arr('titles',str);
        arr('factions',v=>obj(v)&&str(v.name));
        arr('quests',v=>obj(v)&&str(v.title)&&(v.dueDay==null||num(v.dueDay,1,100000))&&(v.type==null||['quest','clock'].includes(v.type))&&(v.status==null||['active','completed','failed'].includes(v.status)));
        arr('witnesses',safeId);
        const slugId=v=>typeof v==='string'&&/^[a-z0-9][a-z0-9_-]{0,79}$/.test(v)&&safeId(v);
        arr('techniques',v=>obj(v)&&slugId(v.id)&&v.id!=='off'&&str(v.name)&&v.name.length<=120&&['strike','guard','evade','form'].includes(v.kind)&&num(v.energyCost,0,100000)&&num(v.staminaCost,0,100000)&&num(v.bonus,0,40)&&(v.kind!=='form'||num(v.duration,1,20)));
        arr('techniquePractice',v=>obj(v)&&slugId(v.id)&&num(v.xp,0,60));
        arr('injuries',v=>obj(v)&&slugId(v.id)&&str(v.label)&&v.label.length<=160&&num(v.severity,1,3)&&(v.recoverDay==null||num(v.recoverDay,1,100000)));
        arr('injuryRecovery',slugId);
        arr('universePractice',v=>obj(v)&&slugId(v.id)&&num(v.xp,1,100)&&str(v.evidence)&&v.evidence.length<=240&&(v.milestone==null||typeof v.milestone==='boolean'));
        arr('canonEvents',v=>obj(v)&&slugId(v.id)&&str(v.title)&&v.title.length<=160&&str(v.baseline)&&v.baseline.length<=600&&['planned','occurred','diverged','averted'].includes(v.status)&&(v.dueDay==null||num(v.dueDay,1,100000))&&(v.status==='planned'||(str(v.cause)&&v.cause.length<=600&&str(v.outcome)&&v.outcome.length<=600)));
        arr('npcRoutines',v=>obj(v)&&safeId(v.npcId)&&slugId(v.id)&&['training','rest','cancel'].includes(v.kind)&&(v.kind==='cancel'||(num(v.days,1,30)&&(v.kind==='rest'||(str(v.discipline)&&v.discipline.length<=120&&num(v.dailyXp,1,60))))));
        arr('npcTies',v=>obj(v)&&safeId(v.fromId)&&safeId(v.toId)&&['scene','offscreen'].includes(v.source)&&str(v.reason)&&v.reason.length<=240&&(v.label==null||(str(v.label)&&v.label.length<=120))&&obj(v.delta)&&Object.keys(v.delta).length>0&&Object.keys(v.delta).every(k=>['trust','respect','affection','rivalry','suspicion'].includes(k)&&num(v.delta[k],-15,15)));
        const allowedKeys=(o,keys,test)=>obj(o)&&Object.keys(o).every(k=>keys.includes(k)&&test(o[k]));
        const socialKeys=['trust','respect','affection','rivalry','suspicion'];
        const combatKeys=['power','speed','technique','defense','perception'];
        check(patch.pc.combatProfile,v=>allowedKeys(v,combatKeys,x=>num(x,1,1000))&&combatKeys.every(k=>Object.prototype.hasOwnProperty.call(v,k)),'protagonist combat profile');
        for(const n of patch.npcs){
          check(n.profile,v=>allowedKeys(v,['personality','ambition','fear','location','activity'],x=>str(x)&&x.length<=600),'NPC profile');
          check(n.socialDelta,v=>allowedKeys(v,socialKeys,x=>num(x,-15,15)),'NPC social delta');
          check(n.combatProfile,v=>allowedKeys(v,combatKeys,x=>num(x,1,1000))&&combatKeys.every(k=>Object.prototype.hasOwnProperty.call(v,k)),'NPC combat profile');
          check(n.training,v=>obj(v)&&str(v.discipline)&&v.discipline.length<=120&&num(v.xp,0,100),'NPC training');
        }
        arr('knowledge',v=>obj(v)&&safeId(v.npcId)&&str(v.id)&&v.id.length<=160&&str(v.text)&&v.text.length<=600&&['witness','communication','self'].includes(v.source)&&(v.source!=='communication'||safeId(v.sourceId)));
        return patch;
      }
const TABLES=['App_Campaigns','App_Characters','App_Turns','App_Portraits'];
function need(ok,msg){if(!ok)throw Error(msg);}
function obj(v){return v!==null&&typeof v==='object'&&!Array.isArray(v);}
function key(v){return typeof v==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,199}$/.test(v)&&!['constructor','prototype'].includes(v.toLowerCase());}
function stable(v){if(Array.isArray(v))return '['+v.map(stable).join(',')+']';if(obj(v))return '{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+stable(v[k])).join(',')+'}';return JSON.stringify(v);}
function cleanNpc(n){if(!n)return null;const c={...n};delete c.campaign_id;delete c.row_key;delete c.updated_at;return c;}
function auth(secret,body){return typeof secret==='string'&&secret.length>=32&&typeof body.secret==='string'&&secret===body.secret;}
// Each row stays addressable by the original key. Large payloads are split into
// D:Z; B stores a manifest. This format requires the staging backend to read it.
const CHUNK_SIZE=45000, CHUNK_COUNT=23, STORAGE_WIDTH=26;
function rowMap(values){
  need(values.length&&values[0].slice(0,3).join('|')==='key|json|updated_at','Invalid header');
  const m=new Map();
  for(let i=1;i<values.length;i++){
    const row=values[i],k=String(row[0]||''),raw=row[1];if(!k&&!raw)continue;
    need(k&&typeof raw==='string'&&!m.has(k),'Invalid/duplicate row');
    let v=JSON.parse(raw);
    if(obj(v)&&v.__chronicleChunks===1){
      need(Number.isSafeInteger(v.count)&&v.count>=1&&v.count<=CHUNK_COUNT&&Number.isSafeInteger(v.length),'Invalid chunk manifest');
      const chunks=row.slice(3,3+v.count);
      need(chunks.length===v.count&&chunks.every(x=>typeof x==='string'&&x.length>0&&x.length<=CHUNK_SIZE),'Missing storage chunk');
      const json=chunks.join('');need(json.length===v.length,'Chunk length mismatch');v=JSON.parse(json);
    }
    need(obj(v),'Invalid stored row');m.set(k,{index:i,value:v});
  }return m;
}
function value(m,k){return m.get(k)?.value||null;}
function cells(k,v,now){
  const json=JSON.stringify({...v,updated_at:now});
  let fields=[k,json,now];
  if(json.length>CHUNK_SIZE){
    const chunks=[];for(let i=0;i<json.length;){
      let end=Math.min(i+CHUNK_SIZE,json.length);
      if(end<json.length&&/[\uD800-\uDBFF]/.test(json.charAt(end-1)))end--;
      chunks.push(json.slice(i,end));i=end;
    }
    need(chunks.length<=CHUNK_COUNT,'Storage row limit reached; archive migration required');
    fields=[k,JSON.stringify({__chronicleChunks:1,count:chunks.length,length:json.length}),now,...chunks];
  }
  while(fields.length<STORAGE_WIDTH)fields.push('');
  return {values:fields.map(s=>s===''?{}:{userEnteredValue:{stringValue:s}})};
}
function emptyCells(){return {values:Array.from({length:STORAGE_WIDTH},()=>({}))};}

function chronicleChecksum(entries){
  // Accidental corruption check, not an authentication primitive.
  const text=JSON.stringify(entries);
  let a=2166136261;
  for(let i=0;i<text.length;i++)a=Math.imul(a^text.charCodeAt(i),16777619)>>>0;
  return a.toString(16).padStart(8,'0');
}
function compactCampaignSnapshot(snapshot){
  if(!snapshot||!Array.isArray(snapshot.campaignState?.chronicle)||snapshot.chronicleRef)return snapshot;
  const {chronicle,...rest}=snapshot.campaignState;
  return {...snapshot,campaignState:rest,chronicleRef:{version:1,length:chronicle.length,checksum:chronicleChecksum(chronicle)}};
}
function restoreCampaignSnapshot(snapshot,currentState){
  if(!snapshot?.campaignState)throw Error('Missing undo snapshot');
  if(!snapshot.chronicleRef)return JSON.parse(JSON.stringify(snapshot.campaignState));
  const ref=snapshot.chronicleRef,history=currentState?.chronicle;
  if(ref.version!==1||!Number.isSafeInteger(ref.length)||ref.length<0||!Array.isArray(history)||history.length<ref.length)throw Error('Chronicle snapshot unavailable; restore from backup');
  const prior=history.slice(0,ref.length);
  if(chronicleChecksum(prior)!==ref.checksum)throw Error('Chronicle history changed; cannot safely restore');
  return JSON.parse(JSON.stringify({...snapshot.campaignState,chronicle:prior}));
}


function validRestoreId(v){return typeof v==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,159}$/.test(v)&&!['constructor','prototype'].includes(v.toLowerCase());}
function prepareCampaignRestore(input,newId){
  const require=(v,m)=>{if(!v)throw Error(m);};
  const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
  const copy=v=>JSON.parse(JSON.stringify(v));
  require(validRestoreId(newId),'Invalid destination ID');
  require(object(input)&&input.format==='chronicle-rpg-campaign'&&input.version===1,'Unsupported backup format');
  const scan=(v,depth=0)=>{
    require(depth<=60,'Backup nesting too deep');
    if(v&&typeof v==='object')for(const k of Object.keys(v)){
      require(!['__proto__','constructor','prototype'].includes(k),'Unsafe backup property');
      scan(v[k],depth+1);
    }
  };scan(input);
  const c=input.campaign,s=c?.state;
  require(object(c)&&validRestoreId(c.id)&&c.id!==newId&&object(s)&&object(s.pc)&&object(s.time)&&typeof c.world==='string'&&c.world===s.world&&typeof s.pc.name==='string'&&s.pc.name.trim(),'Invalid campaign identity');
  require(Number.isSafeInteger(s.turnCount)&&s.turnCount>=1&&Number.isSafeInteger(s.time.day)&&s.time.day>=1,'Invalid campaign timeline');
  for(const [v,m] of [['hp','maxHp'],['stamina','maxStamina'],['energy','maxEnergy']])require(Number.isFinite(s.pc[v])&&Number.isFinite(s.pc[m])&&s.pc[m]>0&&s.pc[v]>=0&&s.pc[v]<=s.pc[m],'Invalid protagonist '+v);
  require(Array.isArray(input.npcs)&&input.npcs.length<=3000&&Array.isArray(input.turns)&&input.turns.length>0&&input.turns.length<=10000,'Invalid backup lists');
  const ids=new Set(),turnIds=new Set(),world=c.world.trim().toLowerCase().replace(/\s+/g,' ');
  const cleanNpc=n=>{const x=copy(n);delete x.campaign_id;delete x.row_key;delete x.updated_at;return x;};
  const npcs=input.npcs.map(n=>{
    require(object(n)&&validRestoreId(n.id)&&!ids.has(n.id)&&typeof n.name==='string'&&n.name.trim()&&(!n.campaign_id||n.campaign_id===c.id),'Invalid or duplicate NPC');
    ids.add(n.id);return cleanNpc(n);
  });
  const turns=input.turns.slice().sort((a,b)=>a.turnNumber-b.turnNumber).map((t,i,list)=>{
    require(object(t)&&validRestoreId(t.id)&&!turnIds.has(t.id)&&Number.isSafeInteger(t.turnNumber)&&t.turnNumber>=1&&(i===0||t.turnNumber===list[i-1].turnNumber+1)&&typeof t.prose==='string'&&typeof t.playerInput==='string'&&['opening','do','say','story','continue'].includes(t.mode)&&(!t.campaign_id||t.campaign_id===c.id),'Invalid or discontinuous chapter history');
    turnIds.add(t.id);
    const x=copy(t);x.id=newId+'-t'+t.turnNumber;delete x.campaign_id;delete x.protocolFingerprint;delete x.updated_at;
    if(x.snapshot){
      const prior=restoreCampaignSnapshot(x.snapshot,s);
      require(prior.turnCount===t.turnNumber-1&&prior.world===s.world&&object(x.snapshot.touchedNpcs),'Invalid rollback snapshot');
      for(const [id,n] of Object.entries(x.snapshot.touchedNpcs)){require(validRestoreId(id)&&(n===null||(object(n)&&n.id===id)),'Invalid NPC rollback');if(n)x.snapshot.touchedNpcs[id]=cleanNpc(n);}
      x.snapshot=compactCampaignSnapshot(x.snapshot);
    }
    return x;
  });
  require(turns[turns.length-1].turnNumber===s.turnCount,'Latest chapter does not match saved turn count');
  const portraits=Object.create(null);
  for(const [k,v] of Object.entries(input.portraits||{})){
    require(k.startsWith(world+'::')&&k.length<=300&&typeof v==='string'&&v.length<=1000000&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v),'Invalid portrait in backup');
    portraits[k]=v;
  }
  const campaign={id:newId,world:c.world,title:String(c.title||s.pc.name)+' (Restored)',state:copy(s)};
  return {campaign,npcs,turns,portraits};
}


function planRestore(t,body,now){
  const pack=prepareCampaignRestore(body.backup,body.newId),id=pack.campaign.id;
  need(!t.App_Campaigns.has(id),'Destination campaign already exists');
  const writes=[];
  const put=(table,k,v)=>{need(!t[table].has(k),'Destination record already exists');writes.push({table,index:null,data:cells(k,v,now)});};
  put('App_Campaigns',id,pack.campaign);
  for(const n of pack.npcs)put('App_Characters',id+'::'+n.id,{...n,campaign_id:id,row_key:id+'::'+n.id});
  for(const x of pack.turns)put('App_Turns',x.id,{...x,campaign_id:id});
  let skippedPortraits=0;
  for(const [k,v] of Object.entries(pack.portraits)){
    if(t.App_Portraits.has(k)){skippedPortraits++;continue;}
    put('App_Portraits',k,{portrait_key:k,world:k.split('::')[0],character_name:k.slice(k.indexOf('::')+2),data_url:v});
  }
  return {writes,campaign:pack.campaign,skippedPortraits};
}

function planCommit(t,b,now,fp){
  const r=b.row,n=b.npcs,u=b.turn;
  need(obj(r)&&key(r.id)&&obj(r.state)&&obj(r.state.pc)&&obj(r.state.time),'Invalid campaign');
  need(obj(u)&&key(u.id)&&Number.isSafeInteger(u.turnNumber)&&u.turnNumber>=1,'Invalid turn');
  need(typeof u.prose==='string'&&u.prose.trim()&&typeof u.playerInput==='string','Invalid prose/input');
  need(['opening','do','say','story','continue'].includes(u.mode),'Invalid mode');
  need(r.state.turnCount===u.turnNumber&&r.world===r.state.world,'Campaign mismatch');
  need(Array.isArray(n)&&n.length<=256,'Invalid NPC list');
  const ids=new Set();for(const x of n){need(obj(x)&&key(x.id)&&typeof x.name==='string'&&x.name.trim()&&!ids.has(x.id),'Invalid/duplicate NPC');ids.add(x.id);}
  const old=value(t.App_Campaigns,r.id),prior=value(t.App_Turns,u.id);
  if(prior){need(prior.campaign_id===r.id&&prior.protocolFingerprint===fp,'Turn ID conflict');need(old?.state?.turnCount===u.turnNumber,'Campaign advanced; reload');return {duplicate:true,writes:[]};}
  if(u.mode==='opening'){need(!old&&u.turnNumber===1&&u.snapshot===null,'Opening must create campaign');if(u.statePatch!==null)validatePatch(u.statePatch,1,true);}
  else{
    need(old&&old.state.turnCount+1===u.turnNumber,'Stale campaign; reload');
    need(old.world===r.world,'World cannot change');
    need(obj(u.snapshot)&&stable(restoreCampaignSnapshot(u.snapshot,old.state))===stable(old.state),'Campaign snapshot changed; reload');
    if(Array.isArray(old.state.chronicle)){need(Array.isArray(r.state.chronicle)&&r.state.chronicle.length>=old.state.chronicle.length&&stable(r.state.chronicle.slice(0,old.state.chronicle.length))===stable(old.state.chronicle),'Chronicle history is append-only');}
    validatePatch(u.statePatch,old.state.time.day||1);
    const touched=u.snapshot.touchedNpcs;need(obj(touched),'Missing NPC snapshot');
    need(Object.keys(touched).length===ids.size&&Object.keys(touched).every(id=>ids.has(id)),'NPC snapshot mismatch');
    for(const id of ids)need(stable(cleanNpc(value(t.App_Characters,r.id+'::'+id)))===stable(cleanNpc(touched[id])),'NPC snapshot changed; reload');
  }
  for(const {value:x} of t.App_Turns.values())need(x.campaign_id!==r.id||x.turnNumber!==u.turnNumber,'Turn number already exists');
  const writes=[];const put=(table,k,v)=>writes.push({table,index:t[table].get(k)?.index??null,data:cells(k,v,now)});
  put('App_Campaigns',r.id,r);for(const x of n)put('App_Characters',r.id+'::'+x.id,{...x,campaign_id:r.id,row_key:r.id+'::'+x.id});
  put('App_Turns',u.id,{...u,snapshot:compactCampaignSnapshot(u.snapshot),campaign_id:r.id,protocolFingerprint:fp});return {duplicate:false,writes};
}
function planUndo(t,b,now){
  const cid=b.campaignId,tid=b.turnId;
  need(key(cid)&&key(tid)&&obj(b.expectedState),'Invalid undo request');
  const camp=value(t.App_Campaigns,cid);need(camp,'Campaign not found');
  const target=value(t.App_Turns,tid);
  if(!target){
    need(camp.lastUndoId===tid&&camp.state.turnCount===b.expectedState.turnCount-1,'Turn not found; reload');
    return {duplicate:true,writes:[],row:camp};
  }
  need(target.campaign_id===cid&&target.turnNumber===camp.state.turnCount,'Only the latest committed turn may be undone');
  need(stable(camp.state)===stable(b.expectedState),'Campaign changed; reload');
  const snapshot=target.snapshot;
  need(obj(snapshot)&&obj(snapshot.campaignState)&&obj(snapshot.touchedNpcs)&&snapshot.campaignState.turnCount===target.turnNumber-1,'No usable undo checkpoint');
  const expected=b.expectedNpcs;
  need(obj(expected)&&Object.keys(snapshot.touchedNpcs).length===Object.keys(expected).length,'NPC undo snapshot mismatch');
  const writes=[];
  const put=(table,k,v)=>writes.push({table,index:t[table].get(k)?.index??null,data:cells(k,v,now)});
  const clear=(table,k)=>{const row=t[table].get(k);if(row)writes.push({table,index:row.index,data:emptyCells()});};
  for(const [npcId,before] of Object.entries(snapshot.touchedNpcs)){
    need(key(npcId)&&Object.prototype.hasOwnProperty.call(expected,npcId),'Invalid NPC undo id');
    const k=cid+'::'+npcId;need(stable(cleanNpc(value(t.App_Characters,k)))===stable(cleanNpc(expected[npcId])),'NPC changed; reload');
    if(before===null)clear('App_Characters',k);
    else {need(before.id===npcId,'Invalid NPC snapshot');put('App_Characters',k,{...before,campaign_id:cid,row_key:k});}
  }
  const row={...camp,state:restoreCampaignSnapshot(snapshot,camp.state),lastUndoId:tid};put('App_Campaigns',cid,row);clear('App_Turns',tid);
  return {duplicate:false,writes,row};
}
function planMutation(t,b,now){
  const writes=[];const put=(table,k,v)=>writes.push({table,index:t[table].get(k)?.index??null,data:cells(k,v,now)});
  const clear=(table,k)=>{const entry=t[table].get(k);if(entry)writes.push({table,index:entry.index,data:emptyCells()});};
  if(b.action==='editCampaign'){
    const r=b.row;need(obj(r)&&key(r.id)&&obj(r.state)&&obj(b.expectedState),'Invalid campaign edit');
    const old=value(t.App_Campaigns,r.id);need(old&&stable(old.state)===stable(b.expectedState),'Campaign changed; reload');
    need(r.world===old.world&&r.state.world===old.state.world&&r.state.turnCount===old.state.turnCount&&r.state.pc?.name===old.state.pc?.name,'Cannot change campaign identity or turn number');
    need(stable(r.state.chronicle)===stable(old.state.chronicle),'Manual edits cannot rewrite chronicle history');
    put('App_Campaigns',r.id,{...old,title:r.title,state:r.state});
  }else if(b.action==='editNpcs'){
    need(key(b.campaignId)&&value(t.App_Campaigns,b.campaignId)&&Array.isArray(b.npcs)&&b.npcs.length<=256&&obj(b.expectedNpcs),'Invalid NPC edit');
    const seen=new Set();for(const n of b.npcs){
      need(obj(n)&&key(n.id)&&!seen.has(n.id),'Invalid NPC');seen.add(n.id);
      const k=b.campaignId+'::'+n.id,old=value(t.App_Characters,k);
      need(old&&Object.prototype.hasOwnProperty.call(b.expectedNpcs,n.id)&&stable(cleanNpc(old))===stable(cleanNpc(b.expectedNpcs[n.id])),'NPC changed; reload');
      // Manual NPC editing in the current UI is limited to pinning existing memories.
      const a=cleanNpc(old),z=cleanNpc(n);
      const stripPins=x=>({...x,memories:(x.memories||[]).map(m=>{const y={...m};delete y.pinned;return y;})});
      need(stable(stripPins(a))===stable(stripPins(z))&&Array.isArray(n.memories)&&n.memories.every(m=>m.pinned===undefined||typeof m.pinned==='boolean'),'Only memory pin changes are supported');
      put('App_Characters',k,{...old,memories:n.memories});
    }
  }else if(b.action==='editChapter'){
    need(key(b.campaignId)&&key(b.turnId)&&typeof b.prose==='string'&&b.prose.trim(),'Invalid chapter edit');
    const old=value(t.App_Turns,b.turnId);
    const camp=value(t.App_Campaigns,b.campaignId);
    need(camp&&old&&old.campaign_id===b.campaignId&&old.turnNumber===camp.state.turnCount&&old.prose===b.expectedProse,'Latest chapter changed; reload');
    put('App_Turns',b.turnId,{...old,prose:b.prose});
  }else if(b.action==='setPortrait'){
    const r=b.row;need(obj(r)&&typeof r.portrait_key==='string'&&r.portrait_key.length<=300&&typeof r.world==='string'&&typeof r.character_name==='string','Invalid portrait identity');
    need(typeof r.data_url==='string'&&r.data_url.length<=1000000&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(r.data_url),'Invalid portrait image');
    const old=value(t.App_Portraits,r.portrait_key);need((old?.data_url||null)===(b.expectedData||null),'Portrait changed; reload');
    need(!old||(old.world===r.world&&old.character_name===r.character_name),'Portrait identity mismatch');
    put('App_Portraits',r.portrait_key,r);
  }else if(b.action==='deleteCampaign'){
    const id=b.campaignId;need(key(id)&&b.confirmId===id&&obj(b.expectedState),'Invalid deletion');
    const old=value(t.App_Campaigns,id);need(old&&stable(old.state)===stable(b.expectedState),'Campaign changed; reload');
    clear('App_Campaigns',id);for(const name of ['App_Characters','App_Turns'])for(const [k,x] of t[name])if(x.value.campaign_id===id)clear(name,k);
  }else throw Error('Unsupported mutation');
  return {writes,duplicate:false};
}
function batchRequests(p,ids){const q=[],adds=new Map();for(const w of p.writes){need(Number.isInteger(ids[w.table]),'Missing sheet');if(w.index===null){if(!adds.has(w.table))adds.set(w.table,[]);adds.get(w.table).push(w.data);}else q.push({updateCells:{start:{sheetId:ids[w.table],rowIndex:w.index,columnIndex:0},rows:[w.data],fields:'userEnteredValue'}});}for(const [table,rows] of adds)q.push({appendCells:{sheetId:ids[table],rows,fields:'userEnteredValue'}});return q;}
function readTables(ss,names){const t={},ids={};for(const name of names){const s=ss.getSheetByName(name);need(s&&s.getLastRow()>=1,'Missing table '+name);t[name]=rowMap(s.getRange(1,1,s.getLastRow(),STORAGE_WIDTH).getValues());ids[name]=s.getSheetId();}return {t,ids};}
function digest(b){return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,stable({row:b.row,npcs:b.npcs,turn:b.turn}),Utilities.Charset.UTF_8).map(x=>(x&255).toString(16).padStart(2,'0')).join('');}
function out(v){return ContentService.createTextOutput(JSON.stringify(v)).setMimeType(ContentService.MimeType.JSON);}
function doGet(){return out({ok:false,error:'Use authenticated POST'});}
function doPost(e){let lock=null,locked=false;try{
  const raw=e?.postData?.contents||'';need(raw.length<=2000000,'Request too large');const b=JSON.parse(raw);need(obj(b),'Invalid request');
  const props=PropertiesService.getScriptProperties();need(auth(props.getProperty('CHRONICLE_SECRET'),b),'Unauthorized');
  const id=props.getProperty('CHRONICLE_SPREADSHEET_ID');need(id,'Not configured');lock=LockService.getScriptLock();locked=lock.tryLock(20000);need(locked,'Busy; retry');
  const ss=SpreadsheetApp.openById(id),vals=m=>Array.from(m.values(),r=>r.value);
  if(b.action==='ping')return out({ok:true,protocol:2,atomicCommit:true,atomicUndo:true,chunkStorage:true,manualEdits:true,consistentLoad:true,restoreCopy:true,limitedStaging:true,sheetName:ss.getName()});
  if(b.action==='getBundle'){
    need(key(b.campaignId),'Invalid campaign ID');
    const {t}=readTables(ss,TABLES);const campaign=value(t.App_Campaigns,b.campaignId);need(campaign,'Campaign not found');
    const npcs=vals(t.App_Characters).filter(x=>x.campaign_id===b.campaignId);
    const turns=vals(t.App_Turns).filter(x=>x.campaign_id===b.campaignId).sort((a,b)=>a.turnNumber-b.turnNumber);
    const portraits=Object.create(null),world=String(campaign.state.world||'').toLowerCase().trim();
    for(const p of vals(t.App_Portraits))if(p.world===world)portraits[p.portrait_key]=p.data_url;
    return out({ok:true,campaign,npcs,turns,portraits});
  }
  if(b.action==='listCampaigns'||b.action==='getCampaign'){const {t}=readTables(ss,['App_Campaigns']);return out(b.action==='listCampaigns'?{ok:true,campaigns:vals(t.App_Campaigns)}:{ok:true,campaign:value(t.App_Campaigns,b.id)});}
  if(b.action==='listNpcs'||b.action==='listTurns'){const table=b.action==='listNpcs'?'App_Characters':'App_Turns';const {t}=readTables(ss,[table]);const rows=vals(t[table]).filter(x=>x.campaign_id===b.campaignId);return out(b.action==='listNpcs'?{ok:true,npcs:rows}:{ok:true,turns:rows.sort((a,b)=>a.turnNumber-b.turnNumber)});}
  if(b.action==='listPortraits'){const {t}=readTables(ss,['App_Portraits']);const portraits=Object.create(null);for(const x of vals(t.App_Portraits))if(x.world===b.world)portraits[x.portrait_key]=x.data_url;return out({ok:true,portraits});}
  if(b.action==='restoreCopy'){const {t,ids}=readTables(ss,TABLES);const p=planRestore(t,b,new Date().toISOString());Sheets.Spreadsheets.batchUpdate({requests:batchRequests(p,ids)},id);return out({ok:true,campaign:p.campaign,skippedPortraits:p.skippedPortraits});}
  if(b.action==='commitTurn'){const {t,ids}=readTables(ss,TABLES.slice(0,3));const p=planCommit(t,b,new Date().toISOString(),digest(b));if(!p.duplicate)Sheets.Spreadsheets.batchUpdate({requests:batchRequests(p,ids)},id);return out({ok:true,duplicate:p.duplicate,turnNumber:b.turn.turnNumber});}
  if(b.action==='undoTurn'){const {t,ids}=readTables(ss,TABLES.slice(0,3));const p=planUndo(t,b,new Date().toISOString());if(!p.duplicate)Sheets.Spreadsheets.batchUpdate({requests:batchRequests(p,ids)},id);return out({ok:true,duplicate:p.duplicate,campaign:p.row});}
  if(['editCampaign','editNpcs','editChapter','setPortrait','deleteCampaign'].includes(b.action)){
    const names=b.action==='setPortrait'?['App_Portraits']:b.action==='editCampaign'?['App_Campaigns']:b.action==='editNpcs'?['App_Campaigns','App_Characters']:b.action==='editChapter'?['App_Campaigns','App_Turns']:TABLES.slice(0,3);
    const {t,ids}=readTables(ss,names),p=planMutation(t,b,new Date().toISOString());
    if(p.writes.length)Sheets.Spreadsheets.batchUpdate({requests:batchRequests(p,ids)},id);return out({ok:true});
  }
  return out({ok:false,error:'Unsupported staging operation: '+String(b.action||'')});
}catch(e){return out({ok:false,error:String(e.message||e)});}finally{if(locked)lock.releaseLock();}}
