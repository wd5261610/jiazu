const fs = require('fs');
const code = fs.readFileSync('I:/game/prototype/_extract.js', 'utf8');
const el = () => ({ innerHTML: '', textContent: '', style: {}, classList: { add() {}, remove() {} }, appendChild() {}, addEventListener() {}, remove() {}, querySelectorAll: () => [], setAttribute() {} });
global.document = { getElementById: () => el(), addEventListener: () => {}, querySelectorAll: () => [], querySelector: () => el(), createElement: () => el(), body: { appendChild() {}, classList: { add() {}, remove() {} } } };
global.window = { scrollTo: () => {} };
let store = {};
global.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = v; }, removeItem: k => { delete store[k]; } };
const harness = `
fresh();
let splits=0;
for(let i=0;i<200;i++){ if(S.dead)break; tick(); if(M){const o=M.opts[0];M=null;o.fn();} }
const all=S.people;
console.log('总', all.length, '活', all.filter(p=>p.alive).length, '死', all.filter(p=>!p.alive&&!p.split).length, '分家', all.filter(p=>p.split).length);
const live=all.filter(p=>p.alive);
const ages=live.map(p=>ageOf(p)).sort((a,b)=>a-b);
console.log('活人年龄中位', ages[Math.floor(ages.length/2)], '最大', ages[ages.length-1]);
const realms={};
live.forEach(p=>{const k=realmName(p.realm).slice(0,2);realms[k]=(realms[k]||0)+1;});
console.log('境界分布', JSON.stringify(realms));
console.log('本族', clanLive(), '上限', popCap());
`;
new Function(code + harness)();
