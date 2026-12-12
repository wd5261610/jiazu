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
S.stones=50000;S.herb=2000;S.mine=500;
/* 1. 舆图渲染 */
S.tab='map';
let html='';
try{ html=viewMap(); }catch(e){ console.log('✗ viewMap 抛错 '+e.message); }
console.log('地图渲染 含六势力:', ['青云宗','柳氏商行','白鹿书院','王家','妖狐谷','血刀门'].every(n=>html.indexOf(n)>=0));
console.log('地图 SVG 节点数:', (html.match(/data-act="mapsel"/g)||[]).length);

/* 2. 送礼好感增长 */
const f0=favOf('qingyun'), st0=S.stones;
const add=giftFaction('qingyun');
console.log('送礼: 好感', f0, '→', favOf('qingyun'), '花石', st0-S.stones, '返回值', add);

/* 3. 好感不足时通商被拒 */
setFav('wangjia',5);
console.log('好感5通商:', tradeFaction('wangjia'));

/* 4. 好感够时通商换货 */
setFav('liushi',40);
const h0=S.herb, m0=S.mine;
console.log('通商柳氏:', tradeFaction('liushi'), '药材+', S.herb-h0, '矿+', S.mine-m0);

/* 5. 联姻门槛与成功率（先过 25 年，族中才有成年未婚者） */
for(let i=0;i<25;i++){ tick(); if(M){const o=M.opts[0];M=null;o.fn();} }
console.log('25年后 族人', clanLive(), '成年未婚', S.people.filter(p=>p.alive&&!p.isSpouse&&canMarry(p)&&ageOf(p)>=16).length);
setFav('yaohu',100);
const n0=S.people.length;
const sp=marryFaction('yaohu');
console.log('联姻妖狐谷:', sp&&sp.name? (sp.name+' '+sp.phys+' 天资'+sp.talent+' 血'+sp.blood+' 族人数 '+n0+'→'+S.people.length+' 好感剩'+favOf('yaohu')) : sp);
const spouseOfSp=sp&&sp.spouse?byId(sp.spouse):null;
console.log('姻亲互指:', !!(spouseOfSp&&spouseOfSp.spouse===sp.id));

/* 6. 切磋/破门：桩掉 startBattle，直接走结算 */
const calls=[];
startBattle=function(cfg){ calls.push({place:cfg.place,n:cfg.foes.length,lv:cfg.foes[0].lv}); BT={team:[]}; cfg.onEnd(true); };
const rep0=S.rep, st1=S.stones;
sparFaction('bailu');
console.log('切磋:', calls[0], '声望', rep0, '→', S.rep, '灵石+', S.stones-st1);
const fw=favOf('wangjia'), st2=S.stones, mn0=S.mine;
warFaction('wangjia');
console.log('破门:', calls[1], '好感', fw, '→', favOf('wangjia'), '灵石+', S.stones-st2, '矿+', S.mine-mn0);

/* 7. 年度：盟友进贡 + 势力年份不炸 */
setFav('liushi',95);
for(let k in favOf) {}
let yearOk=true, tribute=0;
for(let i=0;i<30;i++){
  try{ const before=S.stones; tick(); if(M){const o=M.opts[0];M=null;o.fn();} if(S.tributeY) tribute=Math.max(tribute,S.tributeY); }
  catch(e){ yearOk=false; console.log('✗ tick 抛错 '+e.message); break; }
}
console.log('30年 tick 无异常:', yearOk, '最高年进贡', tribute, '当前年', S.year);
console.log('存读档:', (function(){ const s=JSON.stringify(S); try{ S=JSON.parse(s); ensureS(); return byId(S.headId)!==undefined; }catch(e){ return 'ERR '+e.message; } })());
console.log('读档后地图渲染:', (function(){ try{ return viewMap().length>500; }catch(e){ return 'ERR '+e.message; } })());
/* 8. 老存档迁移：无 fav/mapSel */
delete S.fav; delete S.mapSel;
ensureS();
console.log('老档补 fav/mapSel:', !!S.fav, S.mapSel, '好感默认', favOf('qingyun'));
`;
new Function(code + harness)();
