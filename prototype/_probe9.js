const fs = require('fs');
const code = fs.readFileSync('I:/game/prototype/_extract.js', 'utf8');
const SHARED = { innerHTML: '', textContent: '', style: {}, dataset: {}, classList: { add() {}, remove() {} }, appendChild() {}, addEventListener() {}, remove() {}, querySelectorAll: () => [], setAttribute() {} };
const el = () => SHARED;
global.document = { getElementById: () => SHARED, addEventListener: () => {}, querySelectorAll: () => [], querySelector: () => el(), createElement: () => el(), body: { appendChild() {} } };
global.window = { scrollTo: () => {} };
let store = {};
global.localStorage = { getItem: k => k in store ? store[k] : null, setItem: (k, v) => store[k] = v, removeItem: k => delete store[k] };
new Function(code + `
fresh();
for(let i=0;i<40;i++){ tick(); if(M)M=null; if(BT)BT=null; }
let c35=0,nulls=0,hits=0;
for(let i=0;i<100;i++){
  S.year=10+i*5; S.ruleY=0; M=null;
  const ok=ch(0.35); if(ok)c35++;
  if(ok){ const r=RULE_CASES[0](); if(!r){nulls++;} }
  if(ok){ M=null; if(ruleYear()){hits++;M=null;} }
}
console.log('ch0.35 命中',c35,'case0 空',nulls,'ruleYear 命中',hits,'人数',clanLive());
const ages=S.people.filter(p=>p.alive&&!p.isSpouse).map(p=>ageOf(p));
console.log('族人年龄',ages.join(','));
`)();
