const fs = require('fs');
const code = fs.readFileSync('I:/game/prototype/_extract.js', 'utf8');
const el = () => ({
  innerHTML: '', textContent: '', style: {}, dataset: {},
  classList: { add() {}, remove() {} }, appendChild() {}, addEventListener() {}, remove() {},
  querySelectorAll: () => [], setAttribute() {}
});
global.document = { getElementById: () => el(), addEventListener: () => {}, querySelectorAll: () => [], querySelector: () => el(), createElement: () => el(), body: { appendChild() {} } };
global.window = { scrollTo: () => {} };
let store = {};
global.localStorage = { getItem: k => k in store ? store[k] : null, setItem: (k, v) => store[k] = v, removeItem: k => delete store[k] };
new Function(code + `
fresh();S.sect=2;
const h=head();
console.log('apt',aptOf(h),'realm',h.realm);
console.log('rate0',questRate(QUESTS[0]));
console.log('rate3',questRate(QUESTS[3]));
console.log('clamp test',clamp(0.5,0,1), clamp(NaN,0,1));
const b=bst(h);
console.log('hp',b.hp,'atk',b.atk,'crit',b.crit,'mine',b.hp*b.atk/1000*(1+b.crit*2));
`)();
