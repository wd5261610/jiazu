const fs = require('fs');
const code = fs.readFileSync('I:/game/prototype/_extract.js', 'utf8');
const el = () => ({ innerHTML: '', textContent: '', style: {}, classList: { add() {}, remove() {} }, appendChild() {}, addEventListener() {}, remove() {}, querySelectorAll: () => [], setAttribute() {} });
global.document = { getElementById: () => el(), addEventListener: () => {}, querySelectorAll: () => [], querySelector: () => el(), createElement: () => el(), body: { appendChild() {}, classList: { add() {}, remove() {} } } };
global.window = { scrollTo: () => {} };
let store = {};
global.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = v; }, removeItem: k => { delete store[k]; } };
const harness = `
fresh();
for(let i=0;i<200;i++){ if(S.dead)break; tick(); if(M){const o=M.opts[0];M=null;o.fn();} }
const live=S.people.filter(p=>p.alive);
console.log('年', S.year, '活', live.length, '死', S.people.filter(p=>!p.alive&&!p.split).length);
const rows=live.map(p=>ageOf(p)+'/'+lifeOf(p)+'/'+p.realm).sort((a,b)=>b.split('/')[0]-a.split('/')[0]).slice(0,10);
console.log('年龄/寿元/境界 前十:', rows.join('  '));
console.log('超过寿元的:', live.filter(p=>ageOf(p)>lifeOf(p)).length);
console.log('接近寿元(>85%):', live.filter(p=>ageOf(p)>lifeOf(p)*0.85&&ageOf(p)<=lifeOf(p)).length);
`;
new Function(code + harness)();
