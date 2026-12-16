const fs=require('node:fs'),path=require('node:path');

function testCharacterVoice(html){
 const script=html.split("<script>")[1].split("</script>")[0];new Function(script);
 const source=script.slice(script.indexOf("const RPGEngine = (() => {"),script.indexOf("/* =========================================================================\n       LIVE GOOGLE DRIVE"));
 const E=new Function(source+"\nreturn RPGEngine;")();
 const tests=[];const check=(name,ok)=>{if(!ok)throw Error("FAIL "+name);tests.push(name)};
 const form={preset:"one-piece",world:"One Piece",name:"QA Captain",age:"18",look:"Traveler",powers:"Martial arts",background:"Original protagonist",goals:"Explore",startingPoint:"Arlong Park",proseStyle:"anime",narratorLength:"dynamic"};
 const {state}=E.buildOpeningState(form,null);state.time={day:12,timeOfDay:"Night",location:"Arlong Park — map room"};
 const cast=["Nami","Arlong","Hatchan","Kuroobi","Chew"].map(name=>({id:name.toLowerCase(),name,status:"alive",health:100,memories:[],inParty:false,relation:"Neutral"}));
 state.present=["nami","hatchan"];state.pc.money=14115425;
 const oldProse='Nami said, "I will not have a wage that exists only when you weigh anchor."';
 const oldMove='I ask, "What is your price?"';
 const recent=[{turnNumber:63,mode:"say",playerInput:oldMove,prose:oldProse,statePatch:{chronicle:"Negotiation",present:["nami","hatchan"],time:state.time}}];
 const current='I say, "Your maps are your intellectual property."';
 const messages=E.buildTurnMessages(state,cast,recent,"do",current,"");
 const sys=messages[0].content,last=messages.at(-1).content;
 check("DEV31 system and final voice guidance",sys.includes("CHARACTER VOICE & NARRATIVE AUTHENTICITY (DEV31)")&&last.includes("FINAL SILENT CHECK"));
 check("old prose is not an assistant-role example",!messages.some(m=>m.role==="assistant"));
 check("verbatim historical prose and prior move retained",last.includes(JSON.stringify(oldProse))&&last.includes(JSON.stringify(oldMove)));
 check("final voice instructions follow historical evidence",last.indexOf("FINAL SILENT CHECK")>last.indexOf("RECENT CHAPTERS — VERBATIM CONTINUITY EVIDENCE"));
 check("current player wording and state retained",last.includes(current)&&last.includes("14115425"));
 check("protagonist agency and separate speech register",last.includes("do not transfer it to the narrator or NPCs")&&last.includes("Do not add, paraphrase or rewrite"));
 for(const name of ["Nami","Arlong","Hatchan","Kuroobi","Chew"])check(name+" has an individual voice profile",last.includes("- "+name+":"));
 check("Nami voice anchored to quick practical bargaining",last.includes("Quick, practical, sharp-tongued")&&last.includes("or make her a stiff accountant"));
 check("Hatchan voice distinguishes simple phrasing",last.includes("Simple phrasing")&&last.includes("Nyuu"));
 check("profiles do not assert presence or change allegiance",last.includes("Never introduce someone because a voice profile exists")&&last.includes("Preserve current state, fog-of-war, independent agency"));
 check("seriousness and restraint preserved",last.includes("Serious scenes can be quiet")&&last.includes("do not force jokes"));
 check("no unrelated scene profile",!last.includes("- Sanji:"));
 check("known offscene characters can be selected for speech guidance when named",E.characterVoicePrompt(state,[],"Loguetown, Captain Smoker").includes("- Smoker:"));
 check("opening scene gets matching character guidance",E.buildOpeningMessages(form,"").at(-1).content.includes("- Nami:"));
 const naruto={...form,preset:"naruto",world:"Naruto"};
 check("unrelated universes do not receive One Piece voices",!E.characterVoicePrompt(naruto,cast,"Arlong Park").includes("- Nami:"));
 check("classic novel preference retained",E.characterVoicePrompt({...state,proseStyle:"book"},[],"").includes("selected classic-novel prose style"));
 check("state output protocol still present",last.endsWith("JSON state-delta object.]"));
 check("Gemini fallback no longer requests bad-style imitation",!script.includes("previous chapters verbatim in style"));
 check("automatic recovery retained",script.includes("await resumeSavedChapter()")&&script.includes("repairAttempted:true"));
 return tests;
}

const results=testCharacterVoice(fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'));console.log(results.length+' character voice tests passed: '+results.join('; '));
