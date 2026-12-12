const fs = require('fs');
const code = fs.readFileSync('I:/game/prototype/_extract.js', 'utf8');
const el = () => ({
  innerHTML: '', textContent: '', style: {}, dataset: {},
  classList: { add() {}, remove() {} }, appendChild() {}, addEventListener() {}, remove() {},
  querySelectorAll: () => [], setAttribute() {}
});
global.document = {
  getElementById: () => el(),
  addEventListener: (t, fn) => { if (t === 'click') globalThis.__handler = fn; },
  querySelectorAll: () => [], querySelector: () => el(), createElement: () => el(),
  body: { appendChild() {}, classList: { add() {}, remove() {} } }
};
global.window = { scrollTo: () => {} };
let store = {};
global.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = v; }, removeItem: k => { delete store[k]; } };
global.setTimeout = () => 0;
global.clearTimeout = () => {};

const harness = `
fresh();
for(let i=0;i<120;i++){ if(S.dead)break; tick(); if(M){const o=M.opts[0];M=null;o.fn();} }
S.luck=999999; S.stones=999999; S.herb=9999; S.mine=999; S.contrib=99999; S.rep=100;
S.pills={juqi:5,guyuan:5,xuming:5,ximai:5,ning:5};
S.beasts=[{n:'九尾云狐',t:4,lv:6}]; S.jail=[{n:'王家子弟',lv:9}];
S.temple=3;S.ind={yao:2,kuang:2,wu:2,shu:2,dan:2};
const seq=[
 ['tuomeng'],['cigen'],['ximai'],
 ['ind','yao'],['ind','kuang'],['ind','wu'],['ind','shu'],['ind','dan'],['ind','shop'],
 ['deco','bian'],['deco','bing'],['deco','deng'],['deco','ju'],['deco','hong'],['deco','hua'],['deco','cang'],
 ['temple'],['post','dan'],['post','qi'],['post','jing'],['post','fa'],
 ['exch','herb'],['exch','mine'],['exch','stone'],['exch','exp'],['exch','fate'],
 ['pill','juqi'],['autopill','ximai'],['autopill','ximai'],
 ['sellall'],['sellherb'],['sellmine'],
 ['forge','jian'],
 ['secl','3'],['seclout'],
 ['beastfeed','0'],['beaston','0'],
 ['jailask','0'],
 ['travel','0'],
 ['promote'],['arena'],
 ['sel','2'],['marry','2'],
 ['mapsel','qingyun'],['gift','qingyun'],['trade','qingyun'],['fmarry','qingyun']
];
const errs=[];
function fire(act,key){
  const ds={act:act};
  if(key!==undefined){ ds.k=key; ds.n=key; ds.i=key; ds.t=key; ds.id=key; ds.tab=key; }
  const t={dataset:ds,tagName:'BUTTON',closest:()=>({dataset:ds})};
  try{ globalThis.__handler({target:t}); }catch(e){ errs.push(act+(key?'/'+key:'')+' :: '+e.message); }
}
seq.forEach(function(it){ fire(it[0],it[1]); });
['home','people','map','ind','dao'].forEach(function(t){ S.tab=t; try{render();}catch(e){errs.push('render '+t+' :: '+e.message);} });
console.log('动作数 '+seq.length+'，异常 '+errs.length);
errs.forEach(e=>console.log(' ✗ '+e));
console.log('结束时: 年'+S.year+' 石'+S.stones+' 药'+S.herb+' 矿'+S.mine+' 贡献'+S.contrib+' 灵兽'+S.beasts.length+' 地牢'+S.jail.length+' 闭关'+S.secl+' 家'+clanLive()+'/'+popCap());
`;
new Function(code + harness)();
