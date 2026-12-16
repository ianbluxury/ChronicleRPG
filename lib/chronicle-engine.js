// Chronicle RPG managed backend — deterministic protocol planners; no Google runtime dependency.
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
        if(patch.npcs.length>256)fail('Invalid npcs: maximum 256 entries');
        for(const [i,v] of patch.npcs.entries()){
          const label='npcs['+i+']'+(obj(v)&&str(v.name)?' ('+v.name.slice(0,80)+')':'');
          if(!obj(v))fail('Invalid '+label+': expected object');
          if(!safeId(v.id))fail('Invalid '+label+'.id: nonempty NPC ID required');
          if(!str(v.name))fail('Invalid '+label+'.name: nonempty name required');
          if(v.health!=null&&!num(v.health,0,100))fail('Invalid '+label+'.health: integer 0–100 required');
          if(v.inParty!=null&&typeof v.inParty!=='boolean')fail('Invalid '+label+'.inParty: true or false required');
          if(v.status!=null&&!['alive','injured','dead','captured'].includes(v.status))fail('Invalid '+label+'.status: use alive, injured, dead or captured');
        }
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
function cells(k,v,now){return {key:k,payload:JSON.stringify({...v,updated_at:now}),sourceTimestamp:now};}
function emptyCells(){return null;}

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

      function continuityConfig(v){
        if(v==null)return {enabled:false,facts:[]};
        if(typeof v!=='object'||Array.isArray(v)||typeof v.enabled!=='boolean'||!Array.isArray(v.facts)||v.facts.length>128)throw Error('Invalid continuity configuration');
        const id=x=>typeof x==='string'&&/^[a-z0-9][a-z0-9_-]{0,79}$/.test(x)&&!['constructor','prototype','__proto__'].includes(x);
        const txt=(x,max)=>typeof x==='string'&&x.trim().length>0&&x.length<=max;
        const strings=(a,max)=>Array.isArray(a)&&a.length<=32&&a.every(x=>txt(x,max));
        const patterns=a=>Array.isArray(a)&&a.length<=16&&a.every(p=>Array.isArray(p)&&p.length>=2&&p.length<=8&&p.every(g=>Array.isArray(g)&&g.length>=1&&g.length<=16&&g.every(x=>txt(x,120)&&/[\p{L}\p{N}]/u.test(x))));
        if(v.epistemicAudit!==undefined&&typeof v.epistemicAudit!=='boolean')throw Error('Invalid epistemic audit setting');
        if(v.epistemicAudit===true&&!v.enabled)throw Error('Epistemic audit requires strict continuity');
        if(v.independentVerification!==undefined&&typeof v.independentVerification!=='boolean')throw Error('Invalid independent verification setting');
        if(v.independentVerification===true&&(!v.enabled||v.epistemicAudit!==true))throw Error('Independent verification requires epistemic audit');
        if(v.beliefEvolution!==undefined&&typeof v.beliefEvolution!=='boolean')throw Error('Invalid belief evolution setting');
        if(v.beliefEvolution===true&&v.independentVerification!==true)throw Error('Belief evolution requires independent verification');
        if(v.verificationModel!==undefined&&(typeof v.verificationModel!=='string'||v.verificationModel.length>200||!v.verificationModel.trim()||v.independentVerification!==true))throw Error('Invalid verification model');
        const information=informationConfig(v,id,txt);
        const seen=new Set();
        return {enabled:v.enabled,...information,...(v.epistemicAudit===true?{epistemicAudit:true}:{}),...(v.independentVerification===true?{independentVerification:true,...(v.verificationModel?{verificationModel:v.verificationModel.trim()}:{} )}:{}),...(v.beliefEvolution===true?{beliefEvolution:true}:{}),facts:v.facts.map(f=>{
          if(!f||!id(f.id)||seen.has(f.id)||!txt(f.text,600)||!Array.isArray(f.audience)||f.audience.length>128||!f.audience.every(id)||!strings(f.mentions||[],160)||!strings(f.forbidden||[],240)||!strings(f.knownDenials||[],240))throw Error('Invalid or duplicate continuity fact');
          if((f.denialPatterns!==undefined||f.affirmationPatterns!==undefined)&&(!v.epistemicAudit||!patterns(f.denialPatterns||[])||!patterns(f.affirmationPatterns||[])))throw Error('Invalid epistemic patterns');
          seen.add(f.id);
          return {id:f.id,text:f.text,audience:[...new Set(f.audience)],mentions:[...new Set(f.mentions||[])],forbidden:[...new Set(f.forbidden||[])],...(f.knownDenials?.length?{knownDenials:[...new Set(f.knownDenials)]}:{}),...(f.denialPatterns?.length?{denialPatterns:f.denialPatterns.map(p=>p.map(g=>[...g]))}:{}),...(f.affirmationPatterns?.length?{affirmationPatterns:f.affirmationPatterns.map(p=>p.map(g=>[...g]))}:{})};
        })};
      }
      function continuityPolicy(state){return continuityConfig(state.continuity);}
      function continuityText(v){return String(v||'').normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim();}
      function continuityContains(a,b){return continuityText(a).includes(continuityText(b));}
      function continuityKnown(f,id,npcs,state){
        return f.audience.includes('public')||f.audience.includes(id)||informationKnown(state,f,id)||
          (npcs.find(n=>n.id===id)?.intelligence?.knowledge||[]).some(k=>k.continuityVerified===true&&k.id===f.id&&continuityText(k.text)===continuityText(f.text));
      }
      function continuityScene(state,npcs,turns){
        const present=new Set(state.present||[]),location=String(state.time?.location||'');
        return (turns||[]).filter((t,i,all)=>{
          const prior=t.snapshot?.campaignState||{time:all[i-1]?.statePatch?.time,present:all[i-1]?.statePatch?.present};
          const end=t.statePatch;
          return prior.time?.location===location&&end?.time?.location===location&&[...present].every(id=>(prior.present||[]).includes(id)&&(end.present||[]).includes(id))&&
            (!end.continuityEvidence?.scenes||Array.isArray(end.continuityEvidence.scenes)&&!end.continuityEvidence.scenes.some(x=>!x||x.location!==location||!Array.isArray(x.participants)||[...present].some(id=>!x.participants.includes(id))));
        });
      }
      function continuityEvidence(e,prose){return typeof e==='string'&&e.trim().length>=3&&e.length<=1200&&String(prose||'').includes(e);}
      function continuityQuotes(prose){return [...String(prose||'').matchAll(/“([^”\n]+)”|"([^"\n]+)"/g)].map(m=>({text:m[1]||m[2],index:m.index}));}
      // Phrase groups are conjunctions of alternatives, with token boundaries.
      // They are deterministic lexical checks, not a general semantic oracle.
      function epistemicMatches(value,patterns){
        const words=x=>' '+continuityText(x).replace(/[^\p{L}\p{N}]+/gu,' ').trim()+' ';
        const hay=words(value);
        return (patterns||[]).some(pattern=>pattern.every(group=>group.some(phrase=>hay.includes(words(phrase)))));
      }
      function epistemicFacts(cfg,npcs){
        const facts=new Map(cfg.facts.map(f=>[f.id,f]));
        for(const npc of npcs)for(const k of npc.intelligence?.knowledge||[]){
          if(k.continuityVerified!==true)continue;
          if(typeof k.id!=='string'||typeof k.text!=='string'||!k.text.trim())throw Error('Continuity: Invalid verified knowledge entry.');
          const f=facts.get(k.id);
          if(f&&continuityText(f.text)!==continuityText(k.text))throw Error('Continuity: Conflicting verified knowledge for '+k.id+'; owner reconciliation required.');
          if(!f)facts.set(k.id,{id:k.id,text:k.text,audience:[],mentions:[k.text],forbidden:[]});
        }
        return [...facts.values()];
      }
      function validateEpistemic(cfg,state,npcs,patch,prose,quotes,speech,actors,accepted,shared,fail){
        if(!cfg.epistemicAudit)return;
        const facts=epistemicFacts(cfg,npcs),byId=new Map(facts.map(f=>[f.id,f]));
        // Material knowledge proposed by the narrator must use stable IDs and an
        // exact witnessed proposition for new facts; hearsay is not world truth.
        const newFacts=new Map();
        for(const g of patch.knowledge||[]){
          if(!/^[a-z0-9][a-z0-9_-]{0,79}$/.test(g.id)||['constructor','prototype','__proto__'].includes(g.id))fail('Epistemic knowledge requires a stable fact ID.');
          const f=byId.get(g.id)||newFacts.get(g.id);
          if(f&&continuityText(f.text)!==continuityText(g.text))fail('Verified proposition cannot be redefined: '+g.id+'.');
          if([...facts,...newFacts.values()].some(x=>x.id!==g.id&&continuityText(x.text)===continuityText(g.text)))fail('Existing proposition requires its original fact ID: '+g.id+'.');
          const direct=()=>continuityContains(g.evidence,g.text)&&!quotes.some(q=>q.text.includes(g.evidence)||g.evidence.includes(q.text));
          if(!byId.has(g.id)){
            if(!direct()||g.source==='communication')fail('New proposition requires exact direct non-dialogue observation: '+g.id+'. Record unverified reports as subjective memories.');
            newFacts.set(g.id,{id:g.id,text:g.text,audience:[],mentions:[g.text],forbidden:[]});
          }else if(!continuityKnown(f,g.npcId,npcs,state)){
            if(g.source==='communication'){
              if(!continuityKnown(f,g.sourceId,npcs,state)||(!f.mentions.some(m=>continuityContains(g.evidence,m))&&!continuityContains(g.evidence,f.text)&&!epistemicMatches(g.evidence,f.affirmationPatterns)))fail('Epistemic disclosure requires authorized source and proposition evidence: '+g.id+'.');
            }else if(!direct())fail('Acquisition of existing proposition requires exact direct non-dialogue observation: '+g.id+'.');
          }
        }
        const all=[...facts,...newFacts.values()];
        const knownAt=(f,id,index)=>continuityKnown(f,id,npcs,state)||(()=>{const g=accepted.get(id+'::'+f.id);return !!g&&String(prose).indexOf(g.evidence)<index;})();
        const check=(id,excerpt,index,claims)=>{
          if(!actors.has(id)||!Array.isArray(claims)||claims.length>128)fail('Epistemic audit requires actor and claims array.');
          const seen=new Set();
          for(const c of claims){
            const f=c&&all.find(x=>x.id===c.factId);
            if(!f||seen.has(c.factId)||!['knows','denies','ignorant','recalls','questions'].includes(c.stance))fail('Invalid or duplicate epistemic claim.');
            seen.add(c.factId);
            const known=knownAt(f,id,index);
            if(known&&['denies','ignorant'].includes(c.stance))fail('Knowledge regression for '+id+': '+f.id+'.');
            if(!known&&['knows','recalls'].includes(c.stance))fail(id+' has no authorized knowledge of '+f.id+'.');
          }
          for(const f of all){
            const known=knownAt(f,id,index);
            if(known&&epistemicMatches(excerpt,f.denialPatterns))fail('Knowledge regression for '+id+': '+f.id+' (compositional denial).');
            // Exact positive markers for learned facts and configured paraphrases.
            if((f.mentions||[]).some(m=>continuityContains(excerpt,m))||epistemicMatches(excerpt,f.affirmationPatterns)){
              if(!seen.has(f.id))fail('Missing epistemic claim for '+id+': '+f.id+'.');
              // Do not permit a private positive marker to be smuggled into
              // an unaware actor's dialogue by mislabelling it as a question.
              if(!known)fail(id+' has no authorized knowledge of '+f.id+'.');
            }
          }
        };
        if(speech.length!==quotes.length)fail('Epistemic audit requires attribution and claims for every quoted line.');
        for(let i=0;i<quotes.length;i++){
          const q=quotes[i],s=speech[i];
          if(s.quote!==q.text||s.quoteIndex!==i)fail('Epistemic dialogue must be indexed in exact chapter order.');
          if((patch.continuityEvidence?.scenes||[]).length){
            // Repeated identical text is ambiguous in the existing scene validator.
            if(quotes.filter(x=>x.text===q.text).length!==1)fail('Repeated identical dialogue needs distinct wording for scene attribution.');
          }
          check(s.speakerId,q.text,q.index,s.claims);
        }
        const thoughts=patch.continuityEvidence?.thoughts;
        if(!Array.isArray(thoughts)||thoughts.length>128)fail('Epistemic audit requires a thoughts array (empty when none).');
        for(const m of thoughts){
          if(!m||!continuityEvidence(m.excerpt,prose)||String(prose).indexOf(m.excerpt)!==String(prose).lastIndexOf(m.excerpt)||quotes.some(q=>m.excerpt.includes(q.text)))fail('Invalid or ambiguous non-dialogue epistemic evidence.');
          shared([m.actorId],m.excerpt);
          check(m.actorId,m.excerpt,String(prose).indexOf(m.excerpt),m.claims);
        }
        // A verified learned proposition is private to its witnesses/recipients.
        for(const f of all){
          if(f.audience.includes('public'))continue;
          if([patch.rumor,patch.publicEvent].some(x=>(f.mentions||[]).some(m=>continuityContains(x,m))||epistemicMatches(x,f.affirmationPatterns)))fail('Private epistemic proposition cannot enter public event or rumor: '+f.id+'.');
          for(const n of patch.npcs||[]){
            const fields=[n.memory,n.agenda,n.look,...Object.values(n.profile||{})];
            if(fields.some(x=>(f.mentions||[]).some(m=>continuityContains(x,m))||epistemicMatches(x,f.affirmationPatterns))&&!continuityKnown(f,n.id,npcs,state)&&!accepted.has(n.id+'::'+f.id))fail('Unproven private epistemic proposition in '+n.id+': '+f.id+'.');
            if(knownAt(f,n.id,Infinity)&&fields.some(x=>epistemicMatches(x,f.denialPatterns)))fail('Knowledge regression in '+n.id+' state: '+f.id+'.');
          }
        }
      }
      // The receipt is an integrity check, not independent-provider attestation.
      function verificationCanonical(v){
        if(Array.isArray(v))return '['+v.map(verificationCanonical).join(',')+']';
        if(v&&typeof v==='object')return '{'+Object.keys(v).filter(k=>v[k]!==undefined).sort().map(k=>JSON.stringify(k)+':'+verificationCanonical(v[k])).join(',')+'}';
        return JSON.stringify(v);
      }
      function verificationDigest(v){
        const s=verificationCanonical(v);let a=2166136261,b=0x9e3779b9;
        for(let i=0;i<s.length;i++){a=Math.imul(a^s.charCodeAt(i),16777619);b=Math.imul(b^s.charCodeAt(i),2246822519);}
        return (a>>>0).toString(16).padStart(8,'0')+(b>>>0).toString(16).padStart(8,'0');
      }
      function verificationParagraphs(prose){return String(prose).split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean);}
      function verificationGrantKey(g){return verificationCanonical([g.npcId,continuityText(g.text),g.source,g.sourceId||null]);}
      function validateVerificationReport(state,npcs,patch,prose,report){
        const fail=m=>{throw Error('Verification: '+m);};
        if(!report||typeof report!=='object'||Array.isArray(report)||report.version!==1||!Array.isArray(report.findings)||!Array.isArray(report.paragraphs)||!Array.isArray(report.speech)||!Array.isArray(report.thoughts)||!Array.isArray(report.acquisitions))fail('Invalid independent review schema.');
        const paragraphs=verificationParagraphs(prose);
        if(paragraphs.length>128||report.paragraphs.length!==paragraphs.length||report.paragraphs.some((p,i)=>!p||p.index!==i||p.excerpt!==paragraphs[i]||p.status!=='reviewed'))fail('Incomplete or mismatched paragraph review.');
        if(report.findings.length>128||report.findings.some(f=>!f||typeof f.reason!=='string'||!f.reason.trim()||f.reason.length>600||!continuityEvidence(f.excerpt,prose)))fail('Invalid independent findings.');
        if(report.findings.length)fail(report.findings.map(f=>f.reason).join(' | ').slice(0,1400));
        if(report.acquisitions.length>128||report.acquisitions.some(g=>!g||typeof g.npcId!=='string'||typeof g.text!=='string'||!g.text.trim()||!['witness','communication','self'].includes(g.source)||!continuityEvidence(g.evidence,prose)||(g.source==='communication'&&typeof g.sourceId!=='string')))fail('Invalid independent acquisition evidence.');
        const grants=(patch.knowledge||[]).map(verificationGrantKey).sort(),reviewed=report.acquisitions.map(verificationGrantKey).sort();
        if(new Set(reviewed).size!==reviewed.length||verificationCanonical(grants)!==verificationCanonical(reviewed))fail('Narrator and independent review disagree about newly acquired knowledge.');
        const original=patch.continuityEvidence||{};
        if(continuityPolicy(state).beliefEvolution){
          if(!Array.isArray(report.beliefEvents)||report.beliefEvents.length>32||report.beliefEvents.some(e=>!e||typeof e.proposition!=='string'||!continuityEvidence(e.evidence,prose))||verificationCanonical(report.beliefEvents.map(beliefReviewKey))!==verificationCanonical((original.beliefEvents||[]).map(beliefReviewKey)))fail('Narrator and independent review disagree about belief changes or reports.');
        }
        const claimKey=c=>verificationCanonical([c.factId,c.stance]);
        const normalizeClaims=s=>verificationCanonical((s.claims||[]).map(claimKey).sort());
        if(report.speech.length!==(original.speech||[]).length||report.speech.some((s,i)=>{const o=original.speech[i];return !s||!o||s.speakerId!==o.speakerId||s.quote!==o.quote||s.quoteIndex!==o.quoteIndex||!Array.isArray(s.claims)||s.claims.some(c=>!c||typeof c!=='object')||normalizeClaims(s)!==normalizeClaims(o);}))fail('Narrator and independent review disagree about dialogue claims or attribution.');
        const reviewedPatch={...patch,continuityEvidence:{...original,speech:report.speech,thoughts:report.thoughts}};
        validateContinuity(state,npcs,reviewedPatch,prose);
        const mental=x=>[...new Set((x||[]).flatMap(m=>(m.claims||[]).map(c=>verificationCanonical([m.actorId,c.factId,c.stance]))))].sort();
        if(verificationCanonical(mental(original.thoughts))!==verificationCanonical(mental(report.thoughts)))fail('Narrator and independent review disagree about non-dialogue knowledge claims.');
        return true;
      }
      function makeVerificationReceipt(state,turn,report,reviewer,attempts){
        return {version:1,priorTurn:state.turnCount,attempts,reviewer,report,draftDigest:verificationDigest([turn.mode,turn.playerInput,turn.prose,turn.statePatch])};
      }
      function verifyNarrativeReceipt(state,npcs,turn){
        if(!continuityPolicy(state).independentVerification)return;
        const v=turn.events?.narrativeVerification;
        if(!v||v.version!==1||v.priorTurn!==state.turnCount||![1,2].includes(v.attempts)||typeof v.reviewer!=='string'||!v.reviewer.trim()||v.reviewer.length>300||v.draftDigest!==verificationDigest([turn.mode,turn.playerInput,turn.prose,turn.statePatch]))throw Error('Verification: Missing or stale narrative review receipt.');
        validateVerificationReport(state,npcs,turn.statePatch,turn.prose,v.report);
      }
      // Subjective information never grants verified knowledge. The append-only
      // ledger survives recency limits; the current view is derived by actor.
      function beliefViews(state,actorId){
        const views=new Map();
        for(const e of state.beliefLedger||[]){
          if(e.actorId!==actorId)continue;
          const before=views.get(e.topicId);
          const status=e.kind==='report'?(before?.status||'reported'):e.kind==='resolve'?'resolved':e.stance;
          views.set(e.topicId,{topicId:e.topicId,proposition:e.proposition,status,lastTurn:e.turn,...(e.kind==='resolve'?{resolutionFactId:e.factId}:before?.resolutionFactId?{resolutionFactId:before.resolutionFactId}:{}),lastSource:e.kind==='report'?e.sourceId:before?.lastSource||null});
        }
        return [...views.values()];
      }
      function validateBeliefEvents(cfg,state,npcs,patch,prose,actors,speech,quotes,shared,accepted,fail){
        const entries=patch.continuityEvidence?.beliefEvents;
        if(!cfg.beliefEvolution){if(entries!==undefined)fail('Belief evolution is not enabled.');return;}
        if(!Array.isArray(entries)||entries.length>32)fail('Belief evolution requires a beliefEvents array (empty when none).');
        const history=(state.beliefLedger||[]).slice(),used=new Set(history.map(e=>e.id)),facts=epistemicFacts(cfg,npcs);
        const validId=x=>typeof x==='string'&&/^[a-z0-9][a-z0-9_-]{0,79}$/.test(x)&&!['constructor','prototype','__proto__'].includes(x);
        let last=-1;
        for(const e of entries){
          if(!e||!validId(e.id)||e.id.startsWith('auto-info-')||used.has(e.id)||!validId(e.topicId)||!actors.has(e.actorId)||e.actorId==='pc'||npcs.find(n=>n.id===e.actorId)?.status==='dead'||typeof e.proposition!=='string'||!e.proposition.trim()||e.proposition.length>600||!continuityEvidence(e.evidence,prose)||String(prose).indexOf(e.evidence)!==String(prose).lastIndexOf(e.evidence)||!['report','attitude','resolve'].includes(e.kind))fail('Invalid or duplicate belief event.');
          const position=String(prose).indexOf(e.evidence);
          if(position<last)fail('Belief evidence must follow narrative order.');last=position;used.add(e.id);
          const prior=beliefViews({beliefLedger:history},e.actorId).find(v=>v.topicId===e.topicId);
          if(!prior&&e.topicId.startsWith('auto-topic-'))fail('Engine-generated belief topic IDs are reserved.');
          if(prior&&continuityText(prior.proposition)!==continuityText(e.proposition))fail('Belief topic proposition cannot be rewritten.');
          if(beliefViews({beliefLedger:history},e.actorId).some(v=>v.topicId!==e.topicId&&continuityText(v.proposition)===continuityText(e.proposition)))fail('Reuse the original belief topic.');
          if(!continuityContains(e.evidence,e.proposition)&&e.kind!=='resolve')fail('Belief event requires its proposition in exact evidence.');
          shared([e.actorId],e.evidence);
          if(e.kind==='report'){
            if(!actors.has(e.sourceId)||e.sourceId===e.actorId||!speech.some(s=>s.speakerId===e.sourceId&&s.quote===e.evidence)||e.stance!==undefined||e.factId!==undefined)fail('Report requires an attributed source and must not assign belief.');
            shared([e.sourceId,e.actorId],e.evidence);
          }else{
            if(e.sourceId!==undefined||quotes.some(q=>q.text.includes(e.evidence)||e.evidence.includes(q.text)))fail('Internal belief changes require non-dialogue evidence.');
            if(e.kind==='attitude'){
              if(prior?.status==='resolved'||!['believes','suspects','rejects','uncertain'].includes(e.stance)||e.factId!==undefined)fail('Invalid belief attitude or resolved topic.');
              if(prior?.status===e.stance)fail('Unchanged attitude does not require a new event.');
            }else{
              const f=facts.find(x=>x.id===e.factId),grant=accepted.get(e.actorId+'::'+e.factId);
              const known=f&&continuityKnown(f,e.actorId,npcs,state),fresh=grant&&String(prose).indexOf(grant.evidence)+grant.evidence.length<=position;
              const factText=f?.text||grant?.text;
              if(!prior||prior.status==='resolved'||e.stance!==undefined||(!known&&!fresh)||!factText||!continuityContains(e.evidence,factText)||!continuityContains(e.evidence,e.proposition))fail('Resolution requires a prior belief and established or newly acquired knowledge with explicit comparison evidence.');
            }
          }
          // Do not let a subjective ledger become a route for sealed truth.
          for(const f of facts){
            if(continuityKnown(f,e.actorId,npcs,state))continue;
            const grant=accepted.get(e.actorId+'::'+f.id);
            if(grant&&String(prose).indexOf(grant.evidence)+grant.evidence.length<=position)continue;
            if((f.mentions||[]).some(m=>continuityContains(e.proposition,m))||epistemicMatches(e.proposition,f.affirmationPatterns))fail('Unproven private fact in subjective information: '+f.id+'.');
          }
          history.push({...e,turn:state.turnCount+1});
        }
      }
      function applyBeliefEvents(prior,next,patch,turn,events){
        if(!continuityPolicy(prior).beliefEvolution)return;
        const entries=(patch.continuityEvidence?.beliefEvents||[]).map(e=>({id:e.id,actorId:e.actorId,topicId:e.topicId,proposition:e.proposition,kind:e.kind,evidence:e.evidence,...(e.sourceId!==undefined?{sourceId:e.sourceId}:{}),...(e.stance!==undefined?{stance:e.stance}:{}),...(e.factId!==undefined?{factId:e.factId}:{}),turn}));
        events.beliefChanges=entries;
        if(entries.length)next.beliefLedger=[...(prior.beliefLedger||[]),...entries];
      }
      // Owner-authorized channels represent an established contact or dispatch
      // service, not an inferred travel route. Only prior committed knowledge
      // can be relayed; receiving during this advance cannot initiate a new hop.
      function informationConfig(v,id,txt){
        if(v.informationPropagation!==undefined&&typeof v.informationPropagation!=='boolean')throw Error('Invalid information propagation setting');
        if(v.informationPropagation===true&&v.beliefEvolution!==true)throw Error('Information propagation requires belief evolution');
        if(v.informationChannels!==undefined&&v.informationPropagation!==true)throw Error('Information channels require propagation');
        if(!v.informationPropagation)return {};
        const channels=v.informationChannels??[],seen=new Set(),factIds=new Set(v.facts.map(f=>f?.id));
        if(!Array.isArray(channels)||channels.length>64)throw Error('Invalid information channels');
        const ids=a=>Array.isArray(a)&&a.length<=32&&a.every(id)&&new Set(a).size===a.length;
        return {informationPropagation:true,informationChannels:channels.map(c=>{
          if(!c||!id(c.id)||seen.has(c.id)||!id(c.fromId)||!id(c.toId)||c.fromId===c.toId||[c.fromId,c.toId].includes('pc')||!['local','dispatch'].includes(c.kind)||!txt(c.fromLocation,600)||!txt(c.toLocation,600)||!Number.isSafeInteger(c.delayMinutes)||c.delayMinutes<1||c.delayMinutes>525600||!ids(c.factIds||[])||!ids(c.reportTopics||[])||!(c.factIds||[]).every(x=>factIds.has(x))||!(c.factIds||[]).length&&!(c.reportTopics||[]).length||c.kind==='local'&&continuityText(c.fromLocation)!==continuityText(c.toLocation))throw Error('Invalid information channel');
          seen.add(c.id);
          return {id:c.id,fromId:c.fromId,toId:c.toId,kind:c.kind,fromLocation:c.fromLocation.trim(),toLocation:c.toLocation.trim(),delayMinutes:c.delayMinutes,factIds:[...(c.factIds||[])],reportTopics:[...(c.reportTopics||[])]};
        })};
      }
      function informationKnown(state,f,id){
        return (state?.informationLedger||[]).some(e=>e.kind==='delivered'&&e.payloadKind==='fact'&&e.toId===id&&e.factId===f.id&&continuityText(e.proposition)===continuityText(f.text));
      }
      function informationMinute(t){
        return Number.isSafeInteger(t?.day)&&t.day>=1&&Number.isSafeInteger(t.minuteOfDay)&&t.minuteOfDay>=0&&t.minuteOfDay<1440&&Number.isSafeInteger((t.day-1)*1440+t.minuteOfDay)?(t.day-1)*1440+t.minuteOfDay:null;
      }
      function applyInformationPropagation(prior,next,npcs,patch,turn,events){
        const cfg=continuityPolicy(prior);
        if(!cfg.informationPropagation)return;
        events.informationChanges=[];
        const start=informationMinute(prior.time),end=informationMinute(next.time);
        if(start===null||end===null||end<=start)return;
        const old=prior.informationLedger||[],ledger=old.slice(),channels=cfg.informationChannels;
        const scene=new Set([...(prior.present||[]),...(patch.present||[]),...(patch.continuityEvidence?.scenes||[]).flatMap(x=>x.participants||[]),...(patch.npcs||[]).map(n=>n.id)]);
        const npc=id=>npcs.find(n=>n.id===id);
        const available=(id,location)=>{
          const n=npc(id);
          return !!n&&n.status==='alive'&&!n.inParty&&!scene.has(id)&&(n.health??100)>0&&typeof n.intelligence?.location==='string'&&continuityText(n.intelligence.location)===continuityText(location);
        };
        const channelKey=c=>verificationDigest(c);
        const put=e=>{ledger.push(e);events.informationChanges.push(e);};
        const terminal=id=>ledger.some(e=>e.messageId===id&&['delivered','cancelled'].includes(e.kind));
        const seenRecipient=(toId,payloadKind,key,proposition)=>ledger.some(e=>e.kind==='delivered'&&e.toId===toId&&e.payloadKind===payloadKind&&(payloadKind==='fact'?e.factId===key&&continuityText(e.proposition)===continuityText(proposition):continuityText(e.proposition)===continuityText(proposition)));
        const privateReport=(p,id)=>epistemicFacts(cfg,npcs).some(f=>!continuityKnown(f,id,npcs,prior)&&((f.mentions||[]).some(m=>continuityContains(p,m))||continuityContains(p,f.text)||epistemicMatches(p,f.affirmationPatterns)));
        let budget=64;
        const deliver=q=>{
          if(budget<=0||terminal(q.messageId))return;
          const c=channels.find(x=>x.id===q.channelId);
          if(!c||channelKey(c)!==q.channelKey){put({...q,kind:'cancelled',turn,atMinute:end,reason:'channel-revoked'});budget--;return;}
          if(q.dueMinute>end||!available(q.toId,c.toLocation)||c.kind==='local'&&!available(q.fromId,c.fromLocation))return;
          const f=cfg.facts.find(x=>x.id===q.factId);
          if(q.payloadKind==='fact'&&(!f||continuityText(f.text)!==continuityText(q.proposition))||q.payloadKind==='report'&&privateReport(q.proposition,q.toId)){
            put({...q,kind:'cancelled',turn,atMinute:end,reason:'authorization-changed'});budget--;return;
          }
          if(q.payloadKind==='fact'&&continuityKnown(f,q.toId,npcs,prior)||seenRecipient(q.toId,q.payloadKind,q.factId,q.proposition)){
            put({...q,kind:'cancelled',turn,atMinute:end,reason:'already-received'});budget--;return;
          }
          put({...q,kind:'delivered',turn,atMinute:end});budget--;
          if(q.payloadKind==='report'){
            const existing=beliefViews(next,q.toId).find(v=>continuityText(v.proposition)===continuityText(q.proposition));
            if(!existing){
              const event={id:'auto-info-'+q.messageId,actorId:q.toId,topicId:'auto-topic-'+verificationDigest(continuityText(q.proposition)),proposition:q.proposition,kind:'report',sourceId:q.fromId,evidence:'Engine-authorized information delivery '+q.messageId,turn};
              next.beliefLedger=[...(next.beliefLedger||[]),event];
            }
          }
        };
        // Mature previously dispatched messages first. A local contact requires
        // both grounded endpoints at the delivery checkpoint.
        for(const q of old)if(q.kind==='queued')deliver(q);
        const enqueue=(c,payloadKind,key,proposition)=>{
          if(budget<=0)return;
          const messageId=verificationDigest([channelKey(c),payloadKind,key,continuityText(proposition)]);
          if(ledger.some(e=>e.messageId===messageId))return;
          if(seenRecipient(c.toId,payloadKind,key,proposition))return;
          const q={messageId,channelId:c.id,channelKey:channelKey(c),fromId:c.fromId,toId:c.toId,medium:c.kind,payloadKind,proposition,...(payloadKind==='fact'?{factId:key}:{sourceTopicId:key}),kind:'queued',sentMinute:start,dueMinute:start+c.delayMinutes,atMinute:start,turn};
          if(!Number.isSafeInteger(q.dueMinute))return;
          put(q);budget--;deliver(q);
        };
        for(const c of channels){
          if(!available(c.fromId,c.fromLocation)||!available(c.toId,c.toLocation))continue;
          for(const factId of c.factIds){
            const f=cfg.facts.find(x=>x.id===factId);
            if(f&&continuityKnown(f,c.fromId,npcs,prior)&&!continuityKnown(f,c.toId,npcs,prior))enqueue(c,'fact',f.id,f.text);
          }
          for(const topicId of c.reportTopics){
            const v=beliefViews(prior,c.fromId).find(x=>x.topicId===topicId);
            if(v&&['reported','believes','suspects','uncertain'].includes(v.status)&&!privateReport(v.proposition,c.toId)&&!beliefViews(prior,c.toId).some(x=>continuityText(x.proposition)===continuityText(v.proposition)))enqueue(c,'report',topicId,v.proposition);
          }
        }
        if(events.informationChanges.length)next.informationLedger=ledger;
      }
      function beliefReviewKey(e){return verificationCanonical([e.actorId,continuityText(e.proposition),e.kind,e.sourceId||null,e.stance||null,e.factId||null,e.evidence]);}
      function validateContinuity(state,npcs,patch,prose){
        const cfg=continuityPolicy(state);
        if(Object.prototype.hasOwnProperty.call(patch,'beliefLedger')||Object.prototype.hasOwnProperty.call(patch,'beliefEvolution')||Object.prototype.hasOwnProperty.call(patch,'informationLedger')||Object.prototype.hasOwnProperty.call(patch,'informationPropagation')||Object.prototype.hasOwnProperty.call(patch,'informationChannels'))throw Error('Continuity: Narrator cannot modify the belief ledger or information ledger directly.');
        if(!cfg.enabled){if(state.powerGrowth?.enabled)throw Error('Continuity: power growth requires strict continuity.');const conflicts=lightweightConflicts(state,npcs,prose);if(conflicts.length)throw Error('Continuity: '+(conflicts[0].message||('Known fact contradicted: '+conflicts[0].fact)));return;}
        const fail=msg=>{throw Error('Continuity: '+msg);};
        if(Object.prototype.hasOwnProperty.call(patch,'continuity')||Object.prototype.hasOwnProperty.call(patch,'powerGrowth')||Object.prototype.hasOwnProperty.call(patch.pc||{},'powerGrowth'))fail('Narrator cannot modify owner-managed facts or power ledger.');
        const audit=patch.continuityEvidence??{};
        if(typeof audit!=='object'||Array.isArray(audit))fail('Invalid evidence object.');
        const alive=new Set(npcs.filter(n=>n.status!=='dead').map(n=>n.id));
        for(const n of patch.npcs||[])if(n.status!=='dead')alive.add(n.id);
        const actors=new Set(['pc',...[...(state.present||[]),...(patch.present||[])].filter(id=>alive.has(id))]);
        const list=key=>{const a=audit[key]??[];if(!Array.isArray(a)||a.length>128)fail('Invalid '+key+' evidence.');return a;};
        const speech=list('speech'),activities=list('activities'),quotes=continuityQuotes(prose),scenes=list('scenes');
        const start=new Set(['pc',...(state.present||[])]),end=new Set(['pc',...(patch.present||[])]);
        let lastSceneEnd=-1;
        for(const scene of scenes){
          if(!scene||typeof scene.location!=='string'||!scene.location.trim()||scene.location.length>600||!Array.isArray(scene.participants)||!scene.participants.length||scene.participants.length>128||new Set(scene.participants).size!==scene.participants.length||!scene.participants.every(id=>alive.has(id)||id==='pc')||!continuityEvidence(scene.excerpt,prose))fail('Invalid scene evidence.');
          const i=String(prose).indexOf(scene.excerpt);
          if(i<lastSceneEnd||String(prose).indexOf(scene.excerpt,i+1)!==-1)fail('Scene excerpts must be unique and ordered.');
          lastSceneEnd=i+scene.excerpt.length;
          for(const id of scene.participants)actors.add(id);
        }
        const sameScene=(ids,evidence)=>scenes.length?scenes.some(x=>ids.every(id=>x.participants.includes(id))&&x.excerpt.includes(evidence)):
          state.time?.location===patch.time?.location&&(ids.every(id=>start.has(id))||ids.every(id=>end.has(id)));
        const shared=(ids,e)=>{if(!sameScene(ids,e))fail('No shared scene evidence for '+ids.join(', ')+'.');};
        for(const s of speech)if(s&&scenes.length)shared([s.speakerId],s.quote);
        for(const s of speech)if(!s||!actors.has(s.speakerId)||!continuityEvidence(s.quote,prose)||!quotes.some(q=>q.text===s.quote))fail('Speech evidence must match quoted dialogue and a scene participant.');
        const old=state.time||{},t=patch.time||{},period={dawn:0,morning:1,noon:2,afternoon:3,evening:4,night:5,midnight:6};
        const prev=period[String(old.timeOfDay).toLowerCase()],next=period[String(t.timeOfDay).toLowerCase()];
        if(t.day===old.day&&prev!==undefined&&next!==undefined&&next<prev)fail('Time of day moved backward.');
        const minute=t.minuteOfDay;
        if(minute!=null&&(!Number.isSafeInteger(minute)||minute<0||minute>1439))fail('Invalid minute of day.');
        if(minute!=null&&Number.isSafeInteger(old.minuteOfDay)&&t.day===old.day&&minute<old.minuteOfDay)fail('Exact clock moved backward.');
        const anchor=state.continuityClock;
        if(minute!=null&&anchor&&(t.day<anchor.day||(t.day===anchor.day&&minute<anchor.minuteOfDay)))fail('Exact clock predates the last confirmed anchor.');
        const elapsed=minute!=null&&Number.isSafeInteger(old.minuteOfDay)?(t.day-old.day)*1440+minute-old.minuteOfDay:null;
        const totals=new Map(),activityKeys=new Set(),usedIds=new Set((state.activityLedger||[]).map(a=>a.id));
        for(const a of activities){
          if(!a||!actors.has(a.actorId)||!['training','travel','rest','other'].includes(a.kind)||!continuityEvidence(a.evidence,prose)||!['exact','estimated','unknown'].includes(a.certainty))fail('Activity needs a participant and exact chapter evidence.');
          if(typeof a.id!=='string'||!/^[-a-z0-9_]{1,80}$/.test(a.id)||usedIds.has(a.id))fail('Activity needs a unique, unused stable ID.');usedIds.add(a.id);
          const key=a.actorId+'::'+a.evidence;if(activityKeys.has(key))fail('Duplicate activity evidence.');activityKeys.add(key);
          if(scenes.length)shared([a.actorId],a.evidence);
          if(a.certainty==='unknown'){if(a.minutes!=null)fail('Unknown duration cannot contain minutes.');}
          else if(!Number.isSafeInteger(a.minutes)||a.minutes<1||a.minutes>525600)fail('Invalid activity duration.');
          if(a.gravity!=null&&(!Number.isFinite(a.gravity)||a.gravity<=0||a.gravity>1000000000))fail('Invalid training gravity.');
          if(a.certainty==='exact')totals.set(a.actorId,(totals.get(a.actorId)||0)+a.minutes);
        }
        if(elapsed!=null&&[...totals.values()].some(v=>v>elapsed))fail('Recorded activities exceed elapsed time.');
        const accepted=new Map();
        for(const g of patch.knowledge||[]){
          const f=cfg.facts.find(x=>x.id===g.id);
          if(!continuityEvidence(g.evidence,prose)||!actors.has(g.npcId)||g.npcId==='pc')fail('Knowledge grant needs a participant and exact chapter evidence.');
          if(g.source==='communication'){
            const sourceKnown=f?continuityKnown(f,g.sourceId,npcs,state):(npcs.find(n=>n.id===g.sourceId)?.intelligence?.knowledge||[]).some(k=>k.continuityVerified===true&&k.id===g.id&&continuityText(k.text)===continuityText(g.text));
            if(!actors.has(g.sourceId)||g.sourceId===g.npcId||!sourceKnown||!speech.some(s=>s.speakerId===g.sourceId&&s.quote===g.evidence))fail('Unsupported communication for '+g.id+'.');
            shared([g.sourceId,g.npcId],g.evidence);
            if(f&&f.mentions.length&&!f.mentions.some(m=>continuityContains(g.evidence,m)))fail('Disclosure lacks a registered fact marker: '+g.id+'.');
          }
          if(f){
            if(continuityText(g.text)!==continuityText(f.text))fail('Registered fact was redefined: '+g.id+'.');
            if(g.source!=='communication'&&!continuityKnown(f,g.npcId,npcs,state))fail('Private registered fact requires authorized disclosure: '+g.id+'.');
          }
          if(!['witness','communication','self'].includes(g.source))fail('Invalid knowledge source.');
          if(g.source==='self'&&!(patch.npcs||[]).some(n=>n.id===g.npcId&&n.profile?.activity))fail('Self knowledge needs activity evidence.');
          if(g.source!=='communication')shared([g.npcId],g.evidence);
          if(accepted.has(g.npcId+'::'+g.id))fail('Duplicate knowledge grant.');
          accepted.set(g.npcId+'::'+g.id,g);
        }
        validateEpistemic(cfg,state,npcs,patch,prose,quotes,speech,actors,accepted,shared,fail);
        validateBeliefEvents(cfg,state,npcs,patch,prose,actors,speech,quotes,shared,accepted,fail);
        const updates=(patch.npcs||[]).flatMap(n=>[n.look,n.memory,n.agenda,...Object.values(n.profile||{})]);
        if(patch.publicEvent){if(!continuityEvidence(audit.publicEvidence,prose))fail('Public event needs exact chapter evidence.');for(const id of patch.witnesses||[])shared([id],audit.publicEvidence);}
        if(patch.rumor&&!continuityEvidence(audit.rumorEvidence,prose))fail('Rumor needs narrated evidence.');
        for(const f of cfg.facts){
          for(const bad of f.forbidden)if([prose,...updates].some(v=>continuityContains(v,bad)))fail('Contradiction of '+f.id+': '+bad);
          // A denial is actor-relative: someone who never learned the fact may still believe the old story.
          for(const q of quotes){
            if(!(f.knownDenials||[]).some(m=>continuityContains(q.text,m)))continue;
            const matches=speech.filter(s=>s.quote===q.text);
            if(matches.length!==1)fail('Attribute denial mentioning '+f.id+' to one speaker.');
            const id=matches[0].speakerId,disclosure=accepted.get(id+'::'+f.id);
            if(continuityKnown(f,id,npcs,state)||(disclosure&&String(prose).indexOf(disclosure.evidence)<q.index))fail('Knowledge regression for '+id+': '+f.id+'. Repair the dialogue rather than replaying the revelation.');
          }
          if(!f.mentions.length||f.audience.includes('public'))continue;
          for(const g of patch.knowledge||[])if(g.id!==f.id&&f.mentions.some(m=>continuityContains(g.text,m)))fail('Registered private fact cannot be introduced under another ID: '+f.id+'.');
          if([patch.publicEvent,patch.rumor].some(v=>f.mentions.some(m=>continuityContains(v,m))))fail('Private registered fact cannot enter public event or rumor: '+f.id+'.');
          for(const q of quotes){
            if(!f.mentions.some(m=>continuityContains(q.text,m)))continue;
            const matches=speech.filter(s=>s.quote===q.text);
            if(matches.length!==1)fail('Attribute dialogue mentioning '+f.id+' to one speaker.');
            const id=matches[0].speakerId,disclosure=accepted.get(id+'::'+f.id);
            if(!continuityKnown(f,id,npcs,state)&&!(disclosure&&String(prose).indexOf(disclosure.evidence)<q.index))fail(id+' has no authorized knowledge of '+f.id+'.');
          }
          for(const n of patch.npcs||[]){
            if(![n.memory,n.agenda,n.look,...Object.values(n.profile||{})].some(v=>f.mentions.some(m=>continuityContains(v,m))))continue;
            if(!continuityKnown(f,n.id,npcs,state)&&!accepted.has(n.id+'::'+f.id))fail('Unproven private fact in '+n.id+' memory or agenda: '+f.id+'.');
          }
        }
        for(const n of patch.npcs||[])if(n.memory){
          if(!actors.has(n.id)||!continuityEvidence(n.memoryEvidence,prose))fail('NPC memory requires scene participation and exact chapter evidence: '+n.id+'.');
          if(scenes.length||state.time?.location!==patch.time?.location)shared([n.id],n.memoryEvidence);
          if(/^Permanent continuity correction:/i.test(n.memory))fail('Only the owner may register permanent corrections.');
        }
      }
      function applyContinuityTime(prior,next,patch,turn,events){
        const oldMinute=prior.time?.minuteOfDay,minute=patch.time?.minuteOfDay;
        if(Number.isSafeInteger(minute)){next.time.minuteOfDay=minute;next.continuityClock={day:next.time.day,minuteOfDay:minute,turn};}
        else {delete next.time.minuteOfDay;if(!next.continuityClock&&Number.isSafeInteger(oldMinute))next.continuityClock={day:prior.time.day,minuteOfDay:oldMinute,turn:turn-1};}
        events.elapsedMinutes=Number.isSafeInteger(oldMinute)&&Number.isSafeInteger(minute)?(next.time.day-prior.time.day)*1440+minute-oldMinute:null;
        events.activities=(patch.continuityEvidence?.activities||[]).map(a=>({...a,turn}));
        if(events.activities.length)next.activityLedger=[...(prior.activityLedger||[]),...events.activities.map(({evidence,...a})=>a)];
      }
      // Optional deterministic progression, anchored by the owner; no migration by inference.
      function growthPower(baseline,hours){
        return Math.round(baseline*Math.pow(1+hours/20,0.4)/1000)*1000;
      }
      function growthSeed(v,turn){
        if(v==null)return null;
        if(typeof v!=='object'||Array.isArray(v)||v.enabled!==true||!Number.isSafeInteger(v.baselinePower)||v.baselinePower<1000||v.baselinePower>1e12||!Number.isFinite(v.effectiveHours)||v.effectiveHours<0||v.effectiveHours>1e6||!Number.isFinite(v.referenceGravity)||v.referenceGravity<1||!Number.isFinite(v.maximumGravity)||v.maximumGravity<=v.referenceGravity||v.maximumGravity>1e6)throw Error('Invalid growth baseline, hours or gravity limits.');
        const base=growthPower(v.baselinePower,v.effectiveHours);
        return {version:1,enabled:true,baselinePower:v.baselinePower,effectiveHours:v.effectiveHours,referenceGravity:v.referenceGravity,maximumGravity:v.maximumGravity,basePower:base,greatApePower:base*10,activatedTurn:turn,lastCreditTurn:turn};
      }
      function growthSettings(prior,v){
        if(prior.powerGrowth){
          if(JSON.stringify(v)!==JSON.stringify(prior.powerGrowth))throw Error('Active growth ledger cannot be reset or edited in settings.');
          return prior.powerGrowth;
        }
        if(v==null)return null;
        if(prior.preset!=='dragon-ball'&&prior.world!=='Dragon Ball')throw Error('Saiyan growth is only supported for Dragon Ball.');
        return growthSeed(v,prior.turnCount);
      }
      function applyGrowth(prior,next,events,turn){
        const g=prior.powerGrowth;if(!g?.enabled)return;
        if(!prior.continuity?.enabled)throw Error('Continuity: power growth requires strict continuity.');
        let hours=g.effectiveHours;
        const credits=[];
        // A bounded confirmed interval is mandatory. No estimated, ongoing,
        // unproductive or unrecovered session earns automatic power.
        if(Number.isSafeInteger(events.elapsedMinutes)&&events.elapsedMinutes>0){
          for(const a of events.activities||[]){
            if(a.actorId!=='pc'||a.kind!=='training'||a.certainty!=='exact'||a.productive!==true||a.recovered!==true||!['light','moderate','intensive'].includes(a.intensity)||!(a.gravity>g.referenceGravity&&a.gravity<=g.maximumGravity))continue;
            const intensity={light:.5,moderate:.75,intensive:1}[a.intensity];
            const effective=a.minutes/60*intensity*Math.max(0,Math.log10(a.gravity/g.referenceGravity)/2);
            if(effective>0){hours+=effective;credits.push({id:a.id,effectiveHours:effective});}
          }
        }
        if(!credits.length)return;
        hours=Math.round(hours*1e9)/1e9;
        if(!Number.isFinite(hours)||hours>1e6)throw Error('Continuity: growth ledger exceeds supported range.');
        const basePower=growthPower(g.baselinePower,hours);
        next.powerGrowth={...g,effectiveHours:hours,basePower,greatApePower:basePower*10,lastCreditTurn:turn};
        events.powerGrowth={before:g.basePower,after:basePower,delta:basePower-g.basePower,credits};
        if(Array.isArray(events.deltas)&&basePower!==g.basePower)events.deltas.push({label:'Battle power',delta:basePower-g.basePower});
      }

