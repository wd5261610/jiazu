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
  while(BT&&!BT.done&&guard++<800) bstep();
  return lastWin;
}
function stage(years){
  fresh();
  for(let i=0;i<years;i++){ if(S.dead)break; tick(); if(M){const o=M.opts[0];M=null;try{o.fn();}catch(e){}} BT=null; }
  return S;
}
const DIFFS=[0.70,0.80,0.90,1.00,1.10];
const STAGES=[['开局',0],['15年',15],['40年',40],['90年',90],['150年',150]];
for(const [sn,sy] of STAGES){
  stage(sy);
  const base=Math.round(fieldPower());
  const out=[];
  for(const d of DIFFS){
    let win=0,n=80;
    for(let t=0;t<n;t++){
      const foes=mkFoes('peer',topRealm()+1,3,d);
      if(runBattle(foes))win++;
      BT=null;
    }
    out.push(('x'+d.toFixed(2))+' '+(win/n*100).toFixed(0)+'%');
  }
  console.log(sn.padEnd(5,' ')+' 年'+(sy+1)+' 可战'+String(fighterCount()).padStart(3)+' 总战力'+String(base).padStart(5)+' | '+out.join('  '));
}
/* 单挑（1 敌）单独看 */
for(const [sn,sy] of [['开局',0],['40年',40],['150年',150]]){
  stage(sy);
  const out=[];
  for(const d of [0.80,0.95,1.10,1.25]){
    let win=0,n=80;
    for(let t=0;t<n;t++){ const foes=mkFoes('evil',topRealm()+1,1,d); if(runBattle(foes))win++; BT=null; }
    out.push(('x'+d.toFixed(2))+' '+(win/n*100).toFixed(0)+'%');
  }
  console.log('单挑 '+sn.padEnd(4,' ')+' | '+out.join('  '));
}
`;
new Function(code + harness)();
