const fs = require('fs');
const code = fs.readFileSync('I:/game/prototype/_extract.js', 'utf8');
const el = () => ({ innerHTML: '', textContent: '', style: {}, classList: { add() {}, remove() {} }, appendChild() {}, addEventListener() {}, remove() {}, querySelectorAll: () => [], setAttribute() {} });
global.document = {
  getElementById: () => el(), addEventListener: () => {}, querySelectorAll: () => [],
  querySelector: () => el(), createElement: () => el(),
  body: { appendChild() {}, classList: { add() {}, remove() {} } }
};
global.window = { scrollTo: () => {} };
let store = {};
global.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = v; }, removeItem: k => { delete store[k]; } };

const harness = `
const out=[];
fresh();
for(let i=0;i<220;i++){
  if(S.dead)break;
  tick();
  if(M){const o=M.opts[0];M=null;o.fn();}
  // 人为制造死亡：把老人直接标记
  if(i%7===0){
    const old=S.people.filter(p=>p.alive&&ageOf(p)>lifeOf(p)*0.5);
    if(old.length){const t=old[0];bury(t);}
  }
}
// 1. 数据一致性
const bad1=S.people.filter(p=>p.alive===undefined);
const bad2=S.people.filter(p=>!p.alive&&!p.death&&!p.split);
const bad3=S.people.filter(p=>p.alive&&p.death);
out.push('缺 alive 字段: '+bad1.length+' | 死亡无年份: '+bad2.length+' | 活着却有死期: '+bad3.length);
// 2. 家主是否活着
const h=head();
out.push('家主: '+(h?h.name+' alive='+h.alive+' 年龄'+ageOf(h):'null')+' headId='+S.headId);
// 3. 各项功能取人时是否可能取到死人
function show(name,arr){ out.push(name+' -> '+(arr.length?arr.map(p=>p.name+'('+(p.alive?'活':'死')+')').join(','):'无')); }
show('托梦候选', S.people.filter(p=>ageOf(p)<16&&!p.isSpouse));
show('洗髓候选', S.people.filter(p=>!p.isSpouse));
show('成年务工', S.people.filter(p=>ageOf(p)>=16));
show('出战候选', S.people.filter(p=>!p.isSpouse&&ageOf(p)>=16).sort((a,b)=>0));
// 4. 死亡人数统计
out.push('总人数 '+S.people.length+' 活 '+S.people.filter(p=>p.alive).length+' 死 '+S.people.filter(p=>!p.alive&&!p.split).length+' 分家 '+S.people.filter(p=>p.split).length+' 牌位 '+S.tombs);
out.forEach(l=>console.log(l));
`;
new Function(code + harness)();