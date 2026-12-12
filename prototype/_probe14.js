const fs = require('fs');
const code = fs.readFileSync('I:/game/prototype/_extract.js', 'utf8');
const el = () => ({ innerHTML: '', textContent: '', style: {}, dataset: {}, classList: { add() {}, remove() {} }, appendChild() {}, addEventListener() {}, remove() {}, querySelectorAll: () => [], setAttribute() {} });
global.document = { getElementById: () => el(), addEventListener: () => {}, querySelectorAll: () => [], querySelector: () => el(), createElement: () => el(), body: { appendChild() {} } };
global.window = { scrollTo: () => {} };
let store = {}; global.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = v; } };
global.setTimeout = () => 0;

const harness = `
fresh();
S.mine=500;S.stones=9000;
S.gear=[{t:2,n:'流云剑',atk:20,hp:90,def:6,crit:0.02,pid:null}];
const who=autoGiveGear(S.gear[0]);
const p=byId(S.gear[0].pid);
S.gear[0].up=0;const a=bst(p);
S.gear[0].up=9;const b=bst(p);
console.log('持器 '+(p?p.name:'无')+' 攻 '+a.atk+' -> '+b.atk+' 血 '+a.hp+' -> '+b.hp+' 防 '+a.def+' -> '+b.def);
console.log('gearPow 0级 '+Math.round(gearPow({...S.gear[0],up:0}))+' 9级 '+Math.round(gearPow({...S.gear[0],up:9})),'攻');
console.log('淬炼费用 '+JSON.stringify(gearUpCost(S.gear[0])));
`;
new Function(code + harness)();
