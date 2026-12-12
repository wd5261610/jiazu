const fs = require('fs');
const code = fs.readFileSync('I:/game/prototype/_extract.js', 'utf8');
const el = () => ({
  innerHTML: '', textContent: '', style: {}, dataset: {},
  classList: { add() {}, remove() {} }, appendChild() {}, addEventListener() {}, remove() {},
  querySelectorAll: () => [], setAttribute() {}
});
global.document = {
  getElementById: () => el(),
  addEventListener: (t, fn) => { if (t === 'click') globalThis.__handler = fn; },
  querySelectorAll: () => [], querySelector: () => el(), createElement: () => el(),
  body: { appendChild() {}, classList: { add() {}, remove() {} } }
};
global.window = { scrollTo: () => {} };
let store = {};
global.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = v; }, removeItem: k => { delete store[k]; } };
global.setTimeout = () => 0;
global.clearTimeout = () => {};

const harness = `
fresh();S.stones=20000;S.rep=40;
/* 1. 族望初始与成长 */
console.log('初始 族望', sysLv(), '点数', sysScore(), '下一级', sysNext());
const h0=head();
console.log('初始家主 reignFrom', h0.reignFrom, 'maxRealm', h0.maxRealm);
/* 2. 跑 150 年，看族史与族望 */
let n=0;
for(let i=0;i<150;i++){ tick(); if(M){const o=M.opts[0];M=null;o.fn();} if(BT){BT=null;} n++; }
console.log('150 年后 族望', sysLv(), '点数', sysScore(), '添丁', S.totalBirths, '峰值', S.peakPop, '族史条数', (S.chronicle||[]).length);
console.log('族史样本:', JSON.stringify((S.chronicle||[]).slice(0,3)));
const sum=(S.chronicle||[]).reduce((a,c)=>a+Math.max(0,c.to-c.from),0);
console.log('族史年数合计', sum, '当前第', S.year, '年');
/* 3. 族史页与家页渲染 */
S.tab='people';let ph='';
try{ph=viewPeople();}catch(e){ph='ERR '+e.message;}
console.log('族谱页含族史:', ph.indexOf('族史 · 历代家主')>0);
S.tab='home';let hh='';
try{hh=viewHome();}catch(e){hh='ERR '+e.message;}
console.log('家页含族望:', hh.indexOf('族望')>0);
/* 4. 族望对破境与血脉的加成 */
fresh();
const lv0=sysLv();
S.totalBirths=600;S.ascendN=2;S.rep=60;S.peakPop=50;
console.log('刷满后 族望', sysLv(), '点数', sysScore());
const fa=S.people[0], mo=byId(fa.spouse);
const kid=childOf(fa,mo);
console.log('新生儿血脉(族望', sysLv(), ')', kid.blood);
S.totalBirths=0;S.ascendN=0;S.rep=0;S.peakPop=0;
const kid2=childOf(fa,mo);
console.log('新生儿血脉(族望', sysLv(), ')', kid2.blood);
/* 5. 存档 */
S.chronicle=S.chronicle||[];
const s=JSON.stringify(S);S=JSON.parse(s);ensureS();
console.log('读档后 族史', S.chronicle.length, 'peakPop', S.peakPop, 'totalBirths', S.totalBirths);
delete S.chronicle;delete S.peakPop;delete S.totalBirths;ensureS();
console.log('老档补字段:', JSON.stringify(S.chronicle), S.peakPop, S.totalBirths);
`;
new Function(code + harness)();
