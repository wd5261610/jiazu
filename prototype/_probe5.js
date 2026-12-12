const fs = require('fs');
const code = fs.readFileSync('I:/game/prototype/_extract.js', 'utf8');
const SHARED = { innerHTML: '', textContent: '', style: {}, dataset: {}, classList: { add() {}, remove() {} }, appendChild() {}, addEventListener() {}, remove() {}, querySelectorAll: () => [], setAttribute() {} };
const el = () => SHARED;
global.document = { getElementById: () => SHARED, addEventListener: () => {}, querySelectorAll: () => [], querySelector: () => el(), createElement: () => el(), body: { appendChild() {} } };
global.window = { scrollTo: () => {} };
let store = {};
global.localStorage = { getItem: k => k in store ? store[k] : null, setItem: (k, v) => store[k] = v, removeItem: k => delete store[k] };
new Function(code + `
fresh();
// 模拟 120 年，看兽潮胜率与年入曲线
let win=0,lose=0,notes=[];
for(let y=9;y<=120;y++){ S.year=y; const before=notes.length; tideYear(notes); if(notes.length>before){ if(/得胜/.test(notes[notes.length-1]))win++; else lose++; } }
console.log('兽潮 120年 胜',win,'负',lose);
// 整局模拟：120 年 tick
fresh(); let st=[];
for(let i=0;i<120;i++){ tick(); if(M){M=null;} if(BT)BT=null; if(i%20===19)st.push(S.year+':'+S.stones+'石/'+clanLive()+'人/'+S.rep+'声'); }
console.log(st.join(' | '));
console.log('年入',earnBreak().total,'客卿',(S.guests||[]).length,'家训',S.policy||'无');
`)();
