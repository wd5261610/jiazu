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
/* 1. 拍卖会每十年开一场 */
let opens=0;
for(let i=0;i<21;i++){ tick(); if(M){const o=M.opts[0];M=null;o.fn();} if(aucOpen())opens++; }
console.log('21年内开拍次数:', opens, '当前年', S.year, '本届拍品', S.auc&&S.auc.items.map(i=>i.n).join('/'));
console.log('已散场年份 aucOpen:', aucOpen());

/* 2. 竞拍：成功扣钱、失败只扣一成定金，物品不能重复拍 */
(function(){
  S.year=20; S.auc={y:20,items:[{k:'guyuan',n:'固元丹 ×5',price:200,interest:20,sold:false},
                                 {k:'relic',n:'古族器残样',price:700,interest:70,sold:false}]};
  S.stones=10000; S.rep=90;
  const p0=S.stones, g0=S.pills.guyuan||0;
  let r=bidAuction(0);
  console.log('竞拍固元丹:', JSON.stringify(r), '石', p0, '→', S.stones, '固元丹', g0, '→', S.pills.guyuan);
  console.log('重复拍同一件:', bidAuction(0));
  let ok=0, fail=0;
  for(let i=0;i<40;i++){const x=bidAuction(1); if(x&&x.ok)ok++; else if(x&&x.cost)fail++;}
  console.log('族器残样 40 次竞拍：成功', ok, '失败', fail, '族器数', Object.keys(S.relics||{}).length);
  console.log('无钱竞拍:', (function(){S.stones=0;return bidAuction(1);})());
})();

/* 3. 秘境：三年一次、成功得资源、失败伤人 */
(function(){
  S.year=30; S.srY=0; S.stones=0;S.herb=0;S.mine=0;
  const a=exploreRealm('luoxia');
  console.log('首次探秘境:', a.txt||a);
  const b=exploreRealm('luoxia');
  console.log('同年再探（应 wait）:', b);
  S.year=33;
  let win=0,lose=0,err=0;
  for(let i=0;i<50;i++){
    S.srY=0;
    try{ const r=exploreRealm('taixu'); if(r&&r.ok)win++; else if(r&&r.who)lose++; }
    catch(e){err++;console.log('✗ '+e.message);}
  }
  console.log('太虚剑冢 50 次：得手', win, '折损', lose, '异常', err);
  console.log('不存在秘境:', exploreRealm('xxx'));
})();

/* 4. 页面与存档 */
S.tab='map';
console.log('地图页渲染长度:', viewMap().length, '含拍卖会:', viewMap().indexOf('拍卖会')>0, '含秘境:', viewMap().indexOf('秘境')>0);
const s=JSON.stringify(S);S=JSON.parse(s);ensureS();
console.log('读档后 aucOpen:', aucOpen(), '拍品数', S.auc?S.auc.items.length:0);
console.log('读档后地图渲染:', (function(){try{return viewMap().length>500;}catch(e){return 'ERR '+e.message;}})());
`;
new Function(code + harness)();
