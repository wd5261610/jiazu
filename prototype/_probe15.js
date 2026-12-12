const fs = require('fs');
const code = fs.readFileSync('I:/game/prototype/_extract.js', 'utf8');
const el = () => ({ innerHTML: '', textContent: '', style: {}, dataset: {}, classList: { add() {}, remove() {} }, appendChild() {}, addEventListener() {}, remove() {}, querySelectorAll: () => [], setAttribute() {} });
global.document = { getElementById: () => el(), addEventListener: () => {}, querySelectorAll: () => [], querySelector: () => el(), createElement: () => el(), body: { appendChild() {} } };
global.window = { scrollTo: () => {} };
let store = {}; global.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = v; } };
global.setTimeout = () => 0;

const harness = `
let dupTotal=0, hits=0;
for(let run=0;run<6;run++){
  fresh();S.stones=999999;S.mine=9999;
  for(let i=0;i<40;i++){ if(S.dead)break; tick(); if(M){const o=M.opts[0];M=null;o.fn();} }
  for(let i=0;i<12;i++){ forgeGear(rnd(1,4)); }
  const pids={};S.gear.forEach(g=>{if(g.pid){pids[g.pid]=(pids[g.pid]||0)+1;}});
  const dup=Object.keys(pids).filter(k=>pids[k]>1).length;
  dupTotal+=dup;hits++;
}
console.log('6 局铸器后 一人多器的重复 '+dupTotal+' 例（'+hits+' 局）');
console.log('器库件数上限检查 '+S.gear.length);
`;
new Function(code + harness)();