function continuityPriorNpcs(t,campaignId,snapshot){
  const map=new Map([...t.App_Characters.values()].map(x=>x.value).filter(x=>x.campaign_id===campaignId).map(x=>[x.id,cleanNpc(x)]));
  for(const [id,n] of Object.entries(snapshot?.touchedNpcs||{})){if(n)map.set(id,cleanNpc(n));else map.delete(id);}
  return [...map.values()];
}
      // World integrity v1: scoped, source-backed canon and conserved tracked cash.
      // Historical projections are never spendable balances. Unknown is not zero.
      function worldIntegrityContext(state){
        const active=state.preset==='one-piece'&&state.creation?.continuity==='canon'&&/before luffy sets sail/i.test(state.creation?.era||'');
        const conomi=active&&/arlong|conomi|cocoyasi|coco village/i.test(state.time?.location||'');
        const facts=conomi?[
          {id:'nezumi-16',text:'Nezumi is the corrupt Marine captain of Branch 16, bribed by Arlong.',source:'https://one-piece.com/character/Nezumi/index.html'},
          {id:'arlong-bounty',text:'Arlong is a former Sun Pirate; his established East Blue bounty is 20,000,000 berries.',source:'https://one-piece.com/character/Arlong/index.html'},
          {id:'nami-agreement',text:'Nami was coerced into cartography and agreed to raise 100,000,000 berries to free her village. Approximately eight years of occupation by the original arc. Her personal savings are not Arlong treasury. Bell-mère was killed by Arlong. Do not force future canonical events.',source:'https://one-piece.com/comics/o9/index.html'},
          {id:'nami-motivation',text:'Nami comes from Cocoyasi and dreams of making a map of the world. Her prior allegiance to Arlong was coerced. Her savings and private motives are not automatically known to others.',source:'https://one-piece.com/story/east_blue/index.html'},
          {id:'hatchan-history',text:'Hatchan previously belonged to the Sun Pirates; he uses six swords.',source:'https://one-piece.com/character/Hacchan/index.html'},
          {id:'kuroobi-history',text:'Kuroobi is a former Sun Pirate and an accomplished fish-man karate practitioner; his East Blue bounty is 9,000,000 berries.',source:'https://one-piece.com/character/Kuroobi/index.html'},
          {id:'conomi-tribute',text:'The original tribute regime demands 100,000 berries for each adult and 50,000 for each child per month. Canon does not establish historical total receipts or treasury.',source:'One Piece manga chapter 78; https://onepiece.fandom.com/wiki/Arlong_Park'}
        ]:[];
        return {facts,conomi};
      }
      function initialEconomy(state){
        if(state.economy!==undefined)return JSON.parse(JSON.stringify(state.economy));
        const receipt=(state.chronicle||[]).find(c=>c.turn===62&&/4,613,000 berries in the strongbox/.test(c.text||'')&&/accounts are not yet reconciled/i.test(c.text||''));
        if(state.preset==='one-piece'&&state.pc?.name==='King D. Kairo'&&state.turnCount>=62&&receipt){
          return {version:1,accounts:[{id:'arlong-strongbox',label:'Recovered Arlong Park strongbox',opening:4613000,balance:0},{id:'arlong-other-assets',label:'Other Arlong assets',opening:null,balance:null}],transactions:[{id:'legacy-ch62-strongbox',turn:62,from:'arlong-strongbox',to:'pc',amount:4613000,evidence:receipt.text}],reconciliations:[{id:'arlong-tribute',status:'unreconciled',monthlyAssessment:39000000,monthsProjected:96,projectedGross:3744000000,actualReceipts:null,expenses:null,otherAssets:null,knownCashRecovered:4613000,assessmentEvidence:{turn:46,adults:330,children:120,adultRate:100000,childRate:50000},historicalReports:[{turn:45,source:'Cabaji',reportedTwoMonthCommission:1140000,reportedFraction:0.1,impliedBaseIfAccurate:11400000,status:'testimony; basis and completeness unverified'}]}]};
        }
        return {version:1,accounts:[],transactions:[],reconciliations:[]};
      }
      function economyAmountMention(e,amount){
        const digits=String(amount),commas=digits.replace(/\B(?=(\d{3})+(?!\d))/g,',');
        if(new RegExp('(?:^|[^\\d,.])(?:'+digits+'|'+commas+')(?![\\d,.])').test(e))return true;
        const small=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'],tens=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
        function words(n){if(n<20)return small[n];if(n<100)return tens[Math.floor(n/10)]+(n%10?' '+words(n%10):'');if(n<1000)return words(Math.floor(n/100))+' hundred'+(n%100?' '+words(n%100):'');for(const [v,label] of [[1e12,'trillion'],[1e9,'billion'],[1e6,'million'],[1000,'thousand']])if(n>=v)return words(Math.floor(n/v))+' '+label+(n%v?' '+words(n%v):'');}
        const clean=s=>String(s).toLowerCase().replace(/\band\b/g,' ').replace(/[^a-z0-9]+/g,' ').trim().replace(/\s+/g,' ');
        if(amount>999999999999999)return false;
        return (' '+clean(e)+' ').includes(' '+clean(words(amount))+' ');
      }
      function economyReceiptEvidence(e,amount,kind){
        if(!economyAmountMention(e,amount)||!/\b(?:berr(?:y|ies)|zeni|ryo|jenny|cash|coins?|notes?|money|currency|gold|payout|bounty)\b/i.test(e)||/\b(?:projected|estimated|approximately|hypothetical|arrears|unpaid|promised|would pay|could pay|owed|per month|each month|not yet|never paid|had been paid)\b/i.test(e))return false;
        return kind==='bounty'?/\bbounty\b/i.test(e)&&/\b(?:paid|handed|credited|received|collected|transferred|counted out)\b/i.test(e):/\b(?:counted|contained|held|found|produced|opened|handed|seized|confiscated|recovered|received|credited|paid|collected|transferred|took possession|laid out|passed over|delivered)\b/i.test(e);
      }
      function economyLegacyReceipt(state,prose,amount){
        const pc=String(state.pc?.name||'').split(/\s+/).pop();
        if(!pc)return null;
        const esc=pc.replace(/[.*+?^$\u007b\u007d()|[\]\\]/g,'\\$&');
        const direction=new RegExp('\\b'+esc+'\\b.{0,45}\\b(?:received|collected|confiscated|seized|recovered|took possession)\\b|\\b(?:handed|paid|credited|transferred|counted out)\\b.{0,100}\\b(?:to|into)\\s+'+esc+'\\b','i');
        const out=[];
        for(const raw of String(prose||'').match(/[^.!?\n]+(?:[.!?]+|$)/g)||[]){
          const e=raw.trim();if(e.length<8||e.length>1200||!direction.test(e))continue;
          const kind=/\bbounty\b/i.test(e)?'bounty':'cash';
          if(kind==='cash'&&!/\bNezumi\b/i.test(e))continue;
          if(economyReceiptEvidence(e,amount,kind))out.push({owner:kind==='bounty'?'Marine bounty payout':'Captain Nezumi',kind,evidence:e});
        }
        return out.length===1?out[0]:null;
      }
      function resolveEconomy(state,patch,prose,turn){
        const fail=m=>{throw Error('Continuity: Economy: '+m);};
        if(Object.prototype.hasOwnProperty.call(patch,'economy')||Object.prototype.hasOwnProperty.call(patch,'worldIntegrity'))fail('Owner-managed state cannot be overwritten.');
        const ledger=initialEconomy(state);
        if(ledger.version!==1||!Array.isArray(ledger.accounts)||!Array.isArray(ledger.transactions)||!Array.isArray(ledger.reconciliations))fail('Invalid persistent ledger.');
        let transfers=patch.economicTransfers??[];
        if(!Array.isArray(transfers)||transfers.length>32)fail('Invalid transfers.');
        const amountOk=n=>Number.isSafeInteger(n)&&n>0;
        const ids=new Set(ledger.transactions.map(t=>t.id));
        const accounts=new Map(ledger.accounts.map(a=>[a.id,a]));
        if(accounts.size!==ledger.accounts.length||ledger.accounts.some(a=>!a||typeof a.id!=='string'||a.id==='pc'||!/^[a-z0-9][a-z0-9_-]{0,79}$/.test(a.id)||(a.balance!==null&&(!Number.isSafeInteger(a.balance)||a.balance<0))))fail('Invalid tracked account.');
        const playerDelta=patch.pc?.moneyChange??0;
        let pcBalance=state.pc?.money??0,delta=0;
        const discoveries=patch.economicDiscoveries??[],discovered=[];
        if(!Array.isArray(discoveries)||discoveries.length>32)fail('Invalid economic discoveries.');
        const exact=e=>typeof e==='string'&&e.length>=8&&e.length<=1200&&String(prose||'').includes(e);
        const protectedArlong=ledger.reconciliations.some(x=>x.id==='arlong-tribute');
        for(const d of discoveries){
          if(!d||typeof d.id!=='string'||!/^[a-z0-9][a-z0-9_-]{0,79}$/.test(d.id)||d.id==='pc'||typeof d.owner!=='string'||d.owner.trim().length<2||d.owner.length>120||!['cash','bounty','destination'].includes(d.kind)||!Number.isSafeInteger(d.amount)||d.amount<0||!exact(d.evidence))fail('Invalid economic discovery; exact chapter evidence and a distinct account are required.');
          const existing=accounts.get(d.id);
          if(existing&&(existing.balance!==null||ledger.transactions.some(t=>t.from===d.id||t.to===d.id)))fail('Account already funded or used; discovery cannot refill it.');
          if(d.kind!=='bounty'&&(/\barlong\b/i.test(d.owner)||/^arlong[-_]/i.test(d.id)))fail('Arlong assets require historical reconciliation or an owner-authorized correction.');
          if(d.kind==='destination'){
            if(d.amount!==0||!transfers.some(t=>t.to===d.id&&t.from==='pc')||!d.evidence.toLowerCase().includes(d.owner.toLowerCase()))fail('Destination discovery must identify the recipient and start as a zero-balance tracked bucket.');
          }else{
            if(!amountOk(d.amount)||!economyReceiptEvidence(d.evidence,d.amount,d.kind))fail('New funds require a current counted or received amount, not an estimate or historical payment.');
            if(d.kind==='cash'&&!d.evidence.toLowerCase().includes(d.owner.toLowerCase()))fail('Cash discovery must identify its owner in the evidence.');
            if(ledger.accounts.some(a=>a.discovery?.evidence===d.evidence)||ledger.transactions.some(t=>t.evidence===d.evidence))fail('Discovery evidence already credited.');
          }
          const account={id:d.id,label:d.owner,opening:d.amount,balance:d.amount,discovery:{kind:d.kind,evidence:d.evidence,turn}};
          if(existing)Object.assign(existing,account);else{accounts.set(d.id,account);ledger.accounts.push(account);}
          discovered.push(account);
        }
        if(!transfers.length&&playerDelta>0&&discovered.length===1&&discovered[0].balance===playerDelta&&discovered[0].discovery.kind!=='destination'){
          const a=discovered[0];transfers=[{id:'auto-receipt-'+turn,from:a.id,to:'pc',amount:playerDelta,evidence:a.discovery.evidence}];
        }
        if(!transfers.length&&playerDelta>0&&!discovered.length&&protectedArlong){
          const receipt=economyLegacyReceipt(state,prose,playerDelta);
          if(receipt){
            const id='receipt-'+(receipt.kind==='bounty'?'bounty':'nezumi')+'-'+turn;
            if(accounts.has(id)||ledger.accounts.some(a=>a.discovery?.evidence===receipt.evidence)||ledger.transactions.some(t=>t.evidence===receipt.evidence))fail('Receipt already credited.');
            const account={id,label:receipt.owner,opening:playerDelta,balance:playerDelta,discovery:{kind:receipt.kind,evidence:receipt.evidence,turn}};
            ledger.accounts.push(account);accounts.set(id,account);
            transfers=[{id:'auto-receipt-'+turn,from:id,to:'pc',amount:playerDelta,evidence:receipt.evidence}];
          }
        }
        for(const t of transfers){
          if(!t||typeof t.id!=='string'||!/^[a-z0-9][a-z0-9_-]{0,79}$/.test(t.id)||ids.has(t.id)||t.from===t.to||!amountOk(t.amount)||typeof t.evidence!=='string'||t.evidence.length<8||t.evidence.length>1200||!String(prose||'').includes(t.evidence))fail('Invalid or duplicate transfer; exact chapter evidence required.');
          const from=t.from==='pc'?null:accounts.get(t.from),to=t.to==='pc'?null:accounts.get(t.to);
          if((t.from!=='pc'&&!from)||(t.to!=='pc'&&!to))fail('Unknown account.');
          if((from&&(!Number.isSafeInteger(from.balance)||from.balance<t.amount))||(t.from==='pc'&&pcBalance<t.amount))fail('Insufficient or unverified source balance.');
          if(to&&!Number.isSafeInteger(to.balance))fail('Destination balance is unverified.');
          if(to&&!Number.isSafeInteger(to.balance+t.amount))fail('Balance overflow.');
          if(from)from.balance-=t.amount;else{pcBalance-=t.amount;delta-=t.amount;}
          if(to)to.balance+=t.amount;else{pcBalance+=t.amount;delta+=t.amount;}
          if(!Number.isSafeInteger(pcBalance)||pcBalance<0)fail('Invalid protagonist balance.');
          ids.add(t.id);ledger.transactions.push({id:t.id,turn,from:t.from,to:t.to,amount:t.amount,evidence:t.evidence});
        }
        if(transfers.length&&delta!==playerDelta)fail('Protagonist delta must equal net tracked cash transfers.');
        if(!Number.isSafeInteger(playerDelta)||!Number.isSafeInteger((state.pc?.money??0)+playerDelta)||(state.pc?.money??0)+playerDelta<0)fail('Invalid protagonist cash delta.');
        // Recovered cash and an unreconciled source must not mint another payout.
        // Protect old Arlong assets even after reconciliation; independent receipts use their own accounts.
        if(protectedArlong&&playerDelta>0&&!transfers.length){
          const narrative=String(prose||'')+' '+String(patch.chronicle||'');
          const atPark=/arlong park/i.test(state.time?.location||'');
          const sourceClaim=/strongbox|tribute|treasury|hidden (?:cash|reserve|fortune)|(?:account|ledger).{0,25}(?:cash|berries|money|balance)|arlong.s (?:cash|money|fortune|assets|reserves)/i.test(narrative);
          if(atPark||sourceClaim)fail('Cash receipt needs its actual funded source. Arlong projections and recovered cash are not funds. Use economicDiscoveries and economicTransfers for Nezumi cash, bounty payments, and newly counted funds.');
        }
        return ledger;
      }
      // Reconcile confirmed records only; this is an owner operation, never a narrator patch.
      function reconcileHistoricalCash(state,id,record){
        const fail=m=>{throw Error('Economy reconciliation: '+m);};
        const ledger=initialEconomy(state),r=ledger.reconciliations.find(x=>x.id===id);
        if(!r||r.status!=='unreconciled')fail('No outstanding reconciliation.');
        const fields=['actualReceipts','consumedExpenses','noncashAssetCost','otherOutflows'];
        if(!record||fields.some(k=>!Number.isSafeInteger(record[k])||record[k]<0)||typeof record.source!=='string'||record.source.trim().length<12||record.source.length>1200)fail('Confirmed amounts and a supporting record are required.');
        const total=record.consumedExpenses+record.noncashAssetCost+record.otherOutflows+r.knownCashRecovered;
        if(!Number.isSafeInteger(total)||total>record.actualReceipts)fail('Outflows and recovered cash exceed receipts.');
        const remaining=record.actualReceipts-total;
        const account=ledger.accounts.find(a=>a.id==='arlong-other-assets');
        if(id!=='arlong-tribute'||!account||account.balance!==null)fail('Expected unreconciled account is unavailable.');
        Object.assign(r,{status:'reconciled',actualReceipts:record.actualReceipts,expenses:record.consumedExpenses,otherAssets:record.noncashAssetCost,otherOutflows:record.otherOutflows,unspentCash:remaining,source:record.source.trim()});
        account.opening=remaining;account.balance=remaining;
        return ledger;
      }
      function validateWorldIntegrity(state,patch,prose){
        const ctx=worldIntegrityContext(state);
        if(ctx.conomi){
          const text=String(prose||'')+' '+String(patch.chronicle||'');
          const failures=[
            [/\b(?:Captain|Marine Captain)\s+Verrick\b/i,'Use Captain Nezumi of Branch 16, not a substitute.'],
            [/\bPisco\s+(?:the\s+)?(?:accountant|clerk|treasurer)\b/i,'Do not invent a named Arlong accountant.'],
            [/\bNezumi\b.{0,45}\b(?:17th|15th|18th|19th|20th|seventeenth|fifteenth)\s+(?:Marine\s+)?Branch\b/i,'Nezumi commands Branch 16.'],
            [/\b(?:ten|10)\s+years?\s+(?:of\s+)?(?:Arlong.s\s+)?(?:occupation|forced cartography|tribute)\b/i,'Use the established approximately eight-year occupation.'],
            [/\bHatchan\b.{0,100}\bnever\s+(?:served|sailed)\s+(?:under|with)\s+(?:another|anyone|the Sun Pirates)\b/i,'Preserve Hatchan’s former Sun Pirates service.']
          ];
          for(const [pattern,reason] of failures)if(pattern.test(text))throw Error('Continuity: Canon: '+reason);
          for(const n of patch.npcs||[])if(/\bCaptain Verrick\b/i.test(n.name||''))throw Error('Continuity: Canon: Use the established Marine captain.');
        }
        return resolveEconomy(state,patch,prose,(state.turnCount||0)+1);
      }
      function worldIntegrityConflicts(state,patch,prose){try{validateWorldIntegrity(state,patch,prose);return [];}catch(e){return [{type:'world-integrity',message:String(e.message||e)}];}}
      function worldIntegrityPrompt(state){
        const ctx=worldIntegrityContext(state),ledger=initialEconomy(state);
        return ['=== ENGINE WORLD INTEGRITY ===','Source-backed baseline is narrator reference only, not actor knowledge. Committed campaign divergences override baseline; do not preplay later canon. Where facts are unknown, use neutral description, not invented names, financial histories, institutions or exact numbers.',...(ctx.facts.length?[JSON.stringify(ctx.facts)]:[]),'The following ledger is authoritative for tracked accounts. A null balance means unknown, not empty and not spendable. Assessments/projections are not actual historical receipts. Never invent missing receipts, expenses, hidden cash or duplicate recovered money. Only reveal legitimately discovered evidence; no private NPC knowledge leaks.',JSON.stringify({...ledger,transactions:ledger.transactions.slice(-12)}),'If a tracked cash transfer is actually narrated, emit economicTransfers [{id,from,to,amount,evidence}] using funded account IDs or pc, exact evidence substring, positive integer amount, and pc.moneyChange equal to net cash flow. A newly counted separate cash lot can be established in the same patch with economicDiscoveries [{id,owner,kind,amount,evidence}]; kind is cash, bounty, or destination. Use a distinct stable account ID, exact prose containing the amount and a current count or receipt, and the owner named in that prose. A bounty must be actually paid. A destination starts at zero and tracks transfers, not the recipient’s total wealth. Then transfer from/to those accounts. Nezumi cash, bounty payouts, Arlong treasury, and Nami commissions are separate. Never fund from historical payments, projections, promises, or previously recovered amounts. If a receipt is not established do not credit cash. Do not emit economy or worldIntegrity. Untracked ordinary legacy purchases/rewards remain subject to the normal rules. Never award unreconciled Arlong assets.'];
      }


