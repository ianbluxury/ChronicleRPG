'use strict';
// DEV39: shared deterministic training foundation. No I/O or wall-clock dependence.
const createChronicleTraining = function trainingRuntime(){
  "use strict";
  const clone=x=>JSON.parse(JSON.stringify(x)), own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k), integer=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b;
  const disciplines={
    conditioning:{skill:"Physical Conditioning",ratings:["power","defense"],attrs:["Strength","Endurance"]},
    speed:{skill:"Combat Instinct",ratings:["speed","perception"],attrs:["Agility"]},
    martial:{skill:"Hand-to-Hand Combat",ratings:["technique","power"],attrs:["Strength"]},
    armament:{skill:"Haki Control",ratings:["defense","power"],track:"armament"},
    observation:{skill:"Combat Instinct",ratings:["perception","speed"],track:"observation"},
    conqueror:{skill:"Haki Control",ratings:[],track:"conqueror"},
    sparring:{skill:"Hand-to-Hand Combat",ratings:["technique","perception"]},
    seamanship:{skill:"Seamanship (Basic)",ratings:[]},
    swordsmanship:{skill:"Swordsmanship",ratings:["technique","speed"]},
    fishman:{skill:"Fish-Man Karate",ratings:["power","technique"]},
    devilfruit:{skill:"Devil Fruit Control",ratings:["technique"]},
    logistics:{skill:"Logistics",ratings:[]}
  };
  const capabilities={armament:["foundational-hardening","localized-hardening","full-body-hardening","efficiency","emission","internal-destruction"],observation:["presence","intent","multi-target","coverage","future-sight"],conqueror:["dormant","awakening","conscious-activation","selective-targeting","coating"]};
  const normalize=x=>String(x||"").trim().toLowerCase();
  const growSkill=(list,name,gain)=>{let x=list.find(s=>normalize(s.name)===normalize(name));if(!x){x={name,level:1,xp:0};list.push(x)}x.xp+=gain;while(x.xp>=40+8*x.level){x.xp-=40+8*x.level;x.level++}};
  const validId=x=>typeof x==="string"&&/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,119}$/.test(x)&&!["constructor","prototype"].includes(x.toLowerCase());
  const evidence=(e,prose)=>typeof e==="string"&&e.trim().length>=8&&e.length<=500&&normalize(prose).includes(normalize(e));
  function resolve(prior,actors,patch,prose,endDay,turn){
    const raw=patch.trainingSessions;
    if(prior.preset!=="one-piece"||prior.continuity?.enabled===true||!Array.isArray(raw)||!raw.length)return null;
    if(!integer(endDay,prior.time.day,prior.time.day+180))return null;
    const ledger=clone(prior.trainingProgress||{version:1,actors:{},sessions:[]});
    // Full evidence receipts live in each committed turn; keep the cumulative
    // deduplication index compact so long arcs do not exhaust request limits.
    ledger.sessions=ledger.sessions.map(({id,actorId,day,minutes,discipline,turn})=>({id,actorId,day,minutes,discipline,turn}));
    const map=new Map(actors.map(a=>[a.id,a])), output={}, accepted=[],rejected=[],seen=new Set(ledger.sessions.map(x=>x.id)), daily=new Map();
    for(const s of ledger.sessions){const k=s.actorId+"|"+s.day;daily.set(k,(daily.get(k)||0)+s.minutes)}
    const pc=clone(prior.pc),npcOut=Object.create(null);
    // A completed consecutive block can be expressed once rather than generating
    // hundreds of model records. Expand into dated receipts before resolution.
    const rows=[];
    for(const [i,s] of raw.slice(0,16384).entries()){
      if(rows.length>=16384){rejected.push({index:i,reason:'expanded-batch-limit'});break}
      if(s?.days===undefined){rows.push({s,i});continue}
      if(!validId(s.id)||s.id.length>112||!integer(s.days,1,30)||!integer(s.day,prior.time.day,endDay)||s.day+s.days-1>endDay){
        rejected.push({index:i,id:validId(s?.id)?s.id:null,reason:"invalid-completed-block"});continue;
      }
      for(let k=0;k<s.days;k++)rows.push({i,s:{...s,id:s.id+"-d"+(s.day+k),day:s.day+k,...(k===s.days-1?{}:{milestone:false,capability:undefined})}});
      if(rows.length>16384){rejected.push({index:i,reason:"expanded-batch-limit"});rows.length=16384;break}
    }
    rows.sort((a,b)=>(a.s?.day||0)-(b.s?.day||0)||a.i-b.i);
    for(const {s,i} of rows){
      const reject=reason=>rejected.push({index:i,id:validId(s?.id)?s.id:null,reason});
      if(!s||!validId(s.id)||!validId(s.actorId)||!integer(s.day,prior.time.day,endDay)||!integer(s.minutes,1,600)||!own(disciplines,s.discipline)||!own({light:1,moderate:1,intensive:1},s.intensity)||!integer(s.productivity,1,100)||!integer(s.recovery,1,100)||s.completed!==true||!evidence(s.evidence,prose)){reject("invalid-or-unsubstantiated-session");continue}
      if(seen.has(s.id)){reject("duplicate-id");continue}
      const npc=s.actorId==="pc"?null:map.get(s.actorId);
      if(s.actorId!=="pc"&&(!npc||npc.status==="dead"||npc.status==="captured")){reject("ineligible-actor");continue}
      const k=s.actorId+"|"+s.day,used=daily.get(k)||0;
      if(used+s.minutes>600){reject("daily-duration-limit");continue}
      const d=disciplines[s.discipline],a=own(ledger.actors,s.actorId)?ledger.actors[s.actorId]:(ledger.actors[s.actorId]={minutes:0,disciplines:{},capabilities:{},generalXp:0});
      const tr=a.disciplines[s.discipline]||(a.disciplines[s.discipline]={minutes:0,xp:0});
      const aptitude=integer(prior.trainingSettings?.aptitudes?.[s.actorId],50,300)?prior.trainingSettings.aptitudes[s.actorId]:100;
      const intensity={light:50,moderate:75,intensive:100}[s.intensity];
      const gain=Math.max(0,Math.floor(s.minutes*intensity*s.productivity*s.recovery*aptitude/(100000000*(1+tr.minutes/18000))));
      const before=tr.xp, beforeCapabilities=clone(a.capabilities);tr.minutes+=s.minutes;tr.xp+=gain;a.minutes+=s.minutes;a.generalXp+=gain;
      const target=npc?(npcOut[npc.id]||(npcOut[npc.id]=clone(npc.intelligence||{}))):pc;
      const skills=npc?(target.training||(target.training=[])):(target.skills||(target.skills=[]));growSkill(skills,d.skill,gain);
      if(target.combatProfile){for(const rating of d.ratings){const configured=prior.trainingSettings?.ratingXpStep?.[s.actorId]?.[rating],divisor=integer(configured,20,240)?configured:60;const step=Math.floor(tr.xp/divisor)-Math.floor(before/divisor);if(integer(target.combatProfile[rating],1,1000))target.combatProfile[rating]=Math.min(1000,target.combatProfile[rating]+step)}}
      if(!npc){
        pc.xp=(pc.xp||0)+gain;
        while(pc.xp>=100+30*pc.level){pc.xp-=100+30*pc.level;pc.level++;pc.maxHp+=40;pc.maxStamina+=35;pc.maxEnergy+=20;pc.abilityPoints=(pc.abilityPoints||0)+5;pc.attributePoints=(pc.attributePoints||0)+1}
        const attrStep=Math.floor(tr.xp/180)-Math.floor(before/180);
        for(const attr of d.attrs||[])if(integer(pc.attributes?.[attr],0,1000000))pc.attributes[attr]+=attrStep;
        if(d.track){const tracks=pc.universeProgress||(pc.universeProgress=[]);let t=tracks.find(x=>x.id===d.track);if(!t){t={id:d.track,name:{armament:"Armament Haki",observation:"Observation Haki",conqueror:"Conqueror's Haki"}[d.track],stage:0,xp:0};tracks.push(t)}const already=t.lastDay===s.day?t.dailyXp||0:0,credit=Math.min(gain,Math.max(0,100-already));t.lastDay=s.day;t.dailyXp=already+credit;t.xp=Math.min(1000,t.xp+credit);t.lastEvidence=s.evidence;
          if(d.track!=="conqueror"&&s.milestone===true&&evidence(s.milestoneEvidence,prose)&&t.stage<4&&t.xp>=100*(t.stage+1)){t.xp-=100*(t.stage+1);t.stage++;t.lastMilestoneTurn=turn}
        }
      }
      if(d.track&&typeof s.capability==="string"&&s.milestone===true&&evidence(s.milestoneEvidence,prose)){
        const chain=capabilities[d.track],list=a.capabilities[d.track]||(a.capabilities[d.track]=[]);
        const index=chain.indexOf(s.capability);
        // Explicit owner seed may establish prior capabilities; no inferred advanced abilities.
        const seed=prior.trainingSettings?.capabilities?.[s.actorId]?.[d.track];
        const seeded=Array.isArray(seed)?seed.filter(x=>chain.includes(x)):[];
        const known=new Set([...seeded,...list]);
        const prerequisite=chain.slice(0,index).filter(x=>x!=="dormant").every(x=>known.has(x));
        // Dormancy is potential, not a learned technique. Awakening still
        // requires a demonstrated breakthrough; coating needs its own advanced evidence.
        const permitted=s.capability!=="coating"||s.advancedBreakthrough===true;
        if(index>=0&&!known.has(s.capability)&&prerequisite&&tr.xp>=100*(index+1)&&permitted){
          if(d.track==="conqueror"&&!known.has("dormant")&&s.capability!=="dormant")list.push("dormant");
          list.push(s.capability);
        }
      }
      seen.add(s.id);daily.set(k,used+s.minutes);
      const receipt={id:s.id,actorId:s.actorId,day:s.day,discipline:s.discipline,minutes:s.minutes,intensity:s.intensity,productivity:s.productivity,recovery:s.recovery,aptitude,xp:gain,evidence:s.evidence,turn,...(JSON.stringify(beforeCapabilities)!==JSON.stringify(a.capabilities)?{capabilitiesBefore:beforeCapabilities,capabilitiesAfter:clone(a.capabilities),milestoneEvidence:s.milestoneEvidence}:{})};
      ledger.sessions.push({id:s.id,actorId:s.actorId,day:s.day,minutes:s.minutes,discipline:s.discipline,turn});accepted.push(receipt);
    }
    if(raw.length>16384)rejected.push({reason:"batch-limit",count:raw.length-16384});
    if(!accepted.length)return {ledger:prior.trainingProgress,pc:null,npcs:{},receipt:{accepted,rejected}};
    if(accepted.some(s=>s.actorId==="pc")){
      for(const k of ["xp","level","maxHp","maxStamina","maxEnergy","abilityPoints","attributePoints","attributes","skills","combatProfile","universeProgress"])if(own(pc,k))output[k]=pc[k];
    }
    return {ledger,pc:Object.keys(output).length?output:null,npcs:npcOut,receipt:{accepted,rejected}};
  }
  // Age anchors preserve known facts without fabricating a birthday.
  function validAgeAnchor(a,day){
    return !!a&&integer(a.years,0,10000)&&integer(a.day,1,day)&&["established","alternate"].includes(a.source)&&
      (a.birthDay===undefined||integer(a.birthDay,1,365))&&typeof a.evidence==="string"&&a.evidence.trim().length>=3&&a.evidence.length<=500;
  }
  function nextAgeAnchor(previous,incoming,day,prose,playerInput=""){
    if(!validAgeAnchor(incoming,day))return previous;
    const text=incoming.source==="alternate"?playerInput:prose;
    if(!normalize(text).includes(normalize(incoming.evidence)))return previous;
    if(previous&&incoming.source!=="alternate")return previous;
    return clone(incoming);
  }
  function npcAge(npc,day){
    const a=npc?.ageAnchor;
    if(!validAgeAnchor(a,day))return null;
    const elapsed=day-a.day;
    const years=a.birthDay===undefined?Math.floor(elapsed/365):Math.floor((day-a.birthDay)/365)-Math.floor((a.day-a.birthDay)/365);
    return a.years+years;
  }
  function protagonistAge(state,day){
    const start=state?.creation?.startingAge, origin=state?.creation?.startDay||1;
    return integer(start,0,10000)&&integer(day,origin,100000)?start+Math.floor((day-origin)/365):null;
  }
  function romanticInterest(npc,update,day,turn,prose,pcAge){
    const prior=npc?.intelligence?.romanticInterest;
    if(prior&&integer(prior.turn,1,turn)&&typeof prior.evidence==='string'&&prior.evidence.length>=8)return clone(prior);
    const e=typeof update?.romanceEvidence==='string'?update.romanceEvidence.trim():'';
    if(!(npcAge(npc,day)>=18&&pcAge>=18)||e.length<8||e.length>600||typeof prose!=='string'||!prose.includes(e))return undefined;
    return {turn,day,evidence:e,source:'chapter'};
  }
  return {resolve,disciplines,capabilities,validAgeAnchor,nextAgeAnchor,npcAge,protagonistAge,romanticInterest};
};
const ChronicleTraining=createChronicleTraining();
if(typeof module==='object'&&module.exports)module.exports=ChronicleTraining;
else globalThis.ChronicleTraining=ChronicleTraining;
