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
fresh();S.stones=30000;S.herb=500;S.mine=100;S.rep=60;
/* 名额 */
console.log('声望60 名额', veinCap(), '已占', veinCount());
/* 夺脉：桩掉 startBattle 直接胜 */
const calls=[];
startBattle=function(cfg){ calls.push({place:cfg.place,n:cfg.foes.length,lv:cfg.foes[0].lv}); BT={team:[]}; cfg.onEnd(true); };
veinTake('quan'); veinTake('tian');
console.log('夺两处:', calls.map(c=>c.place+'(守军'+c.lv+')').join(' / '), '已占', veinCount());
console.log('据点年入:', JSON.stringify(veinIncome()));
/* 名额上限：声望低时只能占 2 处 */
S.rep=0;
veinTake('kuang');
console.log('声望0 再夺（应被名额拦住）: 已占', veinCount(), '上限', veinCap());
/* 年度分红 */
S.stones=0;S.herb=0;S.mine=0;
let notes=[]; veinYear(notes);
console.log('一年分红: 石', S.stones, '药', S.herb, '矿', S.mine, '记事', notes.length);
/* 被夺：高境界守得住 */
S.rep=0;
for(let i=0;i<300;i++){ S.veins={quan:1}; S.people.forEach(p=>p.realm=Math.max(p.realm,25)); veinYear([]); }
console.log('境界25 守 300 年仍占:', !!S.veins.quan);
/* 低境界会被夺 */
let lost=0;
for(let i=0;i<300;i++){ S.veins={huo:1}; S.people.forEach(p=>{if(p.realm>1)p.realm=1;}); S.people[0].realm=3; veinYear([]); if(!S.veins.huo)lost++; }
console.log('境界3 守火山地脉 300 年，失守次数:', lost);
/* 页面 + 存档 */
S.veins={quan:1,tian:1};S.tab='map';
const html=viewMap();
console.log('地图页含灵脉:', html.indexOf('灵脉据点')>0, '长度', html.length);
const s=JSON.stringify(S);S=JSON.parse(s);ensureS();
console.log('读档后已占', veinCount(), '地图渲染', (function(){try{return viewMap().length>600;}catch(e){return 'ERR '+e.message;}})());
delete S.veins; ensureS(); console.log('老档补 veins:', JSON.stringify(S.veins));
`;
new Function(code + harness)();
