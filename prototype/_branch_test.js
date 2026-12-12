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
fresh();S.stones=30000;S.rep=50;
/* 1. 支脉声势增长 */
S.splitN=3;
let p0=branchPower();
for(let i=0;i<20;i++)branchYear();
console.log('3 支分家 20 年声势:', p0, '→', branchPower(), '本家声势', clanPower());
/* 2. 争位事件：触发条件与三分支 */
S.splitN=4; S.branchP=clanPower()*1.5; S.stones=30000;
let got=false;
for(let i=0;i<200&&!got;i++){ M=null; if(branchChallenge())got=true; }
console.log('争位触发:', got, '标题', M&&M.title);
console.log('选项:', M?M.opts.map(o=>o.l).join(' / '):'-');
/* 安抚分支 */
if(M){ S.branchP=clanPower()*1.5; const b0=branchPower(); const s0=S.stones; M.opts[0].fn(); M=null;
  console.log('安抚后 声势', b0, '→', branchPower(), '灵石 -', s0-S.stones, '支数', S.splitN); }
/* 比试分支：把胜率压到极低，验证让位 */
if(M===null){
  S.splitN=4; S.branchP=clanPower()*40; S.stones=30000;
  for(let i=0;i<400;i++){ M=null; if(branchChallenge())break; }
  const old=S.headId;
  M.opts[1].fn(); M=null;
  console.log('比试落败后 家主是否换人:', S.headId!==old, '新家主', head()&&head().name, '族史含被逼退', (S.chronicle||[]).some(c=>c.how==='被支房逼退'));
}
/* 3. 族学小比 */
fresh();S.stones=5000;S.xue=2;
// 造四个蒙童
for(let i=0;i<4;i++){const c=newPerson({name:'',gen:2,birth:S.year-8,talent:50+i*5,int:50,realm:1});S.people.push(c);}
const kidsBefore=S.people.filter(p=>p.alive&&ageOf(p)<16).map(p=>p.name+':'+p.talent);
console.log('小比前 蒙童', kidsBefore.join(', '));
const r=xueMeet();
console.log('小比:', r&&r.txt);
console.log('小比后 蒙童', S.people.filter(p=>p.alive&&ageOf(p)<16).map(p=>p.name+':'+p.talent+'/智'+p.int).join(', '));
console.log('同年再开:', xueMeet());
/* 4. 九州纪事 */
fresh();
let wc=0;
for(let i=0;i<80;i++){ const t=worldYear(); if(t)wc++; }
console.log('80 年内世界事件:', wc, '条，样本:', (S.world||[]).slice(0,2).map(w=>'第'+w.y+'年 '+w.t).join(' | '));
console.log('势力声势样本:', JSON.stringify(S.fpow).slice(0,80));
/* 5. 页面渲染 */
S.splitN=2;S.chronicle=S.chronicle||[];S.xue=1;
['home','people','map','ind','dao'].forEach(function(t){ S.tab=t; try{render();console.log('页面',t,'OK');}catch(e){console.log('页面',t,'ERR',e.message);} });
const s=JSON.stringify(S);S=JSON.parse(s);ensureS();
console.log('读档后 branchP/xueY/world/fpow:', S.branchP, S.xueY, S.world.length, Object.keys(S.fpow).length);
delete S.branchP;delete S.xueY;delete S.world;delete S.fpow;ensureS();
console.log('老档补字段:', S.branchP, S.xueY, JSON.stringify(S.world), JSON.stringify(S.fpow));
`;
new Function(code + harness)();
