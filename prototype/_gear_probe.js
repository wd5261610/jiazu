const fs = require('fs');
const code = fs.readFileSync('I:/game/prototype/_extract.js', 'utf8');
const SHARED = { innerHTML: '', textContent: '', style: {}, dataset: {}, classList: { add() {}, remove() {} }, appendChild() {}, addEventListener() {}, remove() {}, querySelectorAll: () => [], setAttribute() {} };
const el = () => SHARED;
global.document = { getElementById: () => SHARED, addEventListener: () => {}, querySelectorAll: () => [], querySelector: () => el(), createElement: () => el(), body: { appendChild() {} } };
global.window = { scrollTo: () => {} };
let store = {};
global.localStorage = { getItem: k => k in store ? store[k] : null, setItem: (k, v) => store[k] = v, removeItem: k => delete store[k] };
const body = `
fresh(); S.stones=99999; S.mine=999;
console.log('forgeRate', forgeRate().toFixed(3), '矿', S.mine, '石', S.stones);
for(let i=0;i<6;i++){
  const r=forgeGear(3);
  console.log(i, typeof r==='string'?r:(r&&r.it.n+' → '+(r.who||'在库')));
}
console.log('gear 总数', S.gear.length, '在身', S.gear.filter(function(g){return g.pid;}).length);
console.log('格位', JSON.stringify(S.gear.map(function(g){return {n:g.n,pid:g.pid};})));
console.log('家主 bst', JSON.stringify(bst(head())));
`;
new Function(code + body)();
