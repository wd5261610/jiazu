const fs = require('fs');
const code = fs.readFileSync('I:/game/prototype/_extract.js', 'utf8');
const SHARED = { innerHTML: '', textContent: '', style: {}, dataset: {}, classList: { add() {}, remove() {} }, appendChild() {}, addEventListener() {}, remove() {}, querySelectorAll: () => [], setAttribute() {} };
const el = () => SHARED;
global.document = { getElementById: () => SHARED, addEventListener: () => {}, querySelectorAll: () => [], querySelector: () => el(), createElement: () => el(), body: { appendChild() {} } };
global.window = { scrollTo: () => {} };
let store = {};
global.localStorage = { getItem: k => k in store ? store[k] : null, setItem: (k, v) => store[k] = v, removeItem: k => delete store[k] };
const body = `
let W=0,L=0,R=0,death=0;
for(let run=0;run<6;run++){
  fresh();
  // 刻意得罪血刀门，看护族战
  setFav('xuedao',5);
  for(let i=0;i<160;i++){
    tick();
    if(M){
      const t=M.title;
      if(/打上门来/.test(t)){ R++; const before=S.people.filter(function(p){return p.alive;}).length; M.opts[0].fn(); M=null; if(/得胜/.test(S.log[0].x))W++; else L++; }
      else { M.opts[0].fn(); M=null; }
    }
    if(BT)BT=null;
  }
}
console.log('6局×160年 护族战',R,'胜',W,'负',L);
fresh(); for(let i=0;i<160;i++){ tick(); if(M){M.opts[0].fn();M=null;} if(BT)BT=null; }
console.log('和平局 160年后 石',S.stones,'人',clanLive(),'声望',S.rep,'衙门',S.yamen,'债',(S.loans||[]).length,'年入',earnBreak().total);
`;
new Function(code + body)();
