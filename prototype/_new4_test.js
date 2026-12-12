const fs = require('fs');
const code = fs.readFileSync('I:/game/prototype/_extract.js', 'utf8');
const SHARED = { innerHTML: '', textContent: '', style: {}, dataset: {}, classList: { add() {}, remove() {} }, appendChild() {}, addEventListener() {}, remove() {}, querySelectorAll: () => [], setAttribute() {} };
const el = () => SHARED;
global.document = { getElementById: () => SHARED, addEventListener: () => {}, querySelectorAll: () => [], querySelector: () => el(), createElement: () => el(), body: { appendChild() {} } };
global.window = { scrollTo: () => {} };
let store = {};
global.localStorage = { getItem: k => k in store ? store[k] : null, setItem: (k, v) => store[k] = v, removeItem: k => delete store[k] };
new Function(code + `
// 家训
fresh(); const h=head();
S.stones=9999;
console.log('立尚武:', setPolicy('wu'), '| 重复:', setPolicy('wu'), '| 冷却改诗书:', setPolicy('wen'));
S.year+=11; S.stones=9999;
console.log('11年后改诗书:', setPolicy('wen'), '| 武力', effStr(h), '| 修炼倍率', (kOf(h)/kOf(Object.assign({},h))).toFixed(3));
S.policy='shang'; const eA=earnBreak().total; S.policy=''; const eB=earnBreak().total;
console.log('经商产业:', eB, '→', eA);
S.policy='xue'; const mo=S.people.find(p=>p.alive&&p.isSpouse)||S.people[1];
let b1=0; for(let i=0;i<80;i++) b1+=childOf(h,mo).blood;
S.policy=''; let b2=0; for(let i=0;i<80;i++) b2+=childOf(h,mo).blood;
console.log('重血脉 血脉均值:', (b1/80).toFixed(1), 'vs', (b2/80).toFixed(1));
// 客卿
fresh(); S.stones=5000; S.temple=1;
const g1=hireGuest();
console.log('客舍', guestCap(), '首聘', g1&&g1.n, g1&&realmName(g1.lv), '年俸', g1&&guestWage(g1), '产业加成', guestGain());
const withG=earnBreak().total; S.guests=[]; const noG=earnBreak().total;
console.log('有/无客卿 年入:', withG, noG);
// 客卿流失
fresh(); S.stones=3000; S.rep=30; hireGuest(); hireGuest();
tick(); console.log('一年后 客卿', S.guests.length, '灵石', S.stones);
S.stones=5; tick(); console.log('赤字后 客卿', S.guests.length);
// 兽潮三档
fresh(); S.rep=40; S.stones=20000;
for(let i=0;i<30;i++){S.people.forEach(p=>{p.realm=14;p.str=75;p.int=70;});S.year=16+(i+1)*8; const n=[]; tideYear(n); if(n.length)console.log('兽潮:',n[0]);}
// 渲染
['home','people','ind','dao','map'].forEach(t=>{S.tab=t;try{render();console.log('页面',t,'OK');}catch(e){console.log('页面',t,'ERR',e.message);}});
`)();
