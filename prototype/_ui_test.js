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
const errs=[];
function T(name,fn){try{fn();}catch(e){errs.push(name+' :: '+e.message+' @'+(e.stack||'').split('\\n')[1]);}}
T('fresh',()=>fresh());
for(let i=0;i<400;i++){
  if(S.dead)break;
  T('tick'+i,()=>tick());
  if(M){const o=M.opts[0];M=null;T('modal'+i,()=>o.fn());}
  if(i%3===0){
    const nx=SECT[S.sect+1], h=head();
    if(nx&&h&&h.realm>=nx.realm&&S.rep>=nx.rep&&S.stones>=nx.due) T('promote',()=>promote());
    if(S.herb>=30&&S.stones>=1200) T('pill',()=>doPill(PILLS[i%PILLS.length].k));
    RELICS.forEach(r=>{ if(!hasRelic(r.k)&&S.mine>=r.mine&&S.stones>=r.stone) T('forge',()=>doForge(r.k)); });
    IND.forEach(x=>{ if(indLv(x.k)<x.max&&S.stones>indCost(x.k)*2) T('ind',()=>{S.stones-=indCost(x.k);if(x.k==='shop')S.shop++;else S.ind[x.k]=indLv(x.k)+1;}); });
    DECOS.forEach(d=>{ if(!hasDeco(d.k)&&S.stones>d.cost*3) T('deco',()=>{S.stones-=d.cost;S.deco[d.k]=1;}); });
  }
  if(!S.travel&&i>0&&i%45===0) T('travel',()=>startTravel(i%REGIONS.length));
  if(i%40===0){
    const alive=S.people.filter(p=>p.alive).length, hh=head();
    out.push('y'+S.year+' 代'+S.gen+' 人'+alive+' 石'+S.stones+' 药'+S.herb+' 矿'+S.mine+' 声望'+S.rep+' 宗门:'+(S.sect>=0?SECT[S.sect].n:'无')+' 族器:'+Object.keys(S.relics).length+' 游:'+(S.travel?REGIONS[S.travel.i].n+'/'+S.travel.left:'-')+' 家主:'+(hh?hh.name+'/'+realmName(hh.realm):'无'));
  }
}
out.push('END year='+S.year+' gen='+S.gen+' dead='+S.dead+' 宗门:'+S.sect+' 族器:'+JSON.stringify(S.relics));
out.push('--- 最近12条 ---');
S.log.slice(0,12).forEach(e=>out.push(e.t+' '+e.x));
['home','people','ind','dao'].forEach(t=>{S.tab=t;T('render '+t,()=>render());});
out.push('渲染全部页面完成，错误 '+(errs.length)+' 个');
errs.slice(0,10).forEach(e=>out.push(e));
out.forEach(l=>console.log(l));
`;
new Function(code + harness)();