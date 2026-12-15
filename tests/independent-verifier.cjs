const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
async function run(html){
 const a=html.indexOf("    const RPGEngine = (() => {"),b=html.indexOf("\n    })();",a),E=Function(html.slice(a,b+"\n    })();".length)+"\nreturn RPGEngine;")();
 const state={turnCount:3,time:{day:1,timeOfDay:"Morning",location:"Harbor"},present:["vegeta"],continuity:{enabled:true,epistemicAudit:true,independentVerification:true,facts:[{id:"planet-destruction",text:"Frieza destroyed Planet Vegeta.",audience:["vegeta"],mentions:["Frieza destroyed Planet Vegeta."],forbidden:[]}]}},npcs=[{id:"vegeta",name:"Vegeta"}];
 const prose='Vegeta says, "Good morning."',patch={time:{...state.time},present:["vegeta"],continuityEvidence:{speech:[{speakerId:"vegeta",quote:"Good morning.",quoteIndex:0,claims:[]}],thoughts:[]}};
 const ok={version:1,paragraphs:[{index:0,excerpt:prose,status:"reviewed"}],findings:[],speech:patch.continuityEvidence.speech,thoughts:[],acquisitions:[]};
 const bad={...ok,findings:[{excerpt:"Good morning.",reason:"Synthetic failure"}]};
 const base={state,npcs,raw:"draft",mode:"do",input:"Wait.",prepare:()=>({parsed:{prose,state:patch}})};
 let reviews=0,repairs=0;
 const r=await E.runVerifiedDraft({...base,review:async()=>({raw:JSON.stringify(++reviews===1?bad:ok),reviewer:"mock"}),repair:async()=>{repairs++;return "repaired";}});
 assert.equal(r.receipt.attempts,2);assert.equal(r.raw,"repaired");assert.equal(reviews,2);assert.equal(repairs,1);
 reviews=0;repairs=0;await assert.rejects(E.runVerifiedDraft({...base,review:async()=>{reviews++;return {raw:JSON.stringify(bad),reviewer:"mock"}},repair:async()=>{repairs++;return "repaired"}}),/Synthetic failure/);assert.equal(reviews,2);assert.equal(repairs,1);
 reviews=0;repairs=0;await assert.rejects(E.runVerifiedDraft({...base,allowRepair:false,review:async()=>{reviews++;return {raw:"not JSON",reviewer:"mock"}},repair:async()=>{repairs++;return "repaired"}}),/malformed JSON/);assert.equal(reviews,1);assert.equal(repairs,0);
 await assert.rejects(E.runVerifiedDraft({...base,review:async()=>{throw Error("provider unavailable")},repair:async()=>{throw Error("unexpected repair")}}),/provider unavailable/);
 console.log("4 independent verifier orchestration tests passed");
}
if(require.main===module)run(fs.readFileSync(path.join(__dirname,'../index.html'),'utf8')).catch(e=>{console.error(e);process.exitCode=1});
module.exports=run;
