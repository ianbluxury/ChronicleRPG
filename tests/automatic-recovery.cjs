const fs=require('node:fs');
const HARNESS="\nconst cache=new Map(), commits=[], banners=[], modals=[];\nlet requests=0, answer='', responseHook=null, messages=null;\nconst App={campaign:null,npcs:[],turns:[],settings:{aiProvider:'custom',globalRules:''},lastModelUsed:'mock-deepseek'};\nconst safeStorageSet=(k,v)=>(cache.set(k,v),true),safeStorageGet=k=>cache.get(k),showToast=()=>{},updateInputState=()=>{},renderStoryFeed=()=>{},autoResizeTextarea=()=>{},$=()=>({value:''}),setBanner=(...a)=>banners.push(a),openModal=(...a)=>modals.push(a),escapeHtml=s=>String(s);\nconst streamConfiguredAI=async(options)=>{requests++;messages=options.messages;if(responseHook)responseHook();return answer;};\nconst persistTurnTransaction=async(t,next,npcs)=>{commits.push(t);cache.delete(draftStorageKey());App.campaign.state=next;App.npcs=npcs;App.turns.push(t);App.isSaving=false;return true;};\nconst form={preset:'one-piece',world:'One Piece',name:'QA Hero',age:'18',look:'A traveler',powers:'Martial arts',background:'A traveler',goals:'Explore',startingPoint:'Test Port'};\nfunction setup(){const {state,npcs}=RPGEngine.buildOpeningState(form,{time:{day:1,timeOfDay:'Morning',location:'Test Port'},pc:{},npcs:[],present:[],chronicle:'The traveler arrives.'});App.campaign={id:'test',state};App.npcs=npcs;App.turns=[];App.isSaving=false;App.isStreaming=false;App.lastChapterFinish=null;cache.clear();commits.length=0;banners.length=0;modals.length=0;requests=0;responseHook=null;}\nreturn {App,setup,finalizeRawReply,resumeSavedChapter,storeChapterDraft,readChapterDraft,archiveRejectedDraft,chapterRequestConfig,cache,commits,banners,modals,get requests(){return requests},get messages(){return messages},set answer(v){answer=v},set responseHook(v){responseHook=v}};\n";

async function testRecovery(html){
 const script=html.split("<script>")[1].split("</script>")[0];
 new Function(script);
 const engine=script.slice(script.indexOf("const RPGEngine = (() => {"),script.indexOf("/* =========================================================================\n       LIVE GOOGLE DRIVE"));
 const recovery=script.slice(script.indexOf("async function autoExtractMissingState"),script.indexOf("async function sendOocQuery"));
 const req=script.slice(script.indexOf("function chapterRequestConfig"),script.indexOf("async function streamOpenAICompatible"));
 const h=new Function(engine+"\n"+req+"\n"+recovery+"\n"+HARNESS)();
 const results=[];function test(name,v){if(!v)throw Error("FAIL "+name);results.push(name);}
 const prose="The traveler asks the price. The merchant answers, but no agreement is made.";
 const patch={time:{day:1,timeOfDay:"Morning",location:"Test Port"},pc:{},npcs:[],present:[],chronicle:prose};
 h.setup();h.answer=JSON.stringify(patch);test("missing metadata auto commits",await h.finalizeRawReply(prose,"say","How much?"));
 test("one recovery request, no popup, exact prose",h.requests===1&&h.modals.length===0&&h.commits[0].prose===prose);
 test("repair carries complete narrator rules and explicit proposal-not-payment rule",h.messages[0].content.includes("NPC IDENTITY")&&h.messages[1].content.includes("NOT a payment"));
 h.setup();test("valid envelope makes no extra request",await h.finalizeRawReply(JSON.stringify({state:patch,prose}),"say","How much?")&&h.requests===0);
 h.setup();h.answer="not JSON";test("failed repair never commits",!(await h.finalizeRawReply(prose,"say","How much?"))&&h.commits.length===0&&h.modals.length===0&&h.requests===1&&h.readChapterDraft().raw===prose);
 test("failed draft resume does not repeat billing",!(await h.resumeSavedChapter())&&h.requests===1);
 h.setup();h.storeChapterDraft(prose,"say","How much?","old draft",true);h.answer=JSON.stringify(patch);test("existing saved prose resumes automatically",await h.resumeSavedChapter()&&h.requests===1&&h.commits[0].prose===prose);
 h.setup();h.App.lastChapterFinish="length";test("truncated response never promoted to completed chapter",!(await h.finalizeRawReply(prose,"say","How much?"))&&h.requests===0&&h.commits.length===0);
 h.setup();test("partial JSON envelope not committed as prose",!(await h.finalizeRawReply('{"state":{"time":',"say","How much?"))&&h.requests===0&&h.commits.length===0);
 h.setup();h.answer=JSON.stringify({...patch,pc:{moneyChange:"invented"}});test("malformed repair cannot bypass validation",!(await h.finalizeRawReply(prose,"say","How much?"))&&h.commits.length===0&&h.modals.length===0);
 h.setup();h.answer=JSON.stringify(patch);h.responseHook=()=>{h.App.campaign={id:"different",state:h.App.campaign.state};};test("campaign switch prevents stale repair commit",!(await h.finalizeRawReply(prose,"say","How much?"))&&h.commits.length===0);
 const cfg=h.chapterRequestConfig("https://example.com/v1/chat/completions","deepseek-v4.1-flash-1017-uncensored",[{role:"system",content:"x"},{role:"user",content:"y"}],true);
 test("custom DeepSeek retains provider-native output budget and structured contract",!('max_tokens' in cfg.options)&&cfg.messages[0].content.includes("state first")&&!cfg.options.response_format);
 h.setup();const literal='Nami said "keep this ,} and ,] exactly."';
 const malformed=JSON.stringify({state:patch,prose:literal}).replace(/}$/,' ,}');
 test("lossless trailing comma recovery commits without billing",await h.finalizeRawReply(malformed,"say","Hello")&&h.requests===0&&h.commits[0].prose===literal);
 h.setup();test("encoded state object is accepted losslessly",await h.finalizeRawReply(JSON.stringify({state:JSON.stringify(patch),prose:literal}),"say","Hello")&&h.requests===0&&h.commits[0].prose===literal);
 h.setup();h.answer="not JSON";await h.finalizeRawReply(prose,"say","How much?");
 test("failed draft marked blocked with diagnostic",h.readChapterDraft().blocked===true&&h.banners.at(-1)[1].includes("State-only response did not contain"));
 test("rejected draft archived before releasing active slot",h.archiveRejectedDraft()&&h.readChapterDraft()===null&&[...h.cache.entries()].some(([k,v])=>k.startsWith('chronicle_rpg_rejected_v1:')&&JSON.parse(v).originalRaw===prose));
 test("archiving makes no AI request and leaves state unchanged",h.requests===1&&h.commits.length===0);
 h.setup();h.answer=JSON.stringify({...patch,pc:{moneyChange:"invented"}});await h.finalizeRawReply(prose,"say","How much?");
 test("invalid recovered state preserved for diagnostic and free revalidation",h.readChapterDraft().repairRaw.includes('invented')&&h.readChapterDraft().originalRaw===prose&&h.readChapterDraft().message.includes('Invalid pc.moneyChange'));
 await h.resumeSavedChapter();test("saved invalid repair does not charge again or commit",h.requests===1&&h.commits.length===0);
 h.setup();h.storeChapterDraft(malformed,"say","Hello","old failed draft",true,{repairAttempted:true,blocked:true});test("old formatting failure revalidates without another provider call",await h.resumeSavedChapter()&&h.requests===0&&h.commits[0].prose===literal);
 const stateCfg=h.chapterRequestConfig("https://example.com/v1/chat/completions","deepseek-v4.1",[{role:"system",content:"extract"},{role:"user",content:"state"}],"state-only");
 test("state-only contract has no application output cap or prose requirement",!('max_tokens' in stateCfg.options)&&stateCfg.options.temperature===0.2&&stateCfg.messages[1].content.includes('No prose, no envelope')&&!stateCfg.options.response_format);
 if(typeof URL!=="undefined"){const official=h.chapterRequestConfig("https://api.deepseek.com/v1/chat/completions","deepseek-chat",[{role:"system",content:"extract"},{role:"user",content:"state"}],"state-only");
 test("supported state-only endpoint gets JSON mode",official.options.response_format?.type==="json_object");}
 return results;
}

testRecovery(fs.readFileSync('index.html','utf8')).then(r=>console.log(r.length+' automatic recovery tests passed: '+r.join('; '))).catch(e=>{console.error(e);process.exitCode=1;});
