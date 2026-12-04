const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const http=require('node:http');
const fs=require('node:fs');
(async()=>{
 const server=http.createServer((req,res)=>{res.setHeader('Content-Type','text/html; charset=utf-8');res.end(fs.readFileSync(path.resolve('index.html')));});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const origin='http://127.0.0.1:'+server.address().port;
 try{for(const [name,engine] of [['Chromium',chromium],['WebKit',webkit]]){
  const browser=await engine.launch({headless:true});
  try{
   const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
   await page.addInitScript(()=>{
    if(!localStorage.getItem('chronicle_rpg_preview_store_v2')){
     localStorage.setItem('chronicle_rpg_settings_v2',JSON.stringify({storageMode:'local',aiProvider:'bridge'}));
     const rating={power:400,speed:400,technique:400,defense:400,perception:400};
     const state={world:'Naruto',preset:'naruto',turnCount:30,time:{day:3,timeOfDay:'Morning',location:'Test Village'},pc:{name:'Test Hero',age:'18',level:5,hp:100,maxHp:100,stamina:100,maxStamina:100,energy:60,maxEnergy:60,xp:0,attributes:{},abilities:[],skills:[],items:[],combatProfile:rating},present:['ally'],chronicle:Array.from({length:30},(_,i)=>({turn:i+1,day:1,text:i===1?'Moonstone promise':'Test chronicle'}))};
     const turns=Array.from({length:30},(_,i)=>({id:'test-t'+(i+1),turnNumber:i+1,mode:i?'do':'opening',playerInput:i?'Practice':'',prose:i===1?'Moonstone promise':'Synthetic chapter '+(i+1),snapshot:null,events:{},statePatch:null}));
     const npc={id:'ally',name:'Test Ally',role:'Training partner',status:'alive',health:100,inParty:true,relation:'Friend',memories:[{turn:2,text:'Moonstone promise'}],intelligence:{social:{trust:40,suspicion:-20},combatProfile:rating}};
     localStorage.setItem('chronicle_rpg_preview_store_v2',JSON.stringify({campaigns:{test:{id:'test',world:'Naruto',title:'Synthetic QA',state}},characters:{test:[npc]},turns:{test:turns},portraits:{}}));
    }
   });
   await page.goto(origin+'/');
   await page.locator('[data-home-load="test"]').click();
   await page.locator('#campaignVitals').waitFor({state:'visible'});
   assert.equal(await page.locator('.turn-block[data-turn-id]').count(),24);

   // Portrait-first mobile layout at modern and small iPhone viewports.
   for(const viewport of [{width:390,height:844},{width:390,height:660},{width:320,height:568},{width:375,height:500}]){
    await page.setViewportSize(viewport);
    const layout=await page.evaluate(()=>{
      const rect=s=>document.querySelector(s).getBoundingClientRect();
      const all=[...document.querySelectorAll('.bottom-dock button')];
      return {portrait:rect('.char-portrait-wrap').width,portraitHeight:rect('.char-portrait-wrap').height,header:rect('.top-bar').height,dock:rect('.bottom-dock').height,story:rect('.story-feed').height,controls:all.every(b=>{const r=b.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1&&r.height>=30}),horizontal:document.documentElement.scrollWidth<=innerWidth};
    });
    assert.ok(layout.portrait>=(viewport.height>550?110:90),JSON.stringify(layout));
    assert.ok(layout.header<=50,JSON.stringify(layout));
    assert.ok(layout.dock<=132,JSON.stringify(layout));
    assert.ok(layout.story>=110,JSON.stringify(layout));
    assert.ok(layout.controls&&layout.horizontal,JSON.stringify(layout));
    console.log(name+' '+viewport.width+'x'+viewport.height+' '+JSON.stringify(layout));
   }
   await page.setViewportSize({width:390,height:844});
   await page.locator('#tabAbilities').click();
   assert.ok(await page.locator('#trayPanel').isVisible());
   await page.locator('#tabAbilities').click();

   await page.locator('#menuBtn').click();
   await page.locator('[data-menu-action="journal"]').click();
   await page.locator('.overview-name').waitFor();
   assert.equal(await page.locator('.overview-name').innerText(),'Test Hero');
   await page.locator('[data-journal-nav="cast"]').click();
   await page.locator('#directorySearch').fill('Test Ally');
   await page.locator('.directory-row').click();
   assert.equal(await page.locator('.relationship-meter').count(),2);
   await page.locator('#modalCloseBtn').click();
   await page.locator('#menuBtn').click();
   await page.locator('[data-menu-action="archive-search"]').click();
   await page.locator('#archiveQuery').fill('moonstone');
   await page.locator('[data-archive-turn="test-t2"]').click();
   assert.equal(await page.locator('[data-turn-id="test-t2"]').count(),1);
   await page.locator('#menuBtn').click();
   await page.locator('[data-menu-action="rulebook"]').click();
   assert.equal(await page.locator('#modalTitle').innerText(),'Shinobi Field Manual');
   await page.locator('#modalCloseBtn').click();
   const saved=await page.evaluate(async()=>finalizeRawReply('The hero rests.\n<<<STATE>>>\n'+JSON.stringify({time:{day:3,timeOfDay:'Evening',location:'Test Village'},pc:{hpChange:-5},npcs:[],present:['ally'],chronicle:'The hero rests.'}),'do','Rest'));
   assert.equal(saved,true);
   assert.equal(await page.evaluate(()=>App.campaign.state.turnCount),31);
   await page.reload();
   await page.locator('[data-home-load="test"]').click();
   assert.equal(await page.evaluate(()=>App.campaign.state.turnCount),31);
   assert.equal(await page.evaluate(()=>App.campaign.state.pc.hp),95);
   assert.equal(await page.evaluate(()=>undoLastTurn()),true);
   assert.equal(await page.evaluate(()=>App.campaign.state.turnCount),30);
   assert.equal(await page.evaluate(()=>App.campaign.state.pc.hp),100);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
   assert.deepEqual(errors,[]);
   console.log(name+' mobile viewport smoke passed (synthetic only)');
  }finally{await browser.close();}
 }}finally{server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
