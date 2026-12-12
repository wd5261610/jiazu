const fs = require('fs');
const code = fs.readFileSync('I:/game/prototype/_extract.js', 'utf8');
const SHARED = { innerHTML: '', textContent: '', style: {}, dataset: {}, classList: { add() {}, remove() {} }, appendChild() {}, addEventListener() {}, remove() {}, querySelectorAll: () => [], setAttribute() {} };
const el = () => SHARED;
global.document = { getElementById: () => SHARED, addEventListener: () => {}, querySelectorAll: () => [], querySelector: () => el(), createElement: () => el(), body: { appendChild() {} } };
global.window = { scrollTo: () => {} };
let store = {};
global.localStorage = { getItem: k => k in store ? store[k] : null, setItem: (k, v) => store[k] = v, removeItem: k => delete store[k] };
new Function(code + `
let W=0,L=0;
for(let run=0;run<8;run++){
  fresh();
  for(let i=0;i<160;i++){ tick(); if(M){M=null;} if(BT)BT=null; }
  S.log.forEach(function(e){ if(/妖兽\|兽王/.test(e.x)){ if(/却之/.test(e.x))W++; else L++; } });
}
console.log('8 局×160 年 兽潮 胜',W,'负',L);
fresh();
for(let i=0;i<160;i++){ tick(); if(M){M=null;} if(BT)BT=null; }
console.log('160年后 石',S.stones,'人',clanLive(),'年入',earnBreak().total,'最高境界',S.people.reduce((a,p)=>Math.max(a,p.realm),None=0));
`)();

