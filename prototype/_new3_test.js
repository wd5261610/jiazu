const fs = require('fs');
const code = fs.readFileSync('I:/game/prototype/_extract.js', 'utf8');
const SHARED = { innerHTML: '', textContent: '', style: {}, dataset: {}, classList: { add() {}, remove() {} }, appendChild() {}, addEventListener() {}, remove() {}, querySelectorAll: () => [], setAttribute() {} };
const el = () => SHARED;
global.document = { getElementById: () => SHARED, addEventListener: () => {}, querySelectorAll: () => [], querySelector: () => el(), createElement: () => el(), body: { appendChild() {} } };
global.window = { scrollTo: () => {} };
let store = {};
global.localStorage = { getItem: k => k in store ? store[k] : null, setItem: (k, v) => store[k] = v, removeItem: k => delete store[k] };
new Function(code + `
fresh();
// 1 宗门职阶
S.stones=99999;S.rep=80;S.contrib=5000;S.sect=2;
const h=head(); h.realm=26;
const seq=[];
for(let i=0;i<7;i++){const r=upRank();seq.push(r);}
console.log('职阶链:',seq.join(' > '),'当前',RANKS[rankLv()].n,'rank',S.rank);
// 俸禄/修炼加成
const k1=kOf(h)*1;
const before=k1; S.rank=0; const k0=kOf(h);
console.log('修炼加成比 rank0→rank5:',(before/k0).toFixed(3),'年俸',RANKS[5].wage);
// 2 灵兽繁育
S.beasts=[{n:'青鳞幼蛇',t:1,lv:4},{n:'赤炎蛟',t:4,lv:5}];
S.stones=1000;S.herb=200;S.temple=1;
console.log('灵兽上限',beastCap());
const nb=breedBeast();
console.log('繁育:',nb&&nb.n,nb&&nb.t+'阶','变异',nb&&nb.breed,'反复配种:',breedBeast());
S.year++;
S.herb=200;
const nb2=breedBeast();
console.log('次年再配:',nb2&&nb2.n,nb2&&nb2.t+'阶');
console.log('灵兽列表',JSON.stringify(S.beasts));
// 3 血脉特质
S.stones=5000;S.fav={qingyun:95};S.people.forEach(p=>{p.spouse=null;p.alive=true;});
const r=marryFaction('qingyun');
console.log('联姻配偶特质:',r&&r.gift,GIFTS[r.gift]&&GIFTS[r.gift].n,'气血/攻',JSON.stringify(bst(r)));
// 子嗣继承
const mo=r, fa=S.people.find(p=>p.id===r.spouse);
let got=0,giftKid=null;
for(let i=0;i<200;i++){const c=childOf(fa,mo); if(c.gift){got++;giftKid=giftKid||c;}}
console.log('200 次生育带特质次数:',got,'样本:',giftKid&&giftKid.gift,giftKid&&giftKid.note);
// 4 天劫不再自动飞升
fresh(); S.rep=60;
const p2=newPerson({gen:2,realm:30,talent:99,root:'雷灵根',blood:80,phys:'道体',str:90,int:90});
p2.exp=1e9;S.people.push(p2);S.headId=p2.id;
for(let i=0;i<80;i++){tick();if(M){M=null;}if(BT)BT=null;}
const al=p2.alive, rl=p2.realm, fly=p2.fly;
console.log('80年后:',al?'仍在':'已故','境界',rl,'fly 标记',fly,'ascendN',S.ascendN||0);
// 5 页面渲染
['home','people','ind','dao','map'].forEach(t=>{S.tab=t;try{render();console.log('页面',t,'OK');}catch(e){console.log('页面',t,'ERR',e.message);}});
// 6 道页含职阶 / 灵兽繁育按钮
S.tab='dao';render();
const d=document.getElementById('app').innerHTML;
console.log('道页含职阶:',/宗门职阶/.test(d),'含配种:',/灵兽配种/.test(d));
`)();