function verifyWorldIntegrityCommit(old,r,u){
  const expected=validateWorldIntegrity(old.state,u.statePatch,u.prose);
  const shouldPersist=expected.accounts.length||expected.transactions.length||old.state.economy!==undefined;
  need(stable(r.state.economy)===stable(shouldPersist?expected:undefined),'World integrity: tracked cash ledger mismatch');
  need(r.state.pc.money===(old.state.pc.money??0)+(u.statePatch.pc.moneyChange??0),'World integrity: protagonist cash mismatch');
}
const {memoryRegressionConflicts}=require('./durable-memory.js');
      function lightweightConflicts(state,npcs,prose){
        const cfg=continuityPolicy(state);
        if(cfg.enabled)return [];
        const cast=[{id:'pc',name:state.pc?.name},...npcs].filter(n=>n.name);
        const esc=s=>String(s).replace(/[.*+?^$\u007b\u007d()|[\]\\]/g,'\\$&');
        const conflicts=memoryRegressionConflicts(state,npcs,prose);
        for(const q of continuityQuotes(prose)){
          const before=prose.slice(Math.max(0,q.index-160),q.index),after=prose.slice(q.index+q.text.length+2,q.index+q.text.length+162);
          const speakers=cast.filter(n=>{const name=esc(n.name),verb='(?:said|says|asked|asks|replied|replies|answered|answers|declared|declares|muttered|mutters|whispered|whispers|added|adds)';return new RegExp('\\b'+name+'\\s+'+verb+'\\s*[:,]?\\s*$','i').test(before)||new RegExp('^\\s*[,—-]?\\s*(?:'+name+'\\s+'+verb+'|'+verb+'\\s+'+name+')\\b','i').test(after);});
          if(speakers.length!==1)continue;
          const actor=speakers[0];
          for(const f of cfg.facts)if(continuityKnown(f,actor.id,npcs,state)&&(f.knownDenials||[]).some(phrase=>continuityContains(q.text,phrase)))conflicts.push({actorId:actor.id,factId:f.id,quote:q.text,fact:f.text});
        }
        return conflicts;
      }

