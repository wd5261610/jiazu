const fs = require('fs');
const code = fs.readFileSync('I:/game/prototype/_extract.js', 'utf8');
const el = () => ({ innerHTML: '', textContent: '', style: {}, classList: { add() {}, remove() {} }, appendChild() {}, addEventListener() {}, remove() {}, querySelectorAll: () => [], setAttribute() {} });
global.document = { getElementById: () => el(), addEventListener: () => {}, querySelectorAll: () => [], querySelector: () => el(), createElement: () => el(), body: { appendChild() {} } };
global.window = { scrollTo: () => {} };
let store = {};
global.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = v; }, removeItem: k => { delete store[k]; } };

const harness = `
fresh();
const rows=[];
for(let i=0;i<300;i++){
  if(S.dead)break;
  tick();
  if(M){const o=M.opts[0];M=null;o.fn();}
  if(i%3===0){
    IND.forEach(x=>{ if(indLv(x.k)<x.max&&S.stones>indCost(x.k)*2){S.stones-=indCost(x.k);if(x.k==='shop')S.shop++;else S.ind[x.k]=indLv(x.k)+1;} });
  }
  /* 每年把全部库存卖一部分，模拟玩家操作 */
  if(i%10===0){ Object.keys(S.pills).forEach(k=>{ if(S.pills[k]>0){ const v=PILLSELL[k]; S.contrib+=v[0]*S.pills[k]; S.stones+=v[1]*S.pills[k]; S.pills[k]=0; } }); }
  if(i%5===0){ POSTS.forEach(p=>{ if(S.posts[p.k]<3&&S.contrib>=p.cost[S.posts[p.k]]){S.contrib-=p.cost[S.posts[p.k]];S.posts[p.k]++;} }); }
  if(i%25===0){
    rows.push('y'+S.year+' 宗门:'+(S.sect>=0?SECT[S.sect].n:'无')+' 贡献'+S.contrib+' 阁职'+JSON.stringify(S.posts)+' 年产丹'+pillRate()+' 存'+JSON.stringify(S.pills)+' 药'+S.herb+' 石'+S.stones);
  }
}
rows.forEach(r=>console.log(r));
console.log('END 人'+S.people.filter(p=>p.alive).length+' 代'+S.gen+' 家主'+(head()?realmName(head().realm):'-'));
`;
new Function(code + harness)();