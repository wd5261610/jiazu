const fs = require('fs');
const code = fs.readFileSync('I:/game/prototype/_extract.js', 'utf8');
let html = '';
const el = () => ({ innerHTML: '', set innerHTML(v){html=v;}, get innerHTML(){return html;}, textContent: '', style: {}, classList: { add() {}, remove() {} }, appendChild() {}, addEventListener() {}, remove() {}, querySelectorAll: () => [], setAttribute() {} });
global.document = { getElementById: () => el(), addEventListener: () => {}, querySelectorAll: () => [], querySelector: () => el(), createElement: () => el(), body: { appendChild() {}, classList: { add() {}, remove() {} } } };
global.window = { scrollTo: () => {} };
let store = {};
global.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = v; }, removeItem: k => { delete store[k]; } };
const harness = `
fresh();
for(let i=0;i<70;i++){ if(S.dead)break; tick(); if(M){const o=M.opts[0];M=null;o.fn();} }
const h=head(); h.realm=18;
BT=null;
// 造 5v5
startBattle({place:'测试',intro:'测试',foes:mkFoes('peer',16,5),onEnd:function(w){return w?'WIN':'LOSE';}});
const out=[];
out.push('BT.max = '+BT.max+' 默认勾选 '+BT.pick.length);
// 补满 5 人
BT.roster.slice(0,5).forEach(p=>{if(BT.pick.indexOf(p.id)<0&&BT.pick.length<BT.max)BT.pick.push(p.id);});
out.push('勾选后 '+BT.pick.length);
btGo();
out.push('我方 '+BT.team.length+' 人，敌方 '+BT.foes.length+' 人');
// 同步跑完
let n=0;
while(!BT.done && n<4000){ clearTimeout(BT.timer); bstep(); n++; }
out.push('回合数 '+BT.round+' 结果 '+BT.sum+' 完成 '+BT.done);
out.push('我方存活 '+BT.team.filter(c=>c.hp>0).length+' 敌方存活 '+BT.foes.filter(c=>c.hp>0).length);
out.push('战报条数 '+BT.lines.length);
out.forEach(l=>console.log(l));
`;
global.setTimeout = (fn)=>{return 0;};
global.clearTimeout = ()=>{};
new Function(code + harness)();