function verifyDurableMemories(prior,npcs,turn){
  for(const n of npcs){
    const old=prior.find(x=>x.id===n.id),before=old?.memories||[],after=n.memories||[];
    need(Array.isArray(after)&&after.length>=before.length&&stable(after.slice(0,before.length))===stable(before),'Cannot erase or rewrite historical memories: '+n.name);
    need(stable(n.memorySummary)===stable(old?.memorySummary),'Cannot overwrite historical memory summary during a turn');
    for(const m of after.slice(before.length))need(m&&m.turn===turn&&typeof m.text==='string'&&m.text.trim(),'New memory must belong to current chapter: '+n.name);
    const kb=old?.intelligence?.knowledge||[],ka=n.intelligence?.knowledge||[];
    need(Array.isArray(ka)&&ka.length>=kb.length&&stable(ka.slice(0,kb.length))===stable(kb),'Cannot erase or rewrite historical knowledge: '+n.name);
    const ids=new Set();
    for(const k of ka){need(k&&typeof k.id==='string'&&!ids.has(k.id),'Duplicate NPC knowledge: '+n.name);ids.add(k.id);}
    for(const k of ka.slice(kb.length))need(k.turn===turn&&typeof k.text==='string'&&k.text.trim(),'New knowledge must belong to current chapter: '+n.name);
  }
}
function verifyContinuityCommit(t,old,r,n,u){
  need(stable(r.state.continuity)===stable(old.state.continuity),'Continuity policy cannot change during a turn');
  const cfg=continuityPolicy(old.state);
  if(!cfg.beliefEvolution)need(stable(r.state.beliefLedger)===stable(old.state.beliefLedger),'Belief ledger cannot change outside enabled mode');
  if(!cfg.informationPropagation)need(stable(r.state.informationLedger)===stable(old.state.informationLedger)&&u.events?.informationChanges===undefined,'Information ledger cannot change outside enabled mode');
  if(!cfg.enabled){need(!old.state.powerGrowth?.enabled&&stable(r.state.powerGrowth)===stable(old.state.powerGrowth),'Growth requires strict continuity; policy is immutable during turns');const prior=continuityPriorNpcs(t,r.id,null);validateContinuity(old.state,prior,u.statePatch,u.prose);verifyDurableMemories(prior,n,u.turnNumber);return;}
  const prior=continuityPriorNpcs(t,r.id,null);
  validateContinuity(old.state,prior,u.statePatch,u.prose);
  verifyNarrativeReceipt(old.state,prior,u);
  const expected=JSON.parse(JSON.stringify(old.state)),p=u.statePatch,events={};
  expected.time={...expected.time,day:p.time.day,timeOfDay:p.time.timeOfDay,location:p.time.location};
  applyContinuityTime(old.state,expected,p,u.turnNumber,events);
  applyBeliefEvents(old.state,expected,p,u.turnNumber,events);
  applyInformationPropagation(old.state,expected,prior,p,u.turnNumber,events);
  need(stable(r.state.informationLedger)===stable(expected.informationLedger)&&stable(u.events?.informationChanges)===stable(events.informationChanges),'Information ledger or receipt mismatch');
  need(stable(r.state.beliefLedger)===stable(expected.beliefLedger)&&stable(u.events?.beliefChanges)===stable(events.beliefChanges),'Belief ledger or receipt mismatch');
  applyGrowth(old.state,expected,events,u.turnNumber);
  need(stable(r.state.powerGrowth)===stable(expected.powerGrowth)&&stable(u.events?.powerGrowth)===stable(events.powerGrowth),'Power growth receipt or state mismatch');
  for(const k of ['time','continuityClock','activityLedger'])need(stable(r.state[k])===stable(expected[k]),'Continuity state mismatch: '+k);
  need(stable(u.events?.elapsedMinutes)===stable(events.elapsedMinutes)&&stable(u.events?.activities)===stable(events.activities),'Continuity activity receipt mismatch');
  if(cfg.epistemicAudit)for(const g of p.knowledge||[]){
    const priorNpc=prior.find(x=>x.id===g.npcId),committed=n.find(x=>x.id===g.npcId)||priorNpc;
    need((committed?.intelligence?.knowledge||[]).some(k=>k.id===g.id&&k.continuityVerified===true&&continuityText(k.text)===continuityText(g.text)),'Missing committed epistemic knowledge: '+g.npcId+'::'+g.id);
  }
  for(const npc of n){
    const previous=prior.find(x=>x.id===npc.id),before=previous?.intelligence?.knowledge||[],after=npc.intelligence?.knowledge||[];
    const ids=new Set();
    for(const k of after){
      need(!ids.has(k.id),'Duplicate committed knowledge');ids.add(k.id);
      const existing=before.find(x=>x.id===k.id);
      if(existing&&stable(existing)===stable(k))continue;
      const grant=(p.knowledge||[]).find(g=>g.npcId===npc.id&&g.id===k.id);
      need(grant&&k.continuityVerified===true&&k.turn===u.turnNumber&&k.text===String(grant.text).trim()&&k.source===grant.source&&k.evidence===grant.evidence&&k.sourceId===(grant.source==='communication'?grant.sourceId:null),'Unverified committed knowledge: '+npc.id);
      need(!existing||existing.continuityVerified!==true,'Cannot replace verified knowledge');
    }
    for(const k of before)need(after.some(x=>x.id===k.id),'Cannot remove historical knowledge');
    const oldMem=previous?.memories||[],newMem=npc.memories||[];
    need(newMem.length>=oldMem.length&&stable(newMem.slice(0,oldMem.length))===stable(oldMem),'Cannot rewrite historical NPC memories');
    const update=(p.npcs||[]).find(x=>x.id===npc.id);
    for(const m of newMem.slice(oldMem.length)){
      const direct=update?.memory&&m.text===String(update.memory).trim()&&m.evidence===update.memoryEvidence&&m.pinned===Boolean(update.pinMemory);
      const publicWitness=p.publicEvent&&(p.witnesses||[]).includes(npc.id)&&m.text==='[Witnessed] '+String(p.publicEvent).trim()&&m.evidence===p.continuityEvidence?.publicEvidence&&m.witnessed===true;
      need(m.turn===u.turnNumber&&m.subjective===true&&(direct||publicWitness),'Unverified committed memory: '+npc.id);
    }
  }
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
  if(u.mode==='opening'){need(!old&&u.turnNumber===1&&u.snapshot===null,'Opening must create campaign');need(r.state.beliefLedger===undefined&&u.events?.beliefChanges===undefined&&r.state.informationLedger===undefined&&u.events?.informationChanges===undefined,'Opening cannot seed a belief or information ledger');need(r.state.economy===undefined,'Opening cannot seed tracked cash ledger');if(u.statePatch!==null){validatePatch(u.statePatch,1,true);need(!Object.prototype.hasOwnProperty.call(u.statePatch,'economy')&&!Object.prototype.hasOwnProperty.call(u.statePatch,'worldIntegrity'),'Opening cannot set owner-managed world integrity state');}}
  else{
    need(old&&old.state.turnCount+1===u.turnNumber,'Stale campaign; reload');
    need(old.world===r.world,'World cannot change');
    need(obj(u.snapshot)&&stable(restoreCampaignSnapshot(u.snapshot,old.state))===stable(old.state),'Campaign snapshot changed; reload');
    if(Array.isArray(old.state.chronicle)){need(Array.isArray(r.state.chronicle)&&r.state.chronicle.length>=old.state.chronicle.length&&stable(r.state.chronicle.slice(0,old.state.chronicle.length))===stable(old.state.chronicle),'Chronicle history is append-only');}
    validatePatch(u.statePatch,old.state.time.day||1);
    const touched=u.snapshot.touchedNpcs;need(obj(touched),'Missing NPC snapshot');
    need(Object.keys(touched).length===ids.size&&Object.keys(touched).every(id=>ids.has(id)),'NPC snapshot mismatch');
    for(const id of ids)need(stable(cleanNpc(value(t.App_Characters,r.id+'::'+id)))===stable(cleanNpc(touched[id])),'NPC snapshot changed; reload');
    verifyWorldIntegrityCommit(old,r,u);
    verifyContinuityCommit(t,old,r,n,u);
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
  const clear=(table,k)=>{const row=t[table].get(k);if(row)writes.push({table,key:k,index:row.index,data:emptyCells()});};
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
  const clear=(table,k)=>{const entry=t[table].get(k);if(entry)writes.push({table,key:k,index:entry.index,data:emptyCells()});};
  if(b.action==='editCampaign'){
    const r=b.row;need(obj(r)&&key(r.id)&&obj(r.state)&&obj(b.expectedState),'Invalid campaign edit');
    const old=value(t.App_Campaigns,r.id);need(old&&stable(old.state)===stable(b.expectedState),'Campaign changed; reload');
    need(r.world===old.world&&r.state.world===old.state.world&&r.state.turnCount===old.state.turnCount&&r.state.pc?.name===old.state.pc?.name,'Cannot change campaign identity or turn number');
    need(stable(r.state.chronicle)===stable(old.state.chronicle),'Manual edits cannot rewrite chronicle history');
    continuityConfig(r.state.continuity);
    if(old.state.powerGrowth){need(stable(r.state.powerGrowth)===stable(old.state.powerGrowth),'Cannot reset active power growth');}
    else if(r.state.powerGrowth){need(r.state.preset==='dragon-ball'||r.state.world==='Dragon Ball','Power growth is only supported for Dragon Ball');need(stable(r.state.powerGrowth)===stable(growthSeed(r.state.powerGrowth,old.state.turnCount)),'Invalid growth activation');}
    if(r.state.powerGrowth?.enabled)need(r.state.continuity?.enabled===true,'Power growth requires strict continuity');
    for(const k of ['continuityClock','activityLedger','beliefLedger','informationLedger','economy'])need(stable(r.state[k])===stable(old.state[k]),'Manual settings cannot rewrite '+k);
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
    need(!old.events?.narrativeVerification&&!camp.state.continuity?.independentVerification,'Verified chapters require undo and replay, not prose-only editing');
    if(old.snapshot){const prior=restoreCampaignSnapshot(old.snapshot,camp.state);validateWorldIntegrity(prior,old.statePatch,b.prose);need(t.App_Characters,'Continuity review requires character records');validateContinuity(prior,continuityPriorNpcs(t,camp.id,old.snapshot),old.statePatch,b.prose);}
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

module.exports={TABLES,need,obj,key,stable,cleanNpc,verifyDurableMemories,lightweightConflicts,planCommit,planUndo,planMutation,planRestore,restoreCampaignSnapshot,compactCampaignSnapshot,validateWorldIntegrity,initialEconomy,verifyWorldIntegrityCommit};
