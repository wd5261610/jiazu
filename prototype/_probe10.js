const fs = require('fs');
const code = fs.readFileSync('I:/game/prototype/_extract.js', 'utf8');
const SHARED = { innerHTML: '', textContent: '', style: {}, dataset: {}, classList: { add() {}, remove() {} }, appendChild() {}, addEventListener() {}, remove() {}, querySelectorAll: () => [], setAttribute() {} };
const el = () => SHARED;
global.document = { getElementById: () => SHARED, addEventListener: () => {}, querySelectorAll: () => [], querySelector: () => el(), createElement: () => el(), body: { appendChild() {} } };
global.window = { scrollTo: () => {} };
let store = {};
global.localStorage = { getItem: k => k in store ? store[k] : null, setItem: (k, v) => store[k] = v, removeItem: k => delete store[k] };
const body = `
// 族规：随年份自然触发
fresh(); S.rep=50;
let rules={}, n=0;
for(let i=0;i<200;i++){
  tick();
  if(M){ if(M.opts.length===3 && /忤逆|私通|盗卖/.test(M.title)){ rules[M.title]=(rules[M.title]||0)+1; n++; } M.opts[0].fn(); M=null; }
  if(BT)BT=null;
}
console.log('200年族规触发', n, JSON.stringify(rules), '人口', clanLive());
// 送亲
fresh(); for(let i=0;i<40;i++){ tick(); if(M){M.opts[0].fn();M=null;} if(BT)BT=null; }
setFav('wangjia',55); S.stones=0;
let ok=0, st=0;
for(let i=0;i<6;i++){ const r=sendBride('wangjia'); if(r&&r.name)ok++; if(r&&r.stone)st+=r.stone; }
console.log('送亲成功', ok, '/6 聘礼合计', st, '好感', favOf('wangjia'), '灵石', S.stones, '人数', clanLive());
console.log('族谱 out 标记', S.people.filter(function(p){return p.out;}).length);
// 门下行走
fresh(); for(let i=0;i<30;i++){ tick(); if(M){M.opts[0].fn();M=null;} if(BT)BT=null; }
setFav('qingyun',60); S.tripFac='qingyun';
const s0=sendTrip('work'), s1=sendTrip('study');
console.log('派遣', s0&&s0.name, s1&&s1.name, '在外', S.trips.length);
let earn=0;
for(let i=0;i<10;i++){ const b=S.stones; tripYear([]); earn+=S.stones-b; }
console.log('10年后 灵石净变', earn, 'pages', S.pages, '在外', S.trips.length, 'onTrip残留', S.people.filter(function(p){return p.onTrip;}).length);
`;
new Function(code + body)();
