const fs = require('fs');
const code = fs.readFileSync('I:/game/prototype/_extract.js', 'utf8');
const el = () => ({
  innerHTML: '', textContent: '', style: {}, dataset: {}, value: '',
  classList: { add() {}, remove() {} }, appendChild() {}, addEventListener() {}, remove() {},
  querySelectorAll: () => [], setAttribute() {}, focus() {}, select() {}
});
const boxes = {};
global.document = {
  getElementById: (id) => (boxes[id] = boxes[id] || el()),
  addEventListener: (t, fn) => { if (t === 'click') globalThis.__handler = fn; },
  querySelectorAll: () => [], querySelector: () => el(), createElement: () => el(),
  execCommand: () => true,
  body: { appendChild() {}, classList: { add() {}, remove() {} } }
};
global.window = { scrollTo: () => {} };
let store = {};
global.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = v; }, removeItem: k => { delete store[k]; } };
global.setTimeout = () => 0;
global.clearTimeout = () => {};
global.btoa = (s) => Buffer.from(s, 'binary').toString('base64');
global.atob = (s) => Buffer.from(s, 'base64').toString('binary');

const harness = `
fresh();
for(let i=0;i<30;i++){ if(S.dead)break; tick(); if(M){const o=M.opts[0];M=null;o.fn();} }
S.stones=20000;S.mine=200;S.luck=5000;
const errs=[];
function fire(act,key){
  const ds={act:act};
  if(key!==undefined){ ds.k=key; ds.n=key; ds.i=key; ds.t=key; ds.id=key; ds.tab=key; }
  const t={dataset:ds,tagName:'BUTTON',closest:()=>({dataset:ds})};
  try{ globalThis.__handler({target:t}); }catch(e){ errs.push(act+' :: '+e.message); }
}

/* 1. fmt 缩写 */
const f=[0,999,9999,12345,123456,98765432,123456789];
const fo=f.map(fmt).join(' | ');

/* 2. 连过 5 年：应推进 5 年且不残留弹窗 */
const y0=S.year; fire('tick5'); const d5=S.year-y0;

/* 3. 族谱折叠：收起时不渲染细节卡，展开后有世子卡 */
S.tab='people';S.fold={gov:0};
let html=viewPeople();
const foldedHasHeir=/世子 · 立储/.test(html);
S.fold={gov:1};html=viewPeople();
const openHasHeir=/世子 · 立储/.test(html);

/* 4. 排序/筛选 */
S.pSort='tal';S.pOnly=0;const h1=viewPeople();
S.pSort='gen';S.pOnly=1;const h2=viewPeople();
const sortOK=/只看在世/.test(h1)&&/只看在世/.test(h2);

/* 5. 族器淬炼 */
for(let i=0;i<4;i++)fire('gear',2);
const g0=bestGearOnBody();
let upLog='';
if(g0){const b=g0.up||0;fire('upgear');upLog=(b)+' -> '+(g0.up||0);}else{upLog='无器'}

/* 6. 存档码往返 */
SAVECODE=packSave();
const len=SAVECODE.length;
const ySave=S.year, stonesSave=S.stones;
S.year=1;S.stones=1;
if(typeof document.getElementById('loadbox')==='object')document.getElementById('loadbox').value=SAVECODE;
fire('saveimp');
const back=(S.year===ySave&&S.stones===stonesSave);
const bad=importSave('乱码abc');

/* 7. 淬炼加成生效（取持器者本人） */
let upFx='无器';
if(g0&&g0.pid){
  const holder=byId(g0.pid);
  g0.up=0;const a=bst(holder);g0.up=9;const b=bst(holder);upFx=a.atk+' -> '+b.atk;
}

console.log('fmt: '+fo);
console.log('连过5年 推进 '+d5+' 年，当前第 '+S.year+' 年');
console.log('折叠收起含世子卡 '+foldedHasHeir+' / 展开含 '+openHasHeir+'（期望 false/true）');
console.log('排序筛选渲染 '+sortOK);
console.log('淬炼 '+upLog);
console.log('存档码长 '+len+'，往返还原 '+back+'，坏码拒绝 '+(bad===false));
console.log('器库淬炼行 '+/淬炼/.test(viewDao()));
console.log('淬炼属性 攻 '+upFx);
console.log('异常 '+errs.length);errs.forEach(e=>console.log(' ✗ '+e));
`;
new Function(code + harness)();
