const fs = require('fs');
const code = fs.readFileSync('I:/game/prototype/_extract.js', 'utf8');
const el = () => ({ innerHTML: '', textContent: '', style: {}, classList: { add() {}, remove() {} }, appendChild() {}, addEventListener() {}, remove() {}, querySelectorAll: () => [], setAttribute() {} });
global.document = { getElementById: () => el(), addEventListener: () => {}, querySelectorAll: () => [], querySelector: () => el(), createElement: () => el(), body: { appendChild() {}, classList: { add() {}, remove() {} } } };
global.window = { scrollTo: () => {} };
let store = {};
global.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = v; }, removeItem: k => { delete store[k]; } };
const harness = `
fresh();
const nameMap={}, dupName=[];
function scanNames(){
  S.people.forEach(p=>{ nameMap[p.name]=(nameMap[p.name]||0)+1; });
}
for(let i=0;i<400;i++){ if(S.dead)break; tick(); if(M){const o=M.opts[0];M=null;o.fn();} }
scanNames();
Object.keys(nameMap).forEach(k=>{ if(nameMap[k]>1) dupName.push(k+'x'+nameMap[k]); });
console.log('== 重名检查 ==');
console.log('总人数记录', S.people.length, '重名', dupName.length, dupName.slice(0,10).join(' '));
// 辈分字检查：同代是否同一中间字
const gmap={};
S.people.filter(p=>!p.isSpouse&&!/^陈/.test(p.name)===false).forEach(p=>{
  const g=p.gen, mid=p.name[1]||'';
  gmap[g]=gmap[g]||{}; gmap[g][mid]=(gmap[g][mid]||0)+1;
});
let genBad=[];
Object.keys(gmap).forEach(g=>{ const ks=Object.keys(gmap[g]); if(ks.length>1) genBad.push('第'+g+'代:'+ks.join('/')); });
console.log('同代中间字不统一', genBad.length, genBad.slice(0,6).join(' | '));
console.log('== 资质与境界 ==');
const alive=S.people.filter(p=>p.alive);
const apts=alive.map(p=>aptOf(p)).sort((a,b)=>a-b);
console.log('在世', alive.length, '资质 最低', apts[0], '中位', apts[Math.floor(apts.length/2)], '最高', apts[apts.length-1]);
const rc={};
alive.forEach(p=>{ const r=realmName(p.realm).replace(/[一二三四五六七八九]层|初期|中期|后期|圆满/g,''); rc[r]=(rc[r]||0)+1; });
console.log('境界分布', JSON.stringify(rc));
const ghosts=alive.filter(p=>{const g=gateOf(p.realm+1);return g&&aptOf(p)<g;});
console.log('被桎梏卡住的人数', ghosts.length, '例:', ghosts.slice(0,4).map(p=>p.name+' '+realmName(p.realm)+' 资'+aptOf(p)+' 需'+gateOf(p.realm+1)).join(' / '));
const passed=alive.filter(p=>p.realm>=13).length;
console.log('金丹及以上', passed, '元婴及以上', alive.filter(p=>p.realm>=16).length);
console.log('家主', head()?head().name+' '+realmName(head().realm)+' 资'+aptOf(head()):'无');
console.log('== 页面渲染 ==');
let err=0;
['viewHome','viewPeople','viewInd','viewDao','viewChan'].forEach(f=>{ try{ const h=eval(f+'()'); if(!h||typeof h!=='string') {console.log(f,'空');err++;} }catch(e){ console.log(f,'ERR',e.message); err++; } });
console.log('渲染错误', err);
// 桎梏是否真能挡住
const test={id:99999,name:'测试者',gen:1,birth:0,alive:true,talent:20,root:'五灵根',blood:5,phys:'凡体',realm:9,exp:0,str:20,int:20,isHead:false,isSpouse:false,children:[]};
S.people.push(test);
console.log('低资质者 资质', aptOf(test), '炼气九层冲筑基需', gateOf(10));
let win=0; for(let i=0;i<200;i++){ test.realm=9; test.exp=need(9)*2; S.pills={guyuan:0}; tryBreak(test,[]); if(test.realm>=10) win++; }
console.log('低资质冲筑基 200 次成功', win, '次');
const good=Object.assign({},test,{talent:85,root:'单灵根',blood:70,phys:'道体',str:90,int:90});
console.log('高资质者 资质', aptOf(good), '冲筑基需', gateOf(10));
let win2=0; for(let i=0;i<200;i++){ good.realm=9; good.exp=need(9)*2; S.pills={guyuan:0}; tryBreak(good,[]); if(good.realm>=10) win2++; }
console.log('高资质冲筑基 200 次成功', win2, '次');
`;
new Function(code + harness)();
