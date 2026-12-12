const fs = require('fs');
const code = fs.readFileSync('I:/game/prototype/_extract.js', 'utf8');

global.document = {
  getElementById: () => ({ innerHTML: '' }),
  addEventListener: () => {},
  querySelectorAll: () => [],
  createElement: () => ({ style: {}, classList: { add() {} }, textContent: '', remove() {} }),
  body: { appendChild: () => {} }
};
global.window = { scrollTo: () => {} };
let store = {};
global.localStorage = {
  getItem: k => (k in store ? store[k] : null),
  setItem: (k, v) => { store[k] = v; },
  removeItem: k => { delete store[k]; }
};

const harness = `
const out = [];
out.push('init: year=' + S.year + ' people=' + S.people.length);
let modalCount = 0;
for (let i = 0; i < 400; i++) {
  if (S.dead) break;
  tick();
  if (M) { modalCount++; const o = M.opts[0]; M = null; o.fn(); }
  if (i % 40 === 0) {
    const alive = S.people.filter(p => p.alive).length;
    const h = S.people.find(p => p.id === S.headId);
    const births = S.log.filter(e => e.x.includes('添丁')).length;
    const deaths = S.log.filter(e => e.x.includes('寿终')).length;
    const marr = S.log.filter(e => e.x.includes('娶')).length;
    const young = S.people.filter(p => p.alive && !p.isSpouse && ageOf(p) >= 18 && ageOf(p) <= fertMax(p) && p.spouse).length;
    const single = S.people.filter(p => p.alive && !p.isSpouse && ageOf(p) >= 18 && ageOf(p) <= 48 && !p.spouse).length;
    out.push('y' + S.year + ' 代' + S.gen + ' 人' + alive + ' 育龄已婚' + young + ' 育龄单身' + single + ' 婚' + marr + ' 生' + births + ' 亡' + deaths + ' 灵石' + S.stones + ' 家主:' + (h ? h.name + '/' + realmName(h.realm) : '无') + ' 最高生代'+Math.max(...S.people.map(p=>p.gen))+' 各代人数:' + [1,2,3,4,5,6,7,8].map(g => g + ':' + S.people.filter(p => p.alive && !p.isSpouse && p.gen === g).length).join(','));
  }
}
out.push('END year=' + S.year + ' gen=' + S.gen + ' dead=' + S.dead + ' people=' + S.people.length + ' modals=' + modalCount);
const alive = S.people.filter(p => p.alive);
const best = S.people.slice().sort((a, b) => b.realm - a.realm)[0];
out.push('最高境界: ' + best.name + ' ' + realmName(best.realm));
out.push('血脉均值: ' + Math.round(S.people.reduce((a, p) => a + p.blood, 0) / S.people.length));
out.push('天资均值: ' + Math.round(S.people.reduce((a, p) => a + p.talent, 0) / S.people.length));
out.push('--- 大事记前12条 ---');
S.log.slice(0, 12).forEach(e => out.push(e.t + ' ' + e.x));
out.forEach(l => console.log(l));
`;

new Function(code + harness)();
