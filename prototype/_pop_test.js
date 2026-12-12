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
let lastDead=0;
for(let i=0;i<300;i++){
  if(S.dead)break;
  tick();
  if(M){const o=M.opts[0];M=null;o.fn();}
  if(i%3===0){
    const nx=SECT[S.sect+1], h=head();
    if(nx&&h&&h.realm>=nx.realm&&S.rep>=nx.rep&&S.stones>=nx.due) promote();
    RELICS.forEach(r=>{ if(!hasRelic(r.k)&&S.mine>=r.mine&&S.stones>=r.stone) doForge(r.k); });
    IND.forEach(x=>{ if(indLv(x.k)<x.max&&S.stones>indCost(x.k)*2){S.stones-=indCost(x.k);if(x.k==='shop')S.shop++;else S.ind[x.k]=indLv(x.k)+1;} });
    POSTS.forEach(p=>{ const lv=S.posts[p.k]||0; if(lv<5&&S.contrib>=p.cost[lv]){S.contrib-=p.cost[lv];S.posts[p.k]=lv+1;} });
  }
  if(i%20===0){
    const ppl=S.people.filter(p=>p.alive);
    const deadN=S.people.filter(p=>!p.alive&&!p.split).length;
    const adults=ppl.filter(p=>ageOf(p)>=16&&!p.isSpouse).length;
    out.push('y'+S.year+' 存'+ppl.length+' 已故'+deadN+' 牌位'+S.tombs+' 成年'+adults+' 药'+S.herb+' 矿'+S.mine+' 丹'+pillRate()+' 石'+S.stones+' 贡献'+S.contrib);
  }
}
out.push('END y'+S.year+' 存'+S.people.filter(p=>p.alive).length+' 已故'+S.people.filter(p=>!p.alive&&!p.split).length+' 牌位'+S.tombs);
out.forEach(l=>console.log(l));
`;
new Function(code + harness)();