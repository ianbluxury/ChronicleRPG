const fs=require('node:fs');
const HARNESS="\nconst cache=new Map(), commits=[], banners=[], modals=[];\nlet requests=0, answer='', responseHook=null, messages=null;\nconst App={campaign:null,npcs:[],turns:[],settings:{aiProvider:'custom',globalRules:''},lastModelUsed:'mock-deepseek'};\nconst safeStorageSet=(k,v)=>(cache.set(k,v),true),safeStorageGet=k=>cache.get(k),showToast=()=>{},updateInputState=()=>{},renderStoryFeed=()=>{},autoResizeTextarea=()=>{},$=()=>({value:''}),setBanner=(...a)=>banners.push(a),openModal=(...a)=>modals.push(a),escapeHtml=s=>String(s);\nconst streamConfiguredAI=async(options)=>{requests++;messages=options.messages;if(responseHook)responseHook();return answer;};\nconst persistTurnTransaction=async(t,next,npcs)=>{commits.push(t);cache.delete(draftStorageKey());App.campaign.state=next;App.npcs=npcs;App.turns.push(t);App.isSaving=false;return true;};\nconst form={preset:'one-piece',world:'One Piece',name:'QA Hero',age:'18',look:'A traveler',powers:'Martial arts',background:'A traveler',goals:'Explore',startingPoint:'Test Port'};\nfunction setup(){const {state,npcs}=RPGEngine.buildOpeningState(form,{time:{day:1,timeOfDay:'Morning',location:'Test Port'},pc:{},npcs:[],present:[],chronicle:'The traveler arrives.'});App.campaign={id:'test',state};App.npcs=npcs;App.turns=[];App.isSaving=false;App.isStreaming=false;App.lastChapterFinish=null;cache.clear();commits.length=0;banners.length=0;modals.length=0;requests=0;responseHook=null;}\nreturn {App,setup,finalizeRawReply,resumeSavedChapter,storeChapterDraft,readChapterDraft,chapterRequestConfig,cache,commits,banners,modals,get requests(){return requests},get messages(){return messages},set answer(v){answer=v},set responseHook(v){responseHook=v}};\n";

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
 test("custom DeepSeek receives explicit output budget and structured contract",cfg.options.max_tokens===8192&&cfg.messages[0].content.includes("state first")&&!cfg.options.response_format);
 return results;
}

testRecovery(fs.readFileSync('index.html','utf8')).then(r=>console.log(r.length+' automatic recovery tests passed: '+r.join('; '))).catch(e=>{console.error(e);process.exitCode=1;});
