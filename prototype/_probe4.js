const fs = require('fs');
const code = fs.readFileSync('I:/game/prototype/_extract.js', 'utf8');
const SHARED = { innerHTML: '', textContent: '', style: {}, dataset: {}, classList: { add() {}, remove() {} }, appendChild() {}, addEventListener() {}, remove() {}, querySelectorAll: () => [], setAttribute() {} };
const el = () => SHARED;
global.document = { getElementById: () => SHARED, addEventListener: () => {}, querySelectorAll: () => [], querySelector: () => el(), createElement: () => el(), body: { appendChild() {} } };
global.window = { scrollTo: () => {} };
let store = {};
global.localStorage = { getItem: k => k in store ? store[k] : null, setItem: (k, v) => store[k] = v, removeItem: k => delete store[k] };
new Function(code + `
fresh();S.stones=5000;S.guests=[{n:'秦清客',lv:9,trait:'善剑'}];
const v=viewPeople();
console.log('长度',v.length,'含家训',v.indexOf('家训')>=0,'含客卿',v.indexOf('客卿')>=0);
const i=v.indexOf('家训');console.log(JSON.stringify(v.slice(i-40,i+120)));
`)();
