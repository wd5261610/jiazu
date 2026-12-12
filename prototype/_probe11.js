const fs = require('fs');
const code = fs.readFileSync('I:/game/prototype/_extract.js', 'utf8');
const SHARED = { innerHTML: '', textContent: '', style: {}, dataset: {}, classList: { add() {}, remove() {} }, appendChild() {}, addEventListener() {}, remove() {}, querySelectorAll: () => [], setAttribute() {} };
const el = () => SHARED;
global.document = { getElementById: () => SHARED, addEventListener: () => {}, querySelectorAll: () => [], querySelector: () => el(), createElement: () => el(), body: { appendChild() {} } };
global.window = { scrollTo: () => {} };
let store = {};
global.localStorage = { getItem: k => k in store ? store[k] : null, setItem: (k, v) => store[k] = v, removeItem: k => delete store[k] };
const body = `
fresh(); for(let i=0;i<40;i++){ tick(); if(M){M.opts[0].fn();M=null;} if(BT)BT=null; }
setFav('wangjia',55);
const pool=S.people.filter(function(p){return p.alive&&!p.isSpouse&&canMarry(p)&&ageOf(p)>=16;});
console.log('未婚 16+ 人数', pool.length, '总人数', clanLive());
console.log('年龄分布', S.people.filter(function(p){return p.alive&&!p.isSpouse;}).map(function(p){return ageOf(p)+(p.spouse?'配':'');}).join(','));
const r=sendBride('wangjia');
console.log('sendBride', JSON.stringify(r));
// 族规统计原因
let c1=0,c2=0,c3=0,trig=0;
for(let i=0;i<200;i++){ S.year=6+i; if(S.year%5)continue; M=null; S.ruleY=0;
  const a=RULE_CASES[0](), b=RULE_CASES[1](), c=RULE_CASES[2]();
  if(a)c1++; if(b)c2++; if(c)c3++;
}
console.log('可取材：忤逆', c1, '私通', c2, '盗卖', c3, '（共 40 次尝试）');
`;
new Function(code + body)();
