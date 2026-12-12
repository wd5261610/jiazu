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
fresh();S.stones=20000;S.herb=500;S.mine=200;S.contrib=3000;S.rep=60;
/* 1. 未入宗门不能领差事 / 学功法 */
console.log('未入宗领差事:', doQuest('xun'), '未入宗学功法:', learnGong('yin'));
S.sect=2;
head().realm=20;
/* 2. 差事：每年一件，境界不足被拒 */
console.log('境界不足领诛魔:', doQuest('mo'));
const r1=doQuest('xun');
console.log('领巡山:', r1.txt);
console.log('同年再领:', doQuest('xun'));
S.year++;
/* 3. 差事 100 次胜率 */
let win=0,fail=0;
for(let i=0;i<100;i++){ S.questY=0; const r=doQuest('yao'); if(r&&r.ok)win++; else fail++; }
console.log('除妖 100 次：成', win, '败', fail, '贡献', S.contrib);
/* 4. 功法：学一部，kOf/def/atk/寿元变化 */
S.contrib=5000;
const h=head();
const k0=kOf(h), d0=bst(h).def, a0=bst(h).atk, l0=lifeOf(h);
console.log('学引气诀:', learnGong('yin'), 'kOf', k0.toFixed(3), '→', kOf(h).toFixed(3));
console.log('学金刚经:', learnGong('jing'), 'def', d0, '→', bst(h).def);
console.log('学御剑术:', learnGong('yu'), 'atk', a0, '→', bst(h).atk);
console.log('学生长经:', learnGong('chang'), '寿元', l0, '→', lifeOf(h));
console.log('重复学:', learnGong('yin'));
console.log('贡献不足:', (function(){S.contrib=0;return learnGong('taixu');})());

/* 5. 大比：只在年份可登擂 */
S.year=20;
console.log('非大比年登擂:', joinDabi());
S.year=25;
const d1=joinDabi();
console.log('大比结果:', d1.txt);
console.log('同年再比:', joinDabi());
let ranks={};
for(let i=0;i<200;i++){ S.year=5*(i+1); S.dabiY=0; const r=joinDabi(); ranks[r.rank]=(ranks[r.rank]||0)+1; }
console.log('200 届名次分布:', JSON.stringify(ranks));

/* 6. 联姻结盟 */
S.stones=20000;S.rep=80;S.year=40;
for(let i=0;i<40;i++){ tick(); if(M){const o=M.opts[0];M=null;o.fn();} }
setFav('liushi',100);
S.people.forEach(p=>{p.realm=Math.max(p.realm,10);});
const sp=marryFaction('liushi');
console.log('好感100联姻:', sp&&sp.name?sp.name:sp, '同盟:', !!(S.ally&&S.ally.liushi), '好感', favOf('liushi'));
setFav('liushi',30);
const before={h:S.herb,m:S.mine};
const list=allyYear();
console.log('同盟年度:', list.join('；'), '药材+', S.herb-before.h, '矿+', S.mine-before.m, '好感回升至', favOf('liushi'));

/* 7. 页面渲染 */
['home','people','map','ind','dao'].forEach(function(t){ S.tab=t; try{render();console.log('页面',t,'OK');}catch(e){console.log('页面',t,'ERR',e.message);} });
const s=JSON.stringify(S);S=JSON.parse(s);ensureS();
console.log('读档后 gong/ally/questY/dabiY:', Object.keys(S.gong).length, Object.keys(S.ally).length, S.questY, S.dabiY);
delete S.gong;delete S.ally;ensureS();
console.log('老档补字段:', JSON.stringify(S.gong), JSON.stringify(S.ally), S.questY, S.dabiY);
`;
new Function(code + harness)();
