const fs = require('fs');
const code = fs.readFileSync('I:/game/prototype/_extract.js', 'utf8');
const mk = () => ({ innerHTML: '', textContent: '', style: {}, dataset: {}, value: '',
  classList: { add() {}, remove() {} }, appendChild() {}, addEventListener() {}, remove() {},
  querySelectorAll: () => [], setAttribute() {}, focus() {}, select() {} });
const one = mk();
global.document = { getElementById: () => one, addEventListener: () => {},
  querySelectorAll: () => [], querySelector: () => mk(), createElement: () => mk(),
  body: { appendChild() {}, removeChild() {} }, head: { appendChild() {} } };
global.window = { scrollTo: () => {} };
let store = {}; global.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = v; } };
global.setTimeout = () => 0; global.clearTimeout = () => {};

const harness = `
let lastWin=null;
function runBattle(foes){
  BT=null;lastWin=null;
  startBattle({place:'测试',intro:'',foes:foes,noJail:true,onEnd:function(w){lastWin=w;return '';}});
  if(!BT)return null;
  btGo();
  let guard=0;
  while(BT&&!BT.done&&guard++<600) bstep();
  return lastWin;
}
fresh();
for(let i=0;i<40;i++){ if(S.dead)break; tick(); if(M){const o=M.opts[0];M=null;try{o.fn();}catch(e){}} BT=null; }
console.log('第 '+S.year+' 年 前三总战力 '+Math.round(fieldPower()));

function show(tag,foes){
  const t=BT&&BT.team?BT.team:null;
  console.log(tag+' 敌 '+foes.map(f=>f.name+' L'+f.lv+' hp'+f.maxhp+' atk'+f.atk+' def'+f.def+' spd'+f.spd).join(' | '));
  return foes;
}
for(let i=0;i<3;i++){
  const f1=mkFoes('clan',17,3,0.95); show('破门',f1); console.log('   -> '+runBattle(f1));
  const f2=mkFoes('peer',14,3,1.15); show('演武',f2); console.log('   -> '+runBattle(f2));
  const f3=mkFoes('rogue',15,3,0.98); show('归途',f3); console.log('   -> '+runBattle(f3));
  const f4=mkFoes('peer',16,3,0.88); show('讨教',f4); console.log('   -> '+runBattle(f4));
}
const top=S.people.filter(p=>p.alive&&!p.isSpouse&&ageOf(p)>=16).map(p=>bst(p)).sort((a,b)=>b.hp*b.atk-a.hp*a.atk).slice(0,3);
console.log('我方前三 '+top.map(s=>'hp'+s.hp+' atk'+s.atk+' def'+s.def+' spd'+s.spd).join(' | '));
`;
new Function(code + harness)();
