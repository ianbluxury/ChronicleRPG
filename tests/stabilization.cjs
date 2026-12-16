const fs=require('node:fs'),path=require('node:path');

async function runStabilization(html, env={}){
 const script=html.split("<script>")[1].split("</script>")[0];new Function(script);
 const cut=(a,b)=>{const start=script.indexOf(a),end=script.indexOf(b,start);if(start<0||end<0)throw Error('Missing source '+a);return script.slice(start,end);};
 const engine=cut("const RPGEngine = (() => {","/* =========================================================================\n       LIVE GOOGLE DRIVE");
 const provider=cut("function chapterRequestConfig","const GEMINI_MODEL_LADDER");
 const recover=cut("async function autoExtractMissingState","async function sendOocQuery");
 const save=cut("async function persistTurnTransaction","// DEV26:");
 const harness=String.raw`
 const cache=new Map(),calls=[],banners=[],toasts=[];
 let fakeResponse=null, failSaves=0,aiCalls=0;
 const App={settings:{aiProvider:'custom',globalRules:''},campaign:null,npcs:[],turns:[],db:null,lastModelUsed:'mock-deepseek'};
 const localStorage={removeItem:k=>cache.delete(k)};
 const safeStorageSet=(k,v)=>(cache.set(k,v),true),safeStorageGet=k=>cache.get(k);
 const showToast=(...a)=>toasts.push(a),setBanner=(...a)=>banners.push(a),updateInputState=()=>{},renderStoryFeed=()=>{},renderAll=()=>{},updateConnectionBanner=()=>{},autoResizeTextarea=()=>{},openModal=()=>{},escapeHtml=s=>String(s),$=()=>({value:'',scrollTop:0,scrollHeight:0}),managedHosting=()=>true;
 const streamConfiguredAI=async()=>{aiCalls++;throw Error('No paid model call allowed in save test')};
 const fetch=async(url,options)=>{calls.push({url,body:JSON.parse(options.body)});return fakeResponse;};
 const form={preset:'one-piece',world:'One Piece',name:'QA Hero',age:'18',look:'Traveler',powers:'Martial arts',background:'Traveler',goals:'Explore',startingPoint:'Harbor'};
 const patch={time:{day:1,timeOfDay:'Morning',location:'Harbor'},pc:{},npcs:[],present:[],chronicle:'They walk.'};
 const saves=[];
 function setup(){
   cache.clear();calls.length=0;saves.length=0;aiCalls=0;failSaves=0;
   const {state,npcs}=RPGEngine.buildOpeningState(form,{...patch,chronicle:'The journey begins.'});
   App.campaign={id:'test',world:state.world,state,title:'Test'};App.npcs=npcs;App.turns=[];App.isSaving=false;App.isStreaming=false;App.pendingUnsavedTurn=null;
   App.db={commitTurn:async(row,npcs,turn)=>{saves.push(JSON.stringify({row,npcs,turn}));if(failSaves>0){failSaves--;const e=Error('Lost acknowledgement');e.retryableSave=true;throw e;}}};
   App.lastChapterFinish=null;App.lastProviderReceipt=null;
 }
 return {App,setup,form,patch,calls,saves,cache,chapterRequestConfig,streamOpenAICompatible,finalizeRawReply,resumeSavedChapter,readChapterDraft,RPGEngine,get aiCalls(){return aiCalls},set response(v){fakeResponse=v},set failSaves(v){failSaves=v}};
 `;
 const h=new Function("URL","TextDecoder",engine+"\n"+provider+"\n"+recover+"\n"+save+"\n"+harness)(env.URL||URL,env.TextDecoder||TextDecoder);
 const Encoder=env.TextEncoder||TextEncoder;
 const check=(name,value)=>{if(!value)throw Error('FAIL '+name);results.push(name);},results=[];
 h.setup();
 const actual=h.RPGEngine.buildTurnMessages(h.App.campaign.state,h.App.npcs,[],'do','Walk to the market.','');
 const endpoint='https://api.openuncensored.com/v1/chat/completions',model='deepseek-v4.1-flash-1214-uncensored';
 const cfg=h.chapterRequestConfig(endpoint,model,actual,true);
 check('custom DeepSeek has no app-imposed output maximum',!Object.hasOwn(cfg.options,'max_tokens')&&!Object.hasOwn(cfg.options,'max_completion_tokens'));
 check('only one response-format instruction in system prompt',!cfg.messages[0].content.includes('Reply in exactly two parts:')&&!cfg.messages[0].content.includes('A line containing exactly <<<STATE>>>')&&cfg.messages[0].content.includes('Put state first'));
 check('no contradictory user protocol reminder',!cfg.messages.at(-1).content.includes('[PROTOCOL REMINDER:'));
 check('compound actions and dialogue chronology required',cfg.messages[0].content.includes('Resolve the player’s words and actions in the order given')&&cfg.messages[0].content.includes('intended stopping point'));
 const opening=h.chapterRequestConfig(endpoint,model,h.RPGEngine.buildOpeningMessages(h.form,''),true);
 check('opening uses same output contract',!opening.messages[0].content.includes('Follow with a line containing exactly <<<STATE>>>')&&opening.messages[0].content.includes('STARTING STATE FIELD REFERENCE'));
 const stateCfg=h.chapterRequestConfig(endpoint,model,actual,'state-only');
 check('state-only recovery has no output cap',!Object.hasOwn(stateCfg.options,'max_tokens')&&stateCfg.messages[0].content.includes('Return one complete JSON state delta object only'));
 const sse=(chunks,opts={})=>{let i=0;return {ok:true,headers:{get:k=>k==='content-type'?'text/event-stream':k==='x-request-id'?'req-test':null},body:{getReader:()=>({read:async()=>{if(i<chunks.length)return {done:false,value:new Encoder().encode(chunks[i++])};if(opts.fail)throw Error('network interruption');return{done:true}},releaseLock(){}})}}};
 const data=o=>'data: '+JSON.stringify(o)+'\n\n';
 const raw=JSON.stringify({state:h.patch,prose:'The traveler walks.'}),half=Math.floor(raw.length/2);
 const wire=data({choices:[{delta:{reasoning_content:'PRIVATE REASONING',content:raw.slice(0,half)}}]})+data({choices:[{delta:{content:raw.slice(half)},finish_reason:'stop'}]})+'data: '+JSON.stringify({choices:[],usage:{prompt_tokens:10,completion_tokens:50,completion_tokens_details:{reasoning_tokens:20},cost:0.0001}});
 h.response=sse([wire.slice(0,17),wire.slice(17,93),wire.slice(93)]);
 const request={endpoint,apiKey:'fixture',model,messages:actual,chapterResponse:true};
 const reply=await h.streamOpenAICompatible(request);
 check('split SSE and final unterminated event preserved',reply===raw&&h.App.lastChapterFinish==='stop');
 check('reasoning never enters prose and usage retained',!reply.includes('PRIVATE REASONING')&&h.App.lastProviderReceipt.usage.reasoning_tokens===20&&h.App.lastProviderReceipt.requestId==='req-test');
 check('actual request body omits output maximum',!Object.hasOwn(h.calls.at(-1).body,'max_tokens'));
 h.response=sse([data({choices:[{delta:{content:'unfinished'},finish_reason:'length'}]})]);
 check('provider truncation retained distinctly',await h.streamOpenAICompatible(request)==='unfinished'&&h.App.lastChapterFinish==='length');
 h.response=sse([data({choices:[{delta:{content:'unfinished'}}]})],{fail:true});
 check('interrupted stream preserves partial response',await h.streamOpenAICompatible(request)==='unfinished'&&h.App.lastChapterFinish==='provider_error');
 h.response=sse(['data: {"choices":\ndata: [{"delta":{"content":"Hi"},"finish_reason":"stop"}]}']);
 check('multi-line SSE data accepted',await h.streamOpenAICompatible(request)==='Hi');
 h.setup();h.failSaves=1;
 check('lost acknowledgement replay succeeds',await h.finalizeRawReply(raw,'do','Walk.'));
 check('retry reuses exact transaction and never calls provider',h.saves.length===2&&h.saves[0]===h.saves[1]&&h.aiCalls===0&&h.App.campaign.state.turnCount===2&&h.App.turns.length===1);
 h.setup();h.failSaves=2;
 check('two transport failures preserve uncommitted state',!(await h.finalizeRawReply(raw,'do','Walk.'))&&h.App.campaign.state.turnCount===1&&h.readChapterDraft().pendingCommit.turn.prose==='The traveler walks.');
 const prepared=h.saves[0];h.App.pendingUnsavedTurn=null;h.App.isSaving=false;h.failSaves=0;
 check('reload resends exact durable prepared commit',await h.resumeSavedChapter()&&h.saves.at(-1)===prepared&&h.aiCalls===0&&h.App.turns.length===1);
 return results;
}

runStabilization(fs.readFileSync(path.join(__dirname,'../index.html'),'utf8')).then(r=>console.log(r.length+' stabilization tests passed: '+r.join('; '))).catch(e=>{console.error(e);process.exitCode=1});
