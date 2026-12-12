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
for(let y=1;y<=160;y++){
  tick(); if(M)M=null; if(BT)BT=null;
  if(y%40===0){
    const top=S.people.filter(p=>p.alive&&!p.isSpouse&&ageOf(p)>=16).map(p=>{const b=bst(p);return b.hp*b.atk/1000;}).sort((a,b)=>b-a).slice(0,5);
    console.log('年',y,'境界',S.people.reduce((a,p)=>a=Math.max(a,p.realm),0),'前五战力',top.map(x=>x.toFixed(1)).join(','),'合计',top.reduce((a,b)=>a+b,0).toFixed(0),'兽潮门槛',(80+y*1.1+S.rep*0.35).toFixed(0));
  }
}
`)();
