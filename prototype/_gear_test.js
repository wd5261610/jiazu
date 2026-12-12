const fs = require('fs');
const code = fs.readFileSync('I:/game/prototype/_extract.js', 'utf8');
const SHARED = { innerHTML: '', textContent: '', style: {}, dataset: {}, classList: { add() {}, remove() {} }, appendChild() {}, addEventListener() {}, remove() {}, querySelectorAll: () => [], setAttribute() {} };
const el = () => SHARED;
global.document = { getElementById: () => SHARED, addEventListener: () => {}, querySelectorAll: () => [], querySelector: () => el(), createElement: () => el(), body: { appendChild() {} } };
global.window = { scrollTo: () => {} };
let store = {};
global.localStorage = { getItem: k => k in store ? store[k] : null, setItem: (k, v) => store[k] = v, removeItem: k => delete store[k] };
const body = `
fresh(); S.stones=20000; S.mine=200;
const h=head();
const a0=bst(h).atk, h0=bst(h).hp;
const r=forgeGear(1);
console.log('铸凡器:', r && r.it && r.it.n, '持有者', r && r.who, '库中', S.gear.length);
console.log('家主攻击', a0, '→', bst(h).atk, '血', h0, '→', bst(h).hp);
// 连续铸造给不同人（先把家主已有装备给别人不行，测 autoGive 到无人处）
let fails=0, i=0;
for(;i<20;i++){ const x=forgeGear(2); if(x==='fail'||x==='mine'||x==='poor'){ fails++; if(S.mine<20)break; } }
console.log('再铸 20 次 结果件数', S.gear.length, '在身', S.gear.filter(g=>g.pid).length, '失败', fails);
console.log('每人一件?', S.people.filter(p=>p.alive&&!p.isSpouse&&ageOf(p)>=12).length, '人 /', S.gear.filter(g=>g.pid).length, '在身');
// 重新分配
const n=rebalanceGear();
console.log('重新分配', n, '件');
const top=S.people.filter(p=>p.alive&&!p.isSpouse&&ageOf(p)>=12).sort((a,b)=>bst(b).hp*bst(b).atk-bst(a).hp*bst(a).atk)[0];
console.log('最强', top.name, '持', gearOf(top.id)&&gearOf(top.id).n);
// 死亡释放
const g0=S.gear.find(g=>g.pid);
const owner=byId(g0.pid);
bury(owner);
console.log('身故后该器 pid', g0.pid, '（应为 null）');
// 灵根装备收益
fresh(); S.stones=99999; S.mine=999;
for(let i=0;i<6;i++)forgeGear(3);
const p2=head();
console.log('宝器 6 次在身', S.gear.filter(g=>g.pid).length, '家主攻', bst(p2).atk, '暴击', bst(p2).crit.toFixed(3));
// 渲染
['home','people','ind','dao','map'].forEach(t=>{S.tab=t;try{render();console.log('页面',t,'OK');}catch(e){console.log('页面',t,'ERR',e.message);}});
S.tab='dao';render();
console.log('道页含器库:', /器库 · 随身法器/.test(document.getElementById('app').innerHTML));
// 读档
save(); load(); console.log('读档 gear 件数', (S.gear||[]).length, '在身', (S.gear||[]).filter(g=>g.pid).length);
fresh(); ensureS(); console.log('老档补 gear:', Array.isArray(S.gear), S.gear.length);
`;
new Function(code + body)();
