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
global.setTimeout = () => 0;
global.clearTimeout = () => {};

const harness = `
fresh();
/* 建一个够大的族：12 人，属性随境界线性抬升 */
function bulge(realm){
  S.people.forEach(function(p){p.alive=true;});
  var base=S.people.slice();
  while(S.people.filter(function(p){return p.alive&&!p.isSpouse;}).length<12){
    var s=newPerson({gen:S.gen,birth:S.year-30,talent:60,root:'三灵根',blood:40,phys:'凡体',realm:realm});
    S.people.push(s);
  }
  S.people.forEach(function(p){
    if(p.isSpouse)return;
    p.realm=realm; p.str=45+realm*1.6; p.int=45+realm*1.3; p.phys='凡体';
  });
}
function trial(name,kind,lv,n){
  bulge(lv-2);
  var win=0,rounds=0,left=0;
  for(var k=0;k<30;k++){
    startBattle({place:'t',foes:mkFoes(kind,lv,n),onEnd:function(w){return w?'WIN':'LOSE';}});
    btGo();
    var guard=0;
    while(BT&&!BT.done&&guard++<300){bstep();}
    rounds+=BT.round;
    if(BT.sum==='WIN')win++;
    left+=BT.team.filter(function(c){return c.hp>0;}).length;
    BT=null;
  }
  console.log(name+' 敌方'+n+'人 lv'+lv+' → 胜率 '+Math.round(win/30*100)+'% 平均 '+Math.round(rounds/30)+' 回合 残存 '+ (left/30).toFixed(1)+' 人');
}
trial('演武台3v3','peer',10,3);
trial('演武台3v3','peer',16,3);
trial('演武台3v3','peer',24,3);
trial('敌族3v3','clan',12,3);
trial('妖兽2','beast',12,2);
trial('妖兽2','beast',20,2);
trial('劫道2','rogue',8,2);
trial('魔修1','evil',12,1);
trial('魔修1','evil',22,1);

/* 结果面板检查 */
const btC={innerHTML:''};
document.getElementById=function(id){return id==='btC'?btC:el();};
fresh(); bulge(8);
startBattle({place:'宗门 · 演武台',intro:'试一场。',foes:mkFoes('peer',9,3),onEnd:function(w){return 'RESULT-'+(w?'WIN':'LOSE');}});
console.log('--- 备战页 ---');
console.log('有开战按钮 =',/数据 开战/.test(btC.innerHTML)||/开战（3\\/3）/.test(btC.innerHTML));
console.log('候选行数 =',(btC.innerHTML.match(/data-act="btpick"/g)||[]).length);
btGo();
let g=0; while(BT&&!BT.done&&g++<300) bstep();
console.log('BT.sum =',BT.sum);
console.log('has 收下战果 =',/收下战果/.test(btC.innerHTML));
console.log('我方队列行 =',(btC.innerHTML.match(/class="tu/g)||[]).length);
BT=null;
`;
new Function(code + harness)();