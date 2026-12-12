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
fresh();S.stones=200000;S.mine=400;S.herb=900;
const h=head();
/* 1. 阵法：建造、升级、成本 */
const k0=kOf(h), d0=bst(h).def;
const c1=formCost('ju');
const r1=buildForm('ju');
console.log('聚灵阵 1 级，花费', c1.stones+'石/'+c1.mine+'矿', '剩余', S.stones+'石/'+S.mine+'矿', 'kOf', k0.toFixed(3), '→', kOf(h).toFixed(3));
buildForm('jin');buildForm('jin');
console.log('金刚阵 2 级，def', d0, '→', bst(h).def);
for(let i=0;i<4;i++)buildForm('ju');
console.log('聚灵阵堆到 5 级后再建:', buildForm('ju'), '总级数', formTotal(), '年维护', formUpkeep());
S.mine=0;
console.log('矿料不足建诛仙阵:', buildForm('sha'));
buildForm('sha'); // 矿料 0 应失败
/* 2. 诛仙阵先手削血 */
S.mine=999; buildForm('sha');
BT=null;
startBattle({place:'测试',foes:mkFoes('rogue',10,2)});
console.log('开战诛仙阵:', BT.lines[0], '敌血比', (BT.foes[0].hp/BT.foes[0].maxhp).toFixed(2));
BT=null;
/* 3. 阵法维护：钱够扣钱，钱不够降级 */
S.stones=1000;
const n1=[]; const paid=formYear(n1);
console.log('维护支付:', paid, '记事', n1.length, '余石', S.stones);
S.stones=0;
const n2=[]; formYear(n2);
console.log('无钱维护:', n2.join('；'), '总级数', formTotal());

/* 4. 族学 */
S.stones=5000;
const xc=xueCost();
console.log('族学一级价', xc, '建成', buildXue());
const kid=S.people.find(p=>p.alive&&!p.isSpouse&&ageOf(p)<16)||head();
kid.birth=S.year-8; kid.talent=40; kid.xb=0;
const t0=kid.talent;
for(let i=0;i<30;i++)xueYear();
console.log('蒙童「'+kid.name+'」天资', t0, '→', kid.talent, '（族学 '+xueLv()+' 级）');

/* 5. 分家回奉与召回 */
S.splitN=3; S.stones=5000;
let trib=0; for(let i=0;i<20;i++)trib+=branchTribute();
console.log('3 支分家 20 年回奉均值', Math.round(trib/20));
const n0=clanLive();
const p1=recallBranch();
console.log('召回:', p1&&p1.name, '分家剩', S.splitN, '本族', n0, '→', clanLive());
S.splitN=0;
console.log('无分家召回:', recallBranch());

/* 6. 夺位 */
S.year=80;
S.people.forEach(p=>{p.alive=true;});
const hh=head(); hh.birth=S.year-70;  // 家主 70 岁
const cand=S.people.filter(p=>p.alive&&!p.isSpouse&&p!==hh)[0];
cand.birth=S.year-25; cand.talent=95; cand.blood=90; cand.root='单灵根';
let got=false;
for(let i=0;i<400&&!got;i++){ M=null; if(usurpCheck())got=true; }
console.log('夺位触发:', got, '标题', M&&M.title, '选项数', M&&M.opts.length);
if(M){
  const oldHead=S.headId;
  M.opts[0].fn(); M=null;
  console.log('让位后家主变更:', oldHead!==S.headId, '新家主', head().name);
}
`;
new Function(code + harness)();
