const fs = require('fs');
const code = fs.readFileSync('I:/game/prototype/_extract.js', 'utf8');
const SHARED = { innerHTML: '', textContent: '', style: {}, dataset: {}, classList: { add() {}, remove() {} }, appendChild() {}, addEventListener() {}, remove() {}, querySelectorAll: () => [], setAttribute() {} };
const el = () => SHARED;
global.document = { getElementById: () => SHARED, addEventListener: () => {}, querySelectorAll: () => [], querySelector: () => el(), createElement: () => el(), body: { appendChild() {} } };
global.window = { scrollTo: () => {} };
let store = {};
global.localStorage = { getItem: k => k in store ? store[k] : null, setItem: (k, v) => store[k] = v, removeItem: k => delete store[k] };
new Function(code + `
// 1 门下行走
fresh();S.stones=5000;S.rep=30;S.fav={qingyun:70};
S.tripFac='qingyun';
const a=sendTrip('work');
console.log('当差:',JSON.stringify(a),'在外',S.trips.length,'派遣者标记',S.people.filter(p=>p.onTrip).length);
const b=sendTrip('study');console.log('求学:',b&&b.name,'在外',S.trips.length);
console.log('第三人:',sendTrip('work'),'(上限',tripCap(),')');
let st0=S.stones;
for(let i=0;i<5;i++){tripYear([]);tripYear([]);}
console.log('5年后 在外',S.trips.length,'灵石变化',S.stones-st0);
// 求学拿残页
fresh();S.rep=30;S.fav={bailu:70};S.tripFac='bailu';
for(let i=0;i<30;i++){S.trips=[];sendTrip('study');for(let j=0;j<6;j++)tripYear([]);}
console.log('30 次求学 得残页',S.pages);
// 2 灵田
fresh();S.ind={yao:3,kuang:0,zhi:0,wu:0,shu:0,biao:0,pu:0,cha:0,shi:0,ling:0,dan:0};
S.herb=0;
console.log('下种灵稻:',plantCrop('dao'),'再种:',plantCrop('cao'));
const notes=[];for(let i=0;i<3;i++){plotYear(notes);}
console.log('三年后 药材',S.herb,'记事',notes.join('/'));
S.plot=null;S.herb=0;plantCrop('guo');
for(let i=0;i<4;i++)plotYear(notes);
console.log('朱果四年 药材',S.herb,'灵石',S.stones);
// 3 族规
fresh();S.rep=40;
let hit=0,titles=[];
for(let i=0;i<200;i++){S.year=5+i*5;S.ruleY=0;M=null;if(ruleYear()){hit++;titles.push(M.title);M.opts[0].fn();M=null;}}
console.log('族规触发',hit,'/200','样本',titles.slice(0,5).join(','));
// 4 自创功法
fresh();S.stones=5000;S.pages=20;
console.log('参悟剑诀:',craftOwn('cjjian'),'攻击倍率',(function(){const p=head();S.own={};const a=bst(p).atk;S.own={cjjian:1};return (bst(p).atk/a).toFixed(3);})());
console.log('重复:',craftOwn('cjjian'),'残页',S.pages,'灵石',S.stones);
console.log('残页不足:',(function(){S.pages=0;return craftOwn('cjzhen');})());
// 5 送亲
fresh();S.fav={wangjia:50};S.stones=0;
const r=sendBride('wangjia');
console.log('送亲:',r&&r.name,'聘礼',r&&r.stone,'灵石',S.stones,'好感',favOf('wangjia'));
console.log('此人标记',S.people.filter(p=>p.out).map(p=>p.out).join(','));
console.log('好感不足:',(function(){S.fav={wangjia:10};return sendBride('wangjia');})());
// 6 渲染 + 存档
['home','people','ind','dao','map'].forEach(t=>{S.tab=t;try{render();console.log('页面',t,'OK');}catch(e){console.log('页面',t,'ERR',e.message);}});
save();const raw=localStorage.getItem(KEY);load();
console.log('读档后 trips/plot/pages/own/ruleY:',(S.trips||[]).length,S.plot,S.pages,JSON.stringify(S.own),S.ruleY);
fresh();ensureS();console.log('老档补字段:',S.trips.length,S.plot,S.pages,JSON.stringify(S.own),S.tripFac);
`)();
