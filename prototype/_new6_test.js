const fs = require('fs');
const code = fs.readFileSync('I:/game/prototype/_extract.js', 'utf8');
const SHARED = { innerHTML: '', textContent: '', style: {}, dataset: {}, classList: { add() {}, remove() {} }, appendChild() {}, addEventListener() {}, remove() {}, querySelectorAll: () => [], setAttribute() {} };
const el = () => SHARED;
global.document = { getElementById: () => SHARED, addEventListener: () => {}, querySelectorAll: () => [], querySelector: () => el(), createElement: () => el(), body: { appendChild() {} } };
global.window = { scrollTo: () => {} };
let store = {};
global.localStorage = { getItem: k => k in store ? store[k] : null, setItem: (k, v) => store[k] = v, removeItem: k => delete store[k] };
const body = `
// 1 世子
fresh();
const h=head();
console.log('立世子:', pickHeir(), '重复:', pickHeir());
// 世子加成
const he=heirOf();
const k1=kOf(he); S.heir=0; const k0=kOf(he); S.heir=he.id;
console.log('世子修炼倍率', (k1/k0).toFixed(3));
// 传位优先世子
h.alive=false; S.headId=h.id;
const notes=[]; succession(notes);
console.log('传位结果:', head().name, '是否世子', head().id===he.id, '记', notes.join('/'));
// 2 神通
fresh(); S.totalBirths=400; S.ascendN=2; S.rep=60; S.peakPop=50;
console.log('族望等级', sysLv(), '解锁', SHENS.map(function(s){return s.n+':'+(shenOpen(s)?'开':'锁');}).join(' '));
S.stones=5000;
console.log('用血脉共鸣:', useShen('mai'), '再点:', useShen('mai'));
console.log('用族运亨通:', sysLv()>=8?useShen('yun'):'未解锁(族望'+sysLv()+')');
const eBoom=earnBreak().total;
S.boomY=0; const eNorm=earnBreak().total;
console.log('族运当年/平时 年入', eBoom, eNorm);
// 3 护族战
fresh(); S.rep=40; setFav('xuedao',5);
let raids=0, wins=0;
for(let y=12;y<=120;y+=3){ S.year=y; S.raidY=0; M=null; if(raidYear()){ raids++; if(M){ const t=M.title; M.opts[0].fn(); M=null; if(/收|缴获/.test(S.log[0].x)) wins++; } } }
console.log('护族战触发', raids, '（迎战胜', wins, '）声望', S.rep);
// 4 钱庄
fresh(); S.stones=1000;
console.log('借 2000:', loanTake('b'), '灵石', S.stones, '债', S.loans.length);
for(let i=0;i<5;i++){ const n=[]; loanYear(n); if(n.length)console.log('第'+(i+1)+'年:', n[0]); }
console.log('五季后 债', S.loans.length, '灵石', S.stones, '声望', S.rep, '米铺', S.shop);
fresh(); S.stones=2000;
console.log('放贷:', invTake('a'), '余', S.stones);
S.invests.forEach(function(v){v.left=1;}); const n2=[]; invYear(n2);
console.log('收回:', n2[0], '灵石', S.stones);
// 5 官府
fresh();
console.log('应纳', taxDue(), '完税', payTax(), '观感', S.yamen);
S.stones=3000; console.log('捐官', buyOffice(), 'office', S.office, '声望', S.rep);
S.office=0; S.yamen=20; S.stones=5000;
const n3=[]; S.year=99; taxYear(n3); console.log('欠税/抽丁:', n3.join(' / '));
// 6 细作
fresh(); S.year=10; setFav('xuedao',5); S.posts.fa=3;
let caught=0, total=0;
for(let i=0;i<60;i++){ S.year=4*(i+2); S.spyY=0; const n=[]; S.stones=5000; const before=S.log.length; spyYear(n); if(n.length){ total++; if(/擒获/.test(n[0]))caught++; } }
console.log('细作事件', total, '次，擒获', caught);
// 渲染
['home','people','ind','dao','map'].forEach(function(t){S.tab=t;try{render();console.log('页面',t,'OK');}catch(e){console.log('页面',t,'ERR',e.message);}});
// 读档
save(); load();
console.log('读档 heir/loans/office/yamen/shen:', S.heir, (S.loans||[]).length, S.office, S.yamen, JSON.stringify(S.shen));
`;
new Function(code + body)();
