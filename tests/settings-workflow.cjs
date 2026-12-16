const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
async function run(html){
 const helper=html.slice(html.indexOf('    function sameStorageConnection('),html.indexOf('    function getDb()'));
 const block=html.slice(html.indexOf("      if (e.target.id === 'saveSettingsBtn') {"),html.indexOf("      if (e.target.id === 'testBackendBtn') {"));
 const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
 const exec=AsyncFunction('scenario',helper+'\n'+
 'const managedHosting=()=>false; const {App,fields,log,fail}=scenario; const $=id=>fields[id]||null; const e={target:{id:"saveSettingsBtn"}}; const RPGEngine={memoryContinuityConfig:()=>({enabled:true,epistemicAudit:true,independentVerification:true,facts:[]}),deepClone:x=>JSON.parse(JSON.stringify(x)),normalizeProseStyle:x=>x}; const createGoogleDriveClient=()=>({testConnection:async()=>({protocol:2,atomicCommit:true,continuityGuard:true,epistemicAudit:true,independentVerification:true})}); const saveSettings=()=>{log.push("persist");return true}; const showToast=(m)=>log.push(m); const closeModal=()=>log.push("close"); const initApp=async stay=>log.push("reload:"+stay); const getDb=()=>{throw Error("Must not discard loaded adapter")};\n'+block);
 function fixture(change=false,fail=false){
  const settings={storageMode:'gdrive',appsScriptUrl:'https://mock.invalid/exec',appsScriptSecret:'test',aiProvider:'custom',fontSize:'sm'};
  const campaign={id:'test',state:{turnCount:15,world:'One Piece'}};
  const log=[],db={upsertCampaign:async row=>{if(fail)throw Error('Campaign changed; reload');log.push('edit:'+row.state.turnCount);}};
  const fields=Object.fromEntries(Object.entries({setStorageMode:'gdrive',setAppsScriptUrl:change?'https://other.invalid/exec':settings.appsScriptUrl,setAppsScriptSecret:'test',setAiProvider:'custom',setGeminiKey:'',setGeminiModel:'',setOrKey:'',setOrModel:'',setOpenaiKey:'',setOpenaiModel:'',setCustomEndpoint:'',setCustomKey:'',setCustomModel:'',setSupaUrl:'',setSupaKey:'',setGlobalRules:'',setNarratorLength:'dynamic',setStandingRules:'rules',setProseStyle:'anime',setContinuityMode:'memory'}).map(([id,value])=>[id,{value}]));
  return {App:{settings,campaign,db,npcs:[],turns:[]},fields,log,fail};
 }
 const same=fixture();await exec(same);assert.deepEqual(same.log,['edit:15','persist','close','Settings saved & synced!','reload:true']);assert.equal(same.App.campaign.state.continuity.independentVerification,true);assert.equal(same.App.settings.fontSize,'sm');
 const changed=fixture(true);await exec(changed);assert.equal(changed.App.campaign,null);assert.ok(!changed.log.some(x=>x.startsWith('edit:')));assert.equal(changed.log.at(-1),'reload:false');
 const failed=fixture(false,true);const original=failed.App.settings;await exec(failed);assert.equal(failed.App.settings,original);assert.equal(failed.App.campaign.state.continuity,undefined);assert.equal(failed.App.isSaving,false);assert.deepEqual(failed.log,['Could not save campaign rules: Campaign changed; reload']);
 console.log('3 settings workflow regression tests passed');
}
run(html).catch(e=>{console.error(e);process.exitCode=1});
