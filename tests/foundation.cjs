// Run: node tests/foundation.cjs
const fs = require('node:fs');
const source = fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
const extract=(start,end)=>{const a=source.indexOf(start), b=source.indexOf(end,a);if(a<0||b<0)throw Error('Missing function');return source.slice(a,b)};
const validatePatch=Function(extract('function validatePatch(', 'function parseStateResponse(')+'\nreturn validatePatch;')();
const applyLocalTurn=Function(extract('function applyLocalTurn(', 'function createLocalPreviewStore(')+'\nreturn applyLocalTurn;')();

const cases = [];
const assert = (v,m)=>{if(!v)throw Error(m)};
const test = (name,fn)=>{fn();cases.push(name)};
const reject=fn=>{let failed=false;try{fn()}catch{failed=true}assert(failed,'Expected rejection')};
const valid=()=>({chronicle:'The party rests.',time:{day:1,timeOfDay:'Evening',location:'Test village'},pc:{hpChange:0},npcs:[],present:[],xp:10,items:[]});
test('valid turn',()=>validatePatch(valid()));
test('missing chronicle',()=>reject(()=>validatePatch({})));
test('backward day',()=>reject(()=>validatePatch(valid(),2)));
test('nonfinite XP',()=>reject(()=>validatePatch({...valid(),xp:Infinity})));
test('negative XP',()=>reject(()=>validatePatch({...valid(),xp:-10})));
test('malformed roster',()=>reject(()=>validatePatch({...valid(),present:'npc'})));
test('malformed items',()=>reject(()=>validatePatch({...valid(),items:[{name:'Potion',change:0.5}]})));
test('malformed NPC',()=>reject(()=>validatePatch({...valid(),npcs:[{id:'a',name:'A',health:200}]})));
test('unsafe NPC ID',()=>reject(()=>validatePatch({...valid(),npcs:[{id:'constructor',name:'A'}]})));
test('opening item quantity',()=>validatePatch({...valid(),items:[{name:'Potion',qty:2}]},1,true));
const store=()=>({campaigns:{a:{id:'a',state:{turnCount:1}}},characters:{a:[{id:'npc',health:100}]},turns:{a:[{id:'t1',turnNumber:1}]}});
const row={id:'a',state:{turnCount:2}},turn={id:'t2',turnNumber:2,prose:'Test',playerInput:'Rest'};
test('single store mutation',()=>{const s=store();assert(applyLocalTurn(s,row,[{id:'npc',health:99}],turn),'commit');assert(s.campaigns.a.state.turnCount===2&&s.characters.a[0].health===99&&s.turns.a.length===2,'state')});
test('idempotent retry',()=>{const s=store();applyLocalTurn(s,row,[],turn);assert(!applyLocalTurn(s,row,[],turn)&&s.turns.a.length===2,'duplicate')});
test('stale turn rejected',()=>{const s=store();applyLocalTurn(s,row,[],turn);reject(()=>applyLocalTurn(s,row,[],{...turn,id:'different'}));assert(s.turns.a.length===2,'no extra turn')});
test('gap rejected',()=>{const s=store();reject(()=>applyLocalTurn(s,{id:'a',state:{turnCount:4}},[],{id:'t4',turnNumber:4}));assert(s.campaigns.a.state.turnCount===1,'unchanged')});

console.log(cases.length+' foundation tests passed');
