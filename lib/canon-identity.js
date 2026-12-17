/* DEV43: source-backed identity bindings and evidence-gated independent actor ledger.
   Encounter IDs and history remain immutable; unencountered actors are not NPC rows. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.ChronicleCanon=api;})(globalThis,function(){
'use strict';
const version=1, copy=x=>JSON.parse(JSON.stringify(x)), arr=x=>Array.isArray(x)?x:[], slug=x=>String(x||'').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
const extra={'nico-robin':['Robin','Miss All Sunday'],'miss-valentine':['Mikita','Miss Valentine'],'nefertari-cobra':['King Cobra','Cobra'],'nefertari-vivi':['Vivi','Miss Wednesday'],igaram:['Mr. 8','Mr 8'],crocodile:['Sir Crocodile','Mr. 0','Mr 0'],'daz-bonez':['Mr. 1','Mr 1'],'miss-doublefinger':['Zala','Miss Doublefinger'],'mr-5':['Gem','Mr. 5','Mr 5'],bentham:['Bon Clay','Mr. 2','Mr 2'],'mr-3':['Galdino','Mr. 3','Mr 3'],'miss-goldenweek':['Marianne','Miss Goldenweek'],'mr-4':['Babe','Mr. 4','Mr 4'],'miss-merry-christmas':['Drophy','Miss Merry Christmas']};
const unique=a=>[...new Set(a.filter(Boolean))];
function definitions(state){
 if(state?.preset!=='one-piece')return [];
 const result=new Map();
 for(const card of arr(state.lorebook)){
  if(!card?.alwaysActive||typeof card.content!=='string'||!String(card.id).startsWith('devsquad-'))continue;
  const rows=card.content.split('\n'),full=rows[0].match(/^Universal reference: (.+?) \(([a-z0-9-]+)\); aliases: (.+?)\.$/);
  const add=(id,name,aliases,profile,tier)=>{if(!id||result.has(id))return;result.set(id,{id,name,aliases:unique([name,...aliases,...(extra[id]||[])]),profile,sourceId:card.id,tier});};
  if(full){const [,name,id,raw]=full;add(id,name,raw==='none recorded'?[]:raw.split(/,\s*/),card.content,'profile');}
  else for(const line of rows){
   if(!/;\s*identity_seed\.$/.test(line))continue;
   const m=line.match(/^(.+?) \(([a-z0-9-]+)\):?\s*(?:; aliases ([^:]+):|:)(.*?)(?:;\s*identity_seed\.)?$/);
   if(m)add(m[2],m[1],m[3]?m[3].split(/,\s*/):[],line,'identity_seed');
  }
 }
 return [...result.values()].sort((a,b)=>a.id.localeCompare(b.id));
}
function registry(state,roster){
 const defs=definitions(state),aliases=new Map(),bindings=new Map(),byNpc=new Map(),byId=new Map(defs.map(d=>[d.id,d]));
 function addAlias(a,id){const k=slug(a);if(!k)return;const old=aliases.get(k);aliases.set(k,old&&old!==id?null:aliases.has(k)&&old===null?null:id);}
 for(const d of defs)for(const a of [d.id,...d.aliases])addAlias(a,d.id);
 const resolve=a=>aliases.get(slug(a))||null;
 for(const n of arr(roster)){
  if(!n?.id)continue;
  const hits=unique([n.id,n.name,...arr(n.aliases)].map(resolve));
  if(hits.length>1)throw Error('Canon identity conflict: '+n.id+' matches '+hits.join(', '));
  if(!hits.length)continue;
  const id=hits[0],old=bindings.get(id);
  if(old&&old!==n.id)throw Error('Canon duplicate: '+id+' is bound to both '+old+' and '+n.id);
  bindings.set(id,n.id);byNpc.set(n.id,id);
 }
 return {defs,byId,resolve,bindings,byNpc};
}
function normalize(state,roster,patch){
 if(!patch||typeof patch!=='object'||Array.isArray(patch))return patch;
 const r=registry(state,roster);if(!r.defs.length)return patch;
 const out=copy(patch),rows=new Map(arr(roster).map(n=>[n.id,n])),refs=new Map(),seen=new Set();
 for(const n of arr(out.npcs)){
  if(!n||typeof n!=='object')continue;
  const original=String(n.id||'').trim(),old=rows.get(original),fromName=r.resolve(n.name),fromId=r.byNpc.get(original)||r.resolve(original);
  if(fromName&&fromId&&fromName!==fromId)throw Error('Canon identity: '+original+' cannot be '+n.name);
  const id=fromName||fromId;if(!id)continue;
  const existing=r.bindings.get(id),target=existing||((old&&n.renameFrom===old.name)?original:id);
  if(old&&target!==original)throw Error('Canon identity: existing NPC '+original+' cannot be merged into '+target);
  if(rows.has(target)&&r.byNpc.get(target)!==id&&!(target===original&&n.renameFrom===old?.name))throw Error('Canon identity: occupied ID '+target);
  if(seen.has(id))throw Error('Canon identity: duplicate updates for '+id);seen.add(id);
  if(original&&original!==target)refs.set(original,target);n.id=target;
  const previous=rows.get(target);
  if(previous&&(!n.renameFrom||n.renameFrom!==previous.name)){
   if(!n.name||fromName===id||slug(n.name)===slug(previous.name)||arr(previous.aliases).some(a=>slug(a)===slug(n.name)))n.name=previous.name;
   else throw Error('Canon identity: '+target+' belongs to '+previous.name+', not '+n.name);
  }else if(previous&&n.renameFrom===previous.name&&!fromName&&slug(n.name)!==slug(previous.name))throw Error('Canon identity: unverified rename for '+target);
 }
 function ref(v){
  if(typeof v!=='string'||v==='pc')return v;if(refs.has(v))return refs.get(v);
  if(rows.has(v)||arr(out.npcs).some(n=>n?.id===v))return v;
  const id=r.resolve(v),target=id&&(r.bindings.get(id)||arr(out.npcs).find(n=>n&&r.resolve(n.name)===id)?.id);
  return target||v;
 }
 for(const k of ['present','witnesses'])if(Array.isArray(out[k]))out[k]=out[k].map(ref);
 for(const k of ['knowledge','npcTies','npcRoutines','trainingSessions','techniquePractice','injuries','injuryRecovery','beliefEvents','informationEvents'])for(const x of arr(out[k]))if(x&&typeof x==='object')for(const f of ['npcId','actorId','sourceId','fromId','toId','targetId'])if(typeof x[f]==='string')x[f]=ref(x[f]);
 return out;
}
function init(state,roster){
 const r=registry(state,roster),day=Number(state?.time?.day)||1,prior=state?.canonActors?.actors||{},actors={};
 for(const [id,a] of Object.entries(prior))if(a&&typeof a==='object')actors[id]={...copy(a),active:false};
 for(const d of r.defs){
  const old=actors[d.id],npcId=r.bindings.get(d.id)||null,npc=arr(roster).find(n=>n.id===npcId),seen=npcId&&arr(state.present).includes(npcId);
  actors[d.id]={...(old||{}),id:d.id,active:true,sourceId:d.sourceId,npcId,registration:npcId?'registered':'reference-only',status:npc?.status||old?.status||'unverified',lastObserved:old?.lastObserved||null,lastDevelopment:old?.lastDevelopment||null,nextReviewDay:old?.nextReviewDay??day};
  if(seen&&!old?.lastObserved)actors[d.id].lastObserved={day,location:state.time?.location||null,turn:state.turnCount||0};
 }
 return {version,actors};
}
function advance(prior,roster,next,patch,prose,turn){
 const r=registry(prior,roster);if(!r.defs.length)return null;
 const ledger=init(prior,roster),day=Number(next.time?.day)||1,previousDay=Number(prior.time?.day)||1;
 const accepted=[],rejected=[],seen=new Set(),present=new Set(arr(next.present));
 for(const a of Object.values(ledger.actors)){
  if(!a.active)continue;
  if(a.npcId&&present.has(a.npcId)){a.lastObserved={day,location:next.time?.location||null,turn};a.nextReviewDay=day+2;}
 }
 const updates=Array.isArray(patch?.canonActorUpdates)?patch.canonActorUpdates:[];
 for(const u of updates.slice(0,64)){
  const id=u?.id,a=Object.hasOwn(ledger.actors,id)?ledger.actors[id]:null,d=r.byId.get(id);
  const reject=reason=>rejected.push({id:typeof id==='string'?id.slice(0,100):null,reason});
  if(!d||!a?.active){reject('unknown or inactive canonical actor');continue;}
  if(seen.has(id)){reject('duplicate actor update');continue;}
  if(!['private-cutaway','witnessed','reported'].includes(u.source)){reject('unsupported source');continue;}
  if(u.source==='private-cutaway'&&day<=previousDay){reject('offscreen development requires elapsed campaign days');continue;}
  if(u.source==='witnessed'&&!(a.npcId&&present.has(a.npcId))){reject('actor not in committed scene');continue;}
  const evidence=typeof u.evidence==='string'?u.evidence.trim():'';
  if(evidence.length<12||evidence.length>600||typeof prose!=='string'||!prose.includes(evidence)){reject('missing exact prose evidence');continue;}
  if(!d.aliases.some(n=>slug(n)&&('-'+slug(evidence)+'-').includes('-'+slug(n)+'-'))){reject('evidence does not identify actor');continue;}
  const event={id,day,turn,source:u.source,evidence};
  a.lastDevelopment=event;a.nextReviewDay=day+2;accepted.push(event);seen.add(id);
 }
 return {ledger,receipt:{version,accepted,rejected,due:Object.values(ledger.actors).filter(a=>a.active&&a.status!=='dead'&&a.nextReviewDay<=day).map(a=>a.id).sort()}};
}
function context(state,roster){
 const r=registry(state,roster);if(!r.defs.length)return '';
 const l=init(state,roster),day=state.time?.day||1;
 const rows=r.defs.map(d=>{const a=l.actors[d.id];return {canonicalId:d.id,name:d.name,aliases:d.aliases,storageId:a.npcId,registration:a.registration,status:a.status,reference:d.sourceId,ageBaseline:state.canonAgeBaselines?.[d.id]||null,lastObserved:a.lastObserved,lastDevelopment:a.lastDevelopment,nextReviewDay:a.nextReviewDay,due:a.status!=='dead'&&a.nextReviewDay<=day};});
 return ['=== DEV43 CANONICAL ACTOR REGISTRY — NARRATOR ONLY ===',
 'Authoritative identity bindings are separate from wardrobe, titles, player knowledge and encounter IDs. Never infer identity from color, clothing or silhouette. Robin = Nico Robin = Miss All Sunday, a dark-haired archaeologist; Mikita = Miss Valentine, a distinct blonde officer-agent with signature yellow clothing and parasol. Robin’s established yellow outfit in this campaign is NOT a second identity. Clothes can change; do not erase witnessed attire or impose a costume. Never conflate aliases, roles, powers, relationships or portraits.',
 'For registered actors use their exact storageId, preserving all history; for first legitimate appearance of a reference-only actor use canonicalId as NPC id and the actually disclosed name. Reference-only entries are not encounters, present actors or player knowledge. Unknown status/location is not a license to teleport or force canon. Respect campaign divergences and real travel.',
 'Use the linked active compendium profiles below before writing. On each elapsed day evaluate overdue independent actors by their own goals, constraints, organizations, assignments and information. Advance eligible offscreen developments through a short explicitly separate named private cutaway or genuinely received report, not endless generic reviews. Do not force every actor to act, reveal secrets, or interrupt the current scene. When evidence is absent leave the review due; do not invent an outcome. Prioritize independent actors relevant to the current arc over new consequential substitutes. No retroactive fixed canon outcomes.',
 'Optional canonActorUpdates: [{id:canonicalId,source:"private-cutaway"|"witnessed"|"reported",evidence:"exact contiguous 12-600 character excerpt naming the actor and documenting a meaningful actual development"}]. Private cutaways require elapsed campaign days. Witnessed updates require presence. Reported facts must be actually received. No manufactured progress, unsupported locations or knowledge grants. This ledger is narrator-only.',
 JSON.stringify(rows)].join('\n');
}
function ageBaseline(state,npc){
 if(state?.preset!=='one-piece'||!npc?.id)return undefined;
 const map=state.canonAgeBaselines||{},r=registry(state,[npc]),id=r.byNpc.get(npc.id)||npc.id;
 const a=Object.hasOwn(map,id)?map[id]:undefined;
 if(!a||!Number.isSafeInteger(a.years)||a.years<0||a.years>10000||!Number.isSafeInteger(a.day)||a.day<1||a.day>(state.time?.day||1)||typeof a.evidence!=='string'||!['established','alternate'].includes(a.source))return undefined;
 return copy(a);
}
return {version,definitions,registry,normalize,init,advance,context,ageBaseline};
});