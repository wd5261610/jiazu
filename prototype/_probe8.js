const fs = require('fs');
const code = fs.readFileSync('I:/game/prototype/_extract.js', 'utf8');
const SHARED = { innerHTML: '', textContent: '', style: {}, dataset: {}, classList: { add() {}, remove() {} }, appendChild() {}, addEventListener() {}, remove() {}, querySelectorAll: () => [], setAttribute() {} };
const el = () => SHARED;
global.document = { getElementById: () => SHARED, addEventListener: () => {}, querySelectorAll: () => [], querySelector: () => el(), createElement: () => el(), body: { appendChild() {} } };
global.window = { scrollTo: () => {} };
let store = {};
global.localStorage = { getItem: k => k in store ? store[k] : null, setItem: (k, v) => store[k] = v, removeItem: k => delete store[k] };
new Function(code + `
fresh();
for(let i=0;i<40;i++){ tick(); if(M)M=null; if(BT)BT=null; }
console.log('40年后 人',clanLive(),'可遣',tripPool().length);
S.fav={qingyun:70};S.tripFac='qingyun';S.stones=8000;
const a=sendTrip('work');
console.log('当差',JSON.stringify(a),'在外',S.trips.length);
const b=sendTrip('study');
console.log('求学',b&&b.name,'在外',S.trips.length);
const st0=S.stones;
for(let i=0;i<12;i++){ tripYear([]); }
console.log('12年后 在外',S.trips.length,'灵石',S.stones-st0,'pages',S.pages,'rep',S.rep);
console.log('onTrip 残留',S.people.filter(p=>p.onTrip).length);
// 送亲
let ok=0,tot=0;
for(let i=0;i<10;i++){
  const pool=S.people.filter(p=>p.alive&&!p.isSpouse&&canMarry(p)&&ageOf(p)>=16);
  tot+=pool.length;
  const r=sendBride('wangjia');
  if(r&&r.name)ok++;
}
console.log('送亲成功',ok,'/10 未婚人数合计',tot,'族中人数',clanLive());
// 族规
let hit=0,T=[];
for(let i=0;i<60;i++){S.year=5+i*5;S.ruleY=0;M=null;if(ruleYear()){hit++;T.push(M.title);M.opts[0].fn();M=null;}}
console.log('族规 60 次', hit, T.slice(0,6).join(','));
// 残页功法
S.pages=20;S.stones=9999;
OWN_GONG.forEach(g=>{console.log(craftOwn(g.k));});
console.log('own',JSON.stringify(S.own),'残页',S.pages);
// 渲染
['home','people','ind','dao','map'].forEach(t=>{S.tab=t;try{render();console.log('页面',t,'OK');}catch(e){console.log('页面',t,'ERR',e.message);}});
`)();
