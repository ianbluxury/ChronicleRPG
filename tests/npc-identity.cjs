const fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
function suite(html){
const a=html.indexOf('    const RPGEngine = (() => {'),b=html.indexOf('\n    })();',a);
const E=Function(html.slice(a,b+'\n    })();'.length)+'\nreturn RPGEngine;')();
const assert=(v,m)=>{if(!v)throw Error(m||'assertion')},passed=[];
const test=(n,f)=>{f();passed.push(n)},reject=f=>{let e;try{f()}catch(x){e=x}assert(e&&e.message.includes('NPC identity'),String(e))};
const form={preset:'one-piece',world:'One Piece',name:'Hero',age:'18',look:'Training clothes',powers:'Boxing',background:'Training',goals:'Explore',startingPoint:'Town',narratorLength:'dynamic',standingRules:''};
const state=E.buildOpeningState(form,null).state;
const captain={id:'buggy',name:'Buggy',role:'Captain',relation:'Neutral',status:'alive',health:100,aliases:[],memories:[{turn:1,text:'Captain memory'}]};
const entrants=[{id:'buggy',name:'Buggy',role:'Captain',memory:'Rides his wheel'},{id:'buggy-crewman-a',name:'Buggy Crewman (paper)',role:'Crewman',memory:'Carries paper'},{id:'buggy-crewman-b',name:'Buggy Crewman (bottle)',role:'Crewman',memory:'Carries bottle'}];
const patch=(n=entrants,p=entrants.map(x=>x.id))=>({time:{day:1,timeOfDay:'Morning',location:'Town'},pc:{},npcs:n,present:p,chronicle:'Three pirates arrive.'});
test('chapter 22 distinct entrants',()=>{const r=E.applyTurnPatch(state,[],patch(),2,'Three pirates arrive.');assert(r.nextNpcs.length===3&&r.nextState.present.length===3);assert(r.nextNpcs[0].name==='Buggy'&&r.nextNpcs.every(n=>n.aliases.length===0));assert(r.nextNpcs.map(n=>n.memories[0].text).join('|')==='Rides his wheel|Carries paper|Carries bottle');assert(Object.keys(r.snapshot.touchedNpcs).length===3)});
test('existing captain stays distinct',()=>{const r=E.applyTurnPatch(state,[captain],patch(),2,'Three pirates arrive.');assert(r.nextNpcs.length===3&&r.nextNpcs[0].role==='Captain'&&r.nextNpcs[0].memories.length===2&&r.nextNpcs[0].aliases.length===0);assert(captain.memories.length===1)});
test('identical names distinct IDs',()=>{const r=E.applyTurnPatch(state,[],patch([{id:'guard-a',name:'Guard'},{id:'guard-b',name:'Guard'}],['guard-a','guard-b']),2,'Two guards.');assert(r.nextNpcs.length===2&&r.nextState.present.length===2)});
test('duplicate normalized ID rejected',()=>reject(()=>E.applyTurnPatch(state,[],patch([{id:'guard-a',name:'A'},{id:'Guard A',name:'B'}],['guard-a']),2,'Two guards.')));
test('existing ID cannot change person',()=>reject(()=>E.applyTurnPatch(state,[captain],patch([{id:'buggy',name:'Buggy Crewman (bottle)'}],['buggy']),2,'A pirate arrives.')));
test('real identity reveal preserves previous name',()=>{const n=[{id:'deckhand',name:'Unnamed Deckhand',aliases:[],status:'alive',health:100,memories:[{turn:1,text:'Rescued'}]}];const r=E.applyTurnPatch(state,n,patch([{id:'deckhand',name:'Wick',renameFrom:'Unnamed Deckhand'}],['deckhand']),2,'He introduces himself.');assert(r.nextNpcs[0].name==='Wick'&&r.nextNpcs[0].aliases.join()==='Unnamed Deckhand'&&r.nextNpcs[0].memories.length===1)});
test('existing alias does not rename or grow',()=>{const n=[{...captain,aliases:['Captain Buggy']}];const r=E.applyTurnPatch(state,n,patch([{id:'buggy',name:'Captain Buggy'}],['buggy']),2,'Captain speaks.');assert(r.nextNpcs[0].name==='Buggy'&&r.nextNpcs[0].aliases.length===1)});
test('name lookup exact and unambiguous',()=>{assert(!E.matchNpc({id:'buggy-crewman-a',name:'Buggy Crewman (paper)'},[captain]));assert(E.matchNpc({name:'Buggy'},[captain]).id==='buggy');assert(!E.matchNpc({name:'Buggy Crewman'},[captain]))});
test('opening duplicate rejected',()=>reject(()=>E.buildOpeningState(form,patch([{id:'same',name:'A'},{id:'same',name:'B'}],['same']))));
test('narrator identity rule',()=>assert(E.buildTurnMessages(state,[captain],[],'do','Look around','').some(m=>m.content.includes('NPC IDENTITY:'))));
return passed;
}
console.log(suite(html).length+' NPC identity tests passed');
