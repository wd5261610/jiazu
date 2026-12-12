const fs = require('fs');
const code = fs.readFileSync('I:/game/prototype/_extract.js', 'utf8');
const el = () => ({ innerHTML: '', textContent: '', style: {}, classList: { add() {}, remove() {} }, appendChild() {}, addEventListener() {}, remove() {}, querySelectorAll: () => [], setAttribute() {} });
global.document = { getElementById: () => el(), addEventListener: () => {}, querySelectorAll: () => [], querySelector: () => el(), createElement: () => el(), body: { appendChild() {}, classList: { add() {}, remove() {} } } };
global.window = { scrollTo: () => {} };
let store = {};
global.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = v; }, removeItem: k => { delete store[k]; } };
const harness = `
fresh();
for(let i=0;i<300;i++){ if(S.dead)break; tick(); if(M){const o=M.opts[0];M=null;o.fn();} }
const ids={}, dup=[];
S.people.forEach(p=>{ ids[p.id]=(ids[p.id]||0)+1; });
Object.keys(ids).forEach(k=>{ if(ids[k]>1) dup.push(k); });
console.log('人数', S.people.length, '重复 id', dup.length, dup.slice(0,5).join(','));
// 互相矛盾的关系
let badSp=0, badHead=0;
S.people.forEach(p=>{
  if(p.spouse){ const s=byId(p.spouse); if(!s||s.spouse!==p.id) badSp++; }
});
const h=head();
if(!h||!h.alive||!h.isHead) badHead++;
let multiHead=S.people.filter(p=>p.isHead&&p.alive).length;
console.log('配偶关系错乱', badSp, '家主异常', badHead, '多个家主', multiHead);
// 已故者是否仍被各种列表取到
const deadPick = {
  托梦: pickTuomeng(), 赐灵根: pickCigen(), 洗髓: pickXimai()
};
Object.keys(deadPick).forEach(k=>{ const v=deadPick[k]; console.log(k+' -> '+(v? v.name+'('+(v.alive?'活':'死')+')':'无')); });
// 已故者是否还带着 spouse 指向活人
let ghostSpouse=S.people.filter(p=>!p.alive&&p.spouse&&byId(p.spouse)&&byId(p.spouse).alive&&byId(p.spouse).spouse===p.id).length;
console.log('亡者仍占着活人配偶位', ghostSpouse);
// 事件后家家主
console.log('家主', h? h.name+' '+realmName(h.realm)+' '+ageOf(h)+'岁':'无');
console.log('存', S.people.filter(p=>p.alive).length, '本族', clanLive(), '已故', S.people.filter(p=>!p.alive&&!p.split).length, '分家', S.splitN||0);
`;
new Function(code + harness)();
