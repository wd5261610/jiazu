const fs = require('fs');
const code = fs.readFileSync('I:/game/prototype/_extract.js', 'utf8');
const el = () => ({ innerHTML: '', textContent: '', style: {}, classList: { add() {}, remove() {} }, appendChild() {}, addEventListener() {}, remove() {}, querySelectorAll: () => [], setAttribute() {}, dataset: {} });
global.document = { getElementById: () => el(), addEventListener: () => {}, querySelectorAll: () => [], querySelector: () => el(), createElement: () => el(), body: { appendChild() {}, classList: { add() {}, remove() {} } } };
global.window = { scrollTo: () => {} };
let store = {};
global.store = store;
global.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = v; }, removeItem: k => { delete store[k]; } };
process.on('uncaughtException', e => console.log('UNCAUGHT', e.message));
const harness = `
fresh();
for(let i=0;i<80;i++){if(S.dead)break;tick();if(M){M=null;}}
// 造一个老版本存档：把新系统字段全删掉
const old=JSON.parse(JSON.stringify(S));
['autoMarry','wedY','talis','taliBoost','puppets','tower','towerY','pillUsedY','pillSoldY','pillSoldSt'].forEach(k=>delete old[k]);
old.ind={yao:0,kuang:0,wu:0,shu:0,dan:0};
store['xuemail_v1']=JSON.stringify(old);
// 找 KEY
const kk=Object.keys(store)[0];
console.log('== 老存档迁移 ==');
const ok=load();
console.log('读取成功', ok, 'autoMarry', JSON.stringify(S.autoMarry), 'talis', JSON.stringify(S.talis), 'puppets', JSON.stringify(S.puppets), 'tower', S.tower);
console.log('== 老存档里点新按钮 ==');
S.stones=100000;S.mine=200;S.herb=300;
try{const r=makePuppet();console.log('造傀儡', r, '数量', S.puppets.length);}catch(e){console.log('造傀儡 ERR', e.message);}
try{doTali('po');console.log('画符 po', S.talis.po);}catch(e){console.log('画符 ERR', e.message);}
try{S.talis.ju=1;useJuTali();console.log('悬符 taliBoost', S.taliBoost);}catch(e){console.log('悬符 ERR', e.message);}
try{S.talis={po:1,jin:1,ju:0};S.tower=44;S.towerY=0;challengeTower();console.log('塔45层 BT', !!BT, '强度', towerScale().toFixed(2), '守关', realmName(towerFoeLv()));BT.team=[cbtOf(head())];bEnd(true);console.log('通塔后', S.tower, '灵石', S.stones);}catch(e){console.log('塔 ERR', e.message);}
BT=null;
try{S.autoMarry={on:1,budget:300,prefer:'cost'};const n=autoWed();console.log('自动议亲', n, '对');}catch(e){console.log('议亲 ERR', e.message);}
try{console.log('产业项数', IND.length, '坊市需祠堂', IND.find(x=>x.k==='shi').need, '维护', indUpkeep());}catch(e){console.log('产业 ERR', e.message);}
console.log('== 渲染 ==');
let err=0;['home','people','ind','dao'].forEach(t=>{try{S.tab=t;const r=render();}catch(e){console.log(t,'ERR',e.message);err++;}});
console.log('渲染错误', err);
`;
new Function(code + harness)();
