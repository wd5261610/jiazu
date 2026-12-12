const fs = require('fs');
const code = fs.readFileSync('I:/game/prototype/_extract.js', 'utf8');
const el = () => ({ innerHTML: '', textContent: '', style: {}, dataset: {}, classList: { add() {}, remove() {} }, appendChild() {}, addEventListener() {}, remove() {}, querySelectorAll: () => [], setAttribute() {} });
global.document = { getElementById: () => el(), addEventListener: () => {}, querySelectorAll: () => [], querySelector: () => el(), createElement: () => el(), body: { appendChild() {} } };
global.window = { scrollTo: () => {} };
let store = {};
global.localStorage = { getItem: k => k in store ? store[k] : null, setItem: (k, v) => store[k] = v, removeItem: k => delete store[k] };
new Function(code + `
fresh();S.stones=30000;S.rep=50;S.splitN=4;
S.branchP=clanPower()*40;
console.log('bp',branchPower(),'cp',clanPower());
let ok=false;
for(let i=0;i<400;i++){ M=null; if(branchChallenge()){ok=true;break;} }
console.log('got',ok,'M?',!!M);
if(M){
  const old=S.headId;
  M.opts[1].fn();
  console.log('switch?',S.headId!==old,'splitN',S.splitN,'newHead',head().name,'old',old);
  console.log('chronicle',JSON.stringify(S.chronicle));
}
`)();
