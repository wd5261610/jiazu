const fs = require('fs');
const code = fs.readFileSync('I:/game/prototype/_extract.js', 'utf8');
const SHARED = { innerHTML: '', textContent: '', style: {}, dataset: {}, classList: { add() {}, remove() {} }, appendChild() {}, addEventListener() {}, remove() {}, querySelectorAll: () => [], setAttribute() {} };
const el = () => SHARED;
global.document = { getElementById: () => SHARED, addEventListener: () => {}, querySelectorAll: () => [], querySelector: () => el(), createElement: () => el(), body: { appendChild() {} } };
global.window = { scrollTo: () => {} };
let store = {};
global.localStorage = { getItem: k => k in store ? store[k] : null, setItem: (k, v) => store[k] = v, removeItem: k => delete store[k] };
const body = `
fresh();
console.log('office', S.office, 'year', S.year, 'due', taxDue(), 'stones', S.stones);
S.year=99; S.stones=5000;
const n=[]; taxYear(n);
console.log('notes', JSON.stringify(n), 'year%3', S.year%3, '人口可抽', S.people.filter(function(p){return p.alive&&!p.isSpouse&&ageOf(p)>=18&&ageOf(p)<=50;}).length);
// boom 双倍
fresh(); S.totalBirths=700; S.ascendN=3; S.rep=70; S.peakPop=50;
console.log('族望', sysLv(), 'yun 解锁', shenOpen(SHENS[3]));
S.boomY=S.year; const a=earnBreak().total;
S.boomY=0; const b=earnBreak().total;
console.log('族运年入', a, '平时', b, '倍率', (a/b).toFixed(2));
`;
new Function(code + body)();
