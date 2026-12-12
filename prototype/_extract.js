
/* ================= 数据 ================= */
const PHYS={
  '凡体':{t:0,mul:1.00,bt:0,   ih:0,   d:'无特殊体质'},
  '灵体':{t:1,mul:1.10,bt:.03, ih:.25, d:'寿元+10%，突破+3%'},
  '道体':{t:2,mul:1.20,bt:.06, ih:.12, d:'寿元+20%，突破+6%'},
  '圣体':{t:3,mul:1.35,bt:.09, ih:.06, d:'寿元+35%，突破+9%'},
  '仙体':{t:4,mul:1.50,bt:.12, ih:.02, d:'寿元+50%，突破+12%'},
  '武体':{t:1,mul:1.15,bt:.02, ih:.35, d:'战力+30%'},
  '药灵体':{t:1,mul:1.00,bt:.02,ih:.30, d:'炼丹+25%'},
  '庚金体':{t:1,mul:1.00,bt:.02,ih:.30, d:'炼器+25%'},
  '剑心体':{t:1,mul:1.05,bt:.05,ih:.25, d:'战力+50%'},
  '龙气':  {t:1,mul:1.05,bt:.01, ih:.20, d:'声望+15'},
  '琉璃体':{t:1,mul:1.00,bt:.04, ih:.20, d:'免疫走火入魔'},
  '灵犀体':{t:1,mul:1.00,bt:.02, ih:.15, d:'可预知事件'},
  '妖丹体':{t:2,mul:1.50,bt:.03, ih:.15, d:'寿元+50%'},
  '魔骨体':{t:1,mul:1.00,bt:.06, ih:.15, d:'突破+6%，正道敌视'},
  '仙灵体':{t:3,mul:1.30,bt:.10, ih:.08, d:'修炼+40%'}
};
/* 双体质（如「灵体·道体」）在表中无键，统一走合并属性，避免读取 undefined */
function phOf(p){
  const raw=(p&&p.phys)||'凡体';
  if(PHYS[raw])return PHYS[raw];
  const parts=String(raw).split('·').map(k=>PHYS[k]).filter(Boolean);
  if(!parts.length)return PHYS['凡体'];
  const o={t:0,mul:1,bt:0,ih:0,d:parts.map(x=>x.d).join('，')};
  parts.forEach(x=>{o.t=Math.max(o.t,x.t||0);o.mul*=x.mul;o.bt+=x.bt;o.ih=Math.max(o.ih,x.ih||0);});
  return o;
}
const ROOT={'凡骨':{c:.05,n:6},'五灵根':{c:.8,n:5},'四灵根':{c:1.2,n:4},'三灵根':{c:1.6,n:3},'双灵根':{c:2.2,n:2},'单灵根':{c:3.0,n:1},'雷灵根':{c:3.6,n:1},'冰灵根':{c:3.6,n:1},'风灵根':{c:3.6,n:1},'暗灵根':{c:3.6,n:1}};
const ROOTLIST=['五灵根','四灵根','三灵根','双灵根','单灵根'];
const ROOTW=[8,10,12,6,3];
/* 资质：把灵根、体质、天资、血脉、武力、智力折成一个 0-100 的数 */
const ROOTAPT={'凡骨':35,'五灵根':45,'四灵根':52,'三灵根':60,'双灵根':70,'单灵根':82,'雷灵根':90,'冰灵根':90,'风灵根':90,'暗灵根':90};
/* 大境界桎梏：冲到该境界至少要多少综合资质，不够就得靠丹药、族器、闭关硬顶 */
const GATES={10:45,13:52,16:58,19:64,22:70,25:76,28:82,31:88};
function aptOf(p){
  const ph=phOf(p);
  const rs=ROOTAPT[p.root]||55;
  const ps=clamp(40+ph.t*12+ph.bt*160,30,92);
  const v=(p.talent||1)*0.32+(p.blood||0)*0.16+rs*0.22+ps*0.18+((effStr(p)+effInt(p))/2)*0.12;
  return clamp(Math.round(v),1,100);
}
function gateOf(realm){return GATES[realm]||0;}
/* 下一个设桎梏的境界（不一定紧邻下一层，较近的关就是眼前这一道） */
function nextGateRealm(realm){
  for(let r=realm+1;r<=31;r++){ if(GATES[r])return r; }
  return 0;
}
/* 辈分字：每一代固定一个字，一眼就能看出辈分 */
const GENZI=['守','承','砚','念','景','怀','昭','望','启','允','知','斯','聿','言','弘','清','肃','穆','敬','思','宪','文','武','章','德','泽','延','绵','昌','盛','隆','熙'];
/* 辈分字用尽时的备份字（再往下传，改以"重"字起排） */
const GENZI2=['重','复','循','环','继','续','永','恒'];
const MINGZI=['拙','祖','舟','山','真','安','卿','川','岳','止','白','临','风','霜','禾','朴','野','松','砚','泠','敬','远','鹤','洲','澜','澈','轩','竹','柏','榕','霄','宸','瑜','瑾','珂','珩','琮','炀','炜','煌','煊','晏','昀','旸','晞','朔','霁','霖','霆','骁','骞'];
const SOURCES=[
  {k:'农家女',p:'农家',minRep:0,  w:34,phys:'凡体',tal:[10,40],bl:[0,0],  cost:[0,40],   pen:15},
  {k:'武林世家',p:'武馆',minRep:0,w:16,phys:'武体',tal:[35,60],bl:[10,30],cost:[100,300],pen:8},
  {k:'散修',  p:'散修',   minRep:0,  w:18,phys:'随机',tal:[40,65],bl:[20,40],cost:[50,200], pen:0},
  {k:'药王谷',p:'药王谷', minRep:20, w:10,phys:'药灵体',tal:[55,75],bl:[40,60],cost:[500,800],pen:5},
  {k:'器宗弟子',p:'器宗',minRep:25, w:8, phys:'庚金体',tal:[55,75],bl:[40,60],cost:[500,800],pen:5},
  {k:'修仙世家',p:'世家', minRep:35, w:10,phys:'道体',tal:[55,75],bl:[50,70],cost:[300,800],pen:5},
  {k:'剑修世家',p:'剑宗', minRep:45, w:7, phys:'剑心体',tal:[60,80],bl:[50,70],cost:[800,1200],pen:5},
  {k:'仙门弟子',p:'仙门', minRep:60, w:5, phys:'仙灵体',tal:[65,90],bl:[60,85],cost:[0,0],   pen:0},
  {k:'妖族',  p:'妖族',   minRep:30, w:4, phys:'妖丹体',tal:[50,80],bl:[30,60],cost:[800,1500],pen:10}
];
const rnd=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;
const ch=p=>Math.random()<p;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
/* 大数缩写：后期灵石动辄十万，顶栏放不下，统一折成万/亿 */
function fmt(n){
  n=Math.round(n||0);
  const a=Math.abs(n);
  if(a>=1e8)return (n/1e8).toFixed(a>=1e9?0:1).replace(/\.0$/,'')+'亿';
  if(a>=1e4)return (n/1e4).toFixed(a>=1e6?0:1).replace(/\.0$/,'')+'万';
  return String(n);
}

/* 宗门七阶：境界、声望、献纳、年俸 */
const SECT=[
  {n:'外门杂役',realm:3, rep:0, due:0,    wage:5},
  {n:'外门弟子',realm:6, rep:8, due:120,  wage:12},
  {n:'内门弟子',realm:9, rep:20,due:350,  wage:28},
  {n:'执事',    realm:12,rep:35,due:900,  wage:55},
  {n:'长老',    realm:14,rep:50,due:2000, wage:110},
  {n:'太上长老',realm:16,rep:70,due:4500, wage:220},
  {n:'宗主',    realm:19,rep:88,due:9000, wage:420}
];
/* 丹方 */
const PILLS=[
  {k:'juqi',  n:'聚气丹',herb:3, stone:40,  d:'修为大进',   tgt:'head'},
  {k:'guyuan',n:'固元丹',herb:5, stone:120, d:'下次突破+15%',tgt:'head'},
  {k:'xuming',n:'续命丹',herb:12,stone:400, d:'寿元+20%',    tgt:'head'},
  {k:'ximai', n:'洗髓丹',herb:18,stone:900, d:'天资+6',      tgt:'best'},
  {k:'ning',  n:'凝灵丹',herb:25,stone:2000,d:'灵根降一档',  tgt:'best'}
];
/* 族器：每种只能铸一件，效果永久对全族生效 */
const TALIS=[
  {k:'po', n:'爆炎符',herb:2,mine:3,stone:80, d:'开战即燃，敌阵全体立减三成气血'},
  {k:'jin',n:'金刚符',herb:3,mine:2,stone:80, d:'开战为全队加护，气血上限 +20%'},
  {k:'ju', n:'聚灵符',herb:4,mine:1,stone:120,d:'悬于祠堂，次年全族修炼 +12%'}
];

const RELICS=[
  {k:'jian',n:'聚灵剑',mine:4, stone:150, d:'全族修炼 +12%'},
  {k:'jia', n:'护身甲',mine:3, stone:120, d:'全族突破 +6%'},
  {k:'dai', n:'储物袋',mine:5, stone:250, d:'云游收获 +30%'},
  {k:'pan', n:'周天盘',mine:10,stone:900, d:'炼丹炼器成功率 +15%'},
  {k:'zhen',n:'护族阵',mine:8, stone:600, d:'事件损失减半'},
  {k:'ding',n:'镇族鼎',mine:14,stone:1500,d:'全族修炼 +8%',need:4}
];
/* 产业：米铺沿用 S.shop，其余存 S.ind */
const IND=[
  {k:'shop', n:'米铺',d:'年入灵石 +70/级',max:15},
  {k:'cha',  n:'茶寮',d:'年入灵石 +45/级',max:15},
  {k:'zhi',  n:'织坊',d:'年入灵石 +35/级、药材 +1/级',max:15},
  {k:'pu',   n:'药铺',d:'年入灵石 +30/级，药材足时 ×1.6',max:15},
  {k:'biao', n:'镖局',d:'年入灵石 26/级 + 武风加成',max:15},
  {k:'yao',  n:'药圃',d:'年入药材 +3/级',max:15},
  {k:'kuang',n:'矿场',d:'年出矿料 +0.8/级',max:15},
  {k:'ling', n:'灵矿',d:'年出矿料 +1.2/级',max:15},
  {k:'wu',   n:'武馆',d:'武力年增概率 +6%/级、上限更高',max:15},
  {k:'shu',  n:'书院',d:'智力年增概率 +6%/级、上限更高',max:15},
  {k:'dan',  n:'丹坊',d:'年产能 +1.1 枚/级，炼丹率 +2%/级',max:15},
  {k:'shi',  n:'坊市',d:'年入灵石 +50/级，需祠堂 6 级',max:15,need:6}
];
const IND_BASE={shop:400,cha:440,zhi:400,pu:380,biao:480,yao:380,kuang:420,ling:520,wu:500,shu:520,dan:600,shi:650};
/* 越往上越贵：15 级约为 1 级的十几倍，钱才有去处 */
function indCost(k){const l=indLv(k)+1,x=IND.find(y=>y.k===k);if(l>x.max)return 0;return Math.round(IND_BASE[k]*Math.pow(l,1.35)/10)*10;}
/* 产业维护：每级每年折 5 灵石 */
function indUpkeep(){return IND.reduce((a,x)=>a+indLv(x.k),0)*5;}
/* 祠堂装饰：一次性购置，永久生效 */
const DECOS=[
  {k:'bian',n:'匾额·耕读传家',cost:400, d:'全族智力 +5'},
  {k:'bing',n:'兵器架',       cost:350, d:'全族武力 +5'},
  {k:'deng',n:'长明灯',       cost:300, d:'每年福缘 +2'},
  {k:'ju',  n:'聚灵阵',       cost:1200,d:'全族修炼 +8%'},
  {k:'hong',n:'姻缘红线',     cost:600, d:'议亲多一位候选，聘礼 -15%'},
  {k:'hua', n:'祖先画像',     cost:800, d:'子女血脉 +3'},
  {k:'cang',n:'藏书阁',       cost:900, d:'事件概率 +5%'}
];
/* 仙缘：五种，各自提升事件概率并带一项专属加成 */
/* ===== 势力 · 地图 =====
   参考市面上的修仙家族经营（宗门/世家盘踞一方、拜山送礼攒人情、坊市贸易、
   实力足够才敢征伐、联姻结盟）——把六股势力摆成一张舆图 */
const FACTIONS=[
  {k:'qingyun',n:'青云宗',t:'正道宗门',lv:19,cl:'#5A7D9A',sx:'云',x:16,y:18,
   d:'中州正道魁首，最重天资。门下弟子多、规矩大。',res:'功法',fav:30},
  {k:'liushi', n:'柳氏商行',t:'行商世家',lv:8, cl:'#8A7A50',sx:'柳',x:82,y:16,
   d:'走南闯北，什么都卖。与他们交好，坊市价能压下一截。',res:'药材',fav:40},
  {k:'bailu',  n:'白鹿书院',t:'读书人',  lv:10,cl:'#4F6B57',sx:'白',x:15,y:46,
   d:'读书也修仙，符箓一绝，藏书极多。',res:'符纸',fav:30},
  {k:'wangjia',n:'王家',    t:'临溪世家',lv:11,cl:'#8A6A4A',sx:'王',x:74,y:80,
   d:'临溪县同行，米铺生意上的老对头，两家明争暗斗百年。',res:'米粮',fav:20},
  {k:'yaohu',  n:'妖狐谷',  t:'妖族',    lv:14,cl:'#7A4A6A',sx:'狐',x:85,y:50,
   d:'狐族盘踞山中，与人族若即若离，血脉诡异。',res:'妖丹',fav:15},
  {k:'xuedao', n:'血刀门',  t:'魔道',    lv:16,cl:'#8C3B33',sx:'厉',x:26,y:78,
   d:'行事无忌，喜以杀立威。与之往来，总得流血。',res:'妖骨',fav:10}
];
const FACT={};FACTIONS.forEach(f=>{FACT[f.k]=f;});
function favOf(k){return (S.fav&&S.fav[k]!==undefined)?S.fav[k]:(FACT[k]?FACT[k].fav:0);}
function setFav(k,v){if(!S.fav)S.fav={};S.fav[k]=clamp(Math.round(v),0,100);}
function favWord(v){return v>=90?'盟友':v>=60?'交好':v>=30?'往来':v>=15?'冷淡':'敌视';}

const FATES=[
  {k:'jian',n:'剑缘',d:'战斗判定与突破'},
  {k:'dan', n:'丹缘',d:'炼丹成丹率'},
  {k:'qi',  n:'器缘',d:'炼器成器率'},
  {k:'yao', n:'妖缘',d:'妖族往来与云游'},
  {k:'dao', n:'道缘',d:'事件与顿悟'}
];
/* 宗门阁职：用贡献兑换，各 5 级 */
const POSTS=[
  {k:'dan', n:'丹药阁', d:'年产丹 +0.7 枚/级，炼丹率 +4%/级', cost:[30,60,110,180,280]},
  {k:'qi',  n:'炼器阁', d:'炼器率 +4%/级，矿料 +0.3/年/级',   cost:[30,60,110,180,280]},
  {k:'jing',n:'藏经阁', d:'全族修炼 +3%/级',                  cost:[50,100,180,280,420]},
  {k:'fa',  n:'执法堂', d:'战力 +4%/级，声望年 +1/级',         cost:[40,90,160,250,380]}
];
/* 丹药卖给宗门的价：贡献、灵石 */
const PILLSELL={juqi:[6,40],guyuan:[10,80],xuming:[25,200],ximai:[20,150],ning:[30,300]};
/* 贡献兑换处：阁职满级后贡献的出口 */
const EXCH=[
  {k:'herb', n:'换药材',  d:'药材 +40',        c:10},
  {k:'mine', n:'换矿料',  d:'矿料 +6',         c:20},
  {k:'stone',n:'换灵石',  d:'灵石 +300',       c:25},
  {k:'exp',  n:'换修为',  d:'家主修为 +150',   c:40},
  {k:'fate', n:'换仙缘',  d:'随机仙缘 +1',     c:80}
];
/* 可收服的灵兽：品阶 t 越高，加成越强 */
const BEASTS=[
  {n:'青鳞幼蛇',t:1},{n:'灰羽隼',t:1},{n:'铁背山猫',t:1},
  {n:'白额灵猿',t:2},{n:'赤瞳火狸',t:2},{n:'墨纹玄龟',t:2},
  {n:'雷纹豹',  t:3},{n:'冰髓白鹿',t:3},{n:'地行穿山甲',t:3},
  {n:'九尾云狐',t:4},{n:'赤炎蛟', t:4},{n:'青鸾',t:5}
];
const REGIONS=[
  {n:'临溪近郊',y:3, dmg:.04,herb:[2,4],  stone:[20,40], mine:.2,d:'太平地方，出息有限',f:'jian'},
  {n:'十万大山',y:5, dmg:.12,herb:[6,10], stone:[10,25], mine:.6,d:'药材极多，妖兽横行',f:'yao'},
  {n:'东海之滨',y:6, dmg:.10,herb:[2,5],  stone:[50,90], mine:.7,d:'灵石矿脉，海族不好惹',f:'qi'},
  {n:'南疆瘴地',y:8, dmg:.22,herb:[10,18],stone:[20,40], mine:.4,d:'珍稀灵草，瘴气噬人',f:'dan'},
  {n:'中州仙城',y:10,dmg:.06,herb:[1,3],  stone:[80,140],mine:.5,d:'声望与门路，规矩森严',f:'dao'}
];

/* ================= 状态 ================= */
let S=null, M=null, VIEW='home', PID=1;
const KEY='xuemail_v1';

function need(n){return Math.floor(60*Math.pow(1.32,n-1));}
/* 寿元：每突破一小阶都有增长，曲线连续，不再是跳档 */
function baseLife(n){
  n=clamp(Math.round(n),1,31);
  if(n<=9)  return 100+(n-1)*9;      // 炼气 100 → 172
  if(n<=12) return 200+(n-10)*30;    // 筑基 200 → 260
  if(n<=15) return 380+(n-13)*55;    // 金丹 380 → 490
  if(n<=18) return 700+(n-16)*90;    // 元婴 700 → 880
  if(n<=21) return 1250+(n-19)*150;  // 化神 1250 → 1550
  if(n<=24) return 2000+(n-22)*220;  // 炼虚 2000 → 2440
  if(n<=27) return 3100+(n-25)*300;  // 合体 3100 → 3700
  if(n<=30) return 4500+(n-28)*420;  // 大乘 4500 → 5340
  return 6500;                       // 渡劫
}
function lifeOf(p){return Math.floor(baseLife(p.realm)*phOf(p).mul*(1+(p.lifeB||0)+(giftOf(p)&&giftOf(p).life||0))*(hasGong('chang')?1.08:1));}
function ageOf(p){return S.year-p.birth;}
function fertMax(p){return Math.max(46,Math.min(48+10*p.realm,Math.floor(lifeOf(p)*0.5)));}
function realmName(n){
  const A=['一','二','三','四','五','六','七','八','九'];
  if(n<=9)return '炼气'+A[n-1]+'层';
  if(n<=12)return '筑基'+['初期','中期','后期'][n-10];
  if(n<=15)return '金丹'+['初期','中期','后期'][n-13];
  if(n<=18)return '元婴'+['初期','中期','后期'][n-16];
  if(n<=21)return '化神'+['初期','中期','后期'][n-19];
  if(n<=24)return '炼虚'+['初期','中期','后期'][n-22];
  if(n<=27)return '合体'+['初期','中期','后期'][n-25];
  if(n<=30)return '大乘'+['初期','中期','后期'][n-28];
  return '渡劫';
}
/* 取名：本代辈分字固定，重名则换字，仍重名就取双字名，保证族中不出现同名同姓 */
function nameTaken(n){
  for(let i=0;i<S.people.length;i++)if(S.people[i].name===n)return true;
  return false;
}
function genChar(gen){
  const i=Math.max(0,(gen||S.gen||1)-1);
  if(i<GENZI.length)return GENZI[i];
  return GENZI2[(i-GENZI.length)%GENZI2.length];
}
function mkName(gen){
  const g=genChar(gen||(S?S.gen:1));
  for(let i=0;i<80;i++){
    const n='陈'+g+MINGZI[rnd(0,MINGZI.length-1)];
    if(!nameTaken(n))return n;
  }
  /* 同辈挤爆了单字名池：改成双名，辈分字照样保留 */
  for(let i=0;i<400;i++){
    const n='陈'+g+MINGZI[rnd(0,MINGZI.length-1)]+MINGZI[rnd(0,MINGZI.length-1)];
    if(!nameTaken(n))return n;
  }
  for(let i=0;i<900;i++){
    const n='陈'+g+MINGZI[rnd(0,MINGZI.length-1)]+MINGZI[rnd(0,MINGZI.length-1)]+MINGZI[rnd(0,MINGZI.length-1)];
    if(!nameTaken(n))return n;
  }
  return '陈'+g+'重'+(S.people.length+1);
}
function newPerson(o){
  const p=Object.assign({
    id:PID++, name:'', gen:S.gen, birth:S.year, alive:true,
    talent:50, root:'三灵根', blood:20, phys:'凡体', realm:1, exp:0,
    str:50, int:50,
    father:null, mother:null, spouse:null, children:[],
    isHead:false, isSpouse:false
  },o);
  if(!p.name)p.name=mkName(p.gen);
  return p;
}
function indLv(k){return k==='shop'?S.shop:(S.ind[k]||0);}
function hasDeco(k){return !!(S.deco&&S.deco[k]);}
function fateSum(){const f=S.fate||{};return (f.jian||0)+(f.dan||0)+(f.qi||0)+(f.yao||0)+(f.dao||0);}
function eventChance(){return clamp(.5+fateSum()*.0008+indLv('shu')*.01+(hasDeco('cang')?.05:0),.3,.88);}
function effStr(p){let v=(p.str||50)+(hasDeco('bing')?5:0)+(policySet('wu')?6:0);const b=activeBeast();if(b)v+=b.t;return v;}
function effInt(p){const g=giftOf(p);return (p.int||50)+(hasDeco('bian')?5:0)+(policySet('wen')?6:0)+(g&&g.int?g.int:0);}
/* 本族血脉人数上限随祠堂提升：45 + 3×祠堂级（姻亲不计入） */
function popCap(){return 45+(S.temple||0)*3;}
function clanLive(){return S.people.filter(p=>p.alive&&!p.isSpouse).length;}
const CAP=120;
function strCap(p){return Math.min(99,40+p.talent*0.6+7*indLv('wu')+(hasDeco('bing')?5:0));}
function intCap(p){return Math.min(99,40+p.talent*0.6+7*indLv('shu')+(hasDeco('bian')?5:0));}
function byId(id){return S.people.find(p=>p.id===id);}
function head(){return byId(S.headId);}
/* 入祠：族人身故后牌位进祠堂，按牌位数给全族修炼加成（kOf 内生效） */
function bury(p,note){
  if(!p.alive)return;
  p.alive=false;p.death=S.year;
  dropGearOf(p.id);
  /* 身故即断配偶关系：亡者不再占着活人的配偶位，活人可续弦 */
  if(p.spouse){
    const s=byId(p.spouse);
    if(s&&s.alive){s.wasSpouse=s.wasSpouse||[];s.wasSpouse.push(p.id);s.spouse=null;}
    p.spouse=null;
  }
  S.tombs=(S.tombs||0)+1;
  return note;
}

/* ================= 初始化 ================= */
function fresh(){
  PID=1;
  S={year:1,gen:1,stones:200,luck:12,rep:8,shop:1,temple:0,ancestor:0,tombs:0,headId:0,people:[],log:[],cands:[],candMap:{},sel:0,evcd:{},dead:false,tab:'home',herb:3,mine:1,relics:{},sect:-1,travel:null,
    ind:{yao:0,kuang:0,wu:0,shu:0,dan:0},deco:{},fate:{jian:0,dan:0,qi:0,yao:0,dao:0},arenaY:0,arenaWin:0,streak:0,
    pills:{juqi:0,guyuan:0,xuming:0,ximai:0,ning:0},auto:{guyuan:1,xuming:1,juqi:1,ximai:1,ning:1},
    contrib:0,posts:{dan:0,qi:0,jing:0,fa:0},pillYear:0,secl:0,beasts:[],beastOn:0,jail:[],jailY:0,
    autoMarry:{on:1,budget:0,prefer:'apt'},wedY:0,wedSt:0,
    fav:{},mapSel:'wangjia',srY:0,auc:null,veins:{},forms:{},xue:0,
    gong:{},ally:{},questY:0,dabiY:0,ascendN:0,chronicle:[],peakPop:0,totalBirths:0,
    branchP:0,xueY:0,world:[],fpow:{},
    talis:{po:0,jin:0,ju:0},taliBoost:0,puppets:[],tower:0,towerY:0,
    pillUsedY:0,pillSoldY:0,pillSoldSt:0,
    rank:0,breedY:0,guests:[],policy:'',polY:0,
    trips:[],plot:null,pages:0,own:{},ruleY:0,tripFac:'qingyun',gear:[],
    heir:0,heirY:0,shen:{},godY:0,boomY:0,loans:[],invests:[],office:0,yamen:50,raidY:0,spyY:0,
    fold:{},pSort:'gen',pOnly:0};
  S.people=[];
  const h=newPerson({name:'陈守拙',gen:1,birth:S.year-38,talent:62,root:'三灵根',blood:34,phys:'凡体',realm:6,exp:0,isHead:true});
  h.birth=S.year-38;
  h.reignFrom=S.year;h.maxRealm=h.realm;
  S.people.push(h);
  S.headId=h.id;
  const w=newPerson({name:'柳氏',gen:1,birth:S.year-36,talent:44,root:'四灵根',blood:12,phys:'凡体',realm:2,isSpouse:true});
  w.spouse=h.id; h.spouse=w.id;
  S.people.push(w);
  [[14,58,'三灵根'],[11,49,'四灵根'],[7,44,'五灵根']].forEach(([age,tal,root])=>{
    const c=newPerson({gen:2,birth:S.year-age,talent:tal,root:root,blood:28,phys:'凡体',realm:1});
    c.father=h.id; c.mother=w.id;
    S.people.push(c); h.children.push(c.id); w.children.push(c.id);
  });
  log('第 '+S.year+' 年','陈守拙于祠堂前觉醒「多子多福」，陈家自此以血脉求仙。');
  save();
}
function log(t,text){S.log.unshift({y:S.year,t:t||('第'+S.year+'年'),x:text}); if(S.log.length>120)S.log.pop();}

/* ================= 修炼与突破 ================= */
function kOf(p){
  const sec=(1+0.05*((S.sect||0)+1))*(1+0.012*rankLv());
  const post=1+0.03*((S.posts&&S.posts.jing)||0);
  const rel=1+(hasRelic('jian')?0.12:0)+(hasRelic('ding')?0.08:0);
  const bst0=activeBeast();
  const form=1+0.06*formLv('ju');
  const gongMul=1+(hasGong('yin')?0.05:0)+(hasGong('taixu')?0.08:0);
  const asc=1+0.03*(S.ascendN||0);
  const pol=(policySet('wen')?1.06:1)*(hasOwn('cjxin')?1.06:1)*(p.id===S.heir?1.25:1);
  return ROOT[p.root].c*(p.talent/50)*(1+p.blood/200)*(p.phys==='仙灵体'?1.4:1)*(1+0.08*(S.ancestor||0))*sec*post*rel*(hasDeco('ju')?1.08:1)*(1+effInt(p)/800)*(1+Math.min(0.5,0.01*(S.tombs||0)))*(1+0.02*(bst0?bst0.t:0))*(S.taliBoost?1.12:1)*form*gongMul*asc*pol;
}
function hasRelic(k){return !!(S.relics&&S.relics[k]);}
function lossMul(){return hasRelic('zhen')?0.5:1;}
function capOf(p){
  const adj={'单灵根':4,'双灵根':2,'三灵根':0,'四灵根':-2,'五灵根':-4,'凡骨':-6,
             '雷灵根':5,'冰灵根':5,'风灵根':5,'暗灵根':5}[p.root];
  let c=2+p.talent/5.5+(adj===undefined?0:adj);
  /* 大乘、渡劫二境不看天资单算，只看综合资质：资质到了才爬得上去 */
  const apt=aptOf(p);
  if(apt>=88)c=Math.max(c,31);
  else if(apt>=80)c=Math.max(c,29);
  else if(apt>=72)c=Math.max(c,27);
  return clamp(Math.round(c),3,31);
}
function tryBreak(p,notes){
  const n=p.realm+1;
  if(n>capOf(p))return false;
  const major=[12,15,18,21,24,27,30,31].includes(n)?0.12:0;
  let P=0.80+p.talent/250-(p.realm-1)*0.022+phOf(p).bt-major
        +(p.breakBuf||0)+effStr(p)/2200;
  /* 大境界桎梏：综合资质不够，破境极难，需靠丹药、族器、闭关硬顶 */
  const gate=gateOf(n), apt=aptOf(p);
  let gated=false;
  if(gate){
    if(apt>=gate){ P+=0.05; }
    else{
      const gap=(gate-apt)/gate;
      P*=clamp(1-gap*2.2,0.1,1);
      gated=true;
    }
  }
  P+=(hasRelic('jia')?0.06:0)+((p.isHead&&S.secl)?0.06:0)+(hasGong('taixu')?0.06:0)+Math.min(0.10,0.01*sysLv())+((giftOf(p)&&giftOf(p).brk)||0);
  if(S.pills&&S.pills.guyuan>0){S.pills.guyuan--;S.pillUsedY=(S.pillUsedY||0)+1;P+=0.12;}
  P=clamp(P,0.03,0.96);
  if(ch(P)){
    p.realm=n; p.exp=Math.max(0,p.exp-need(p.realm-1)); p.breakBuf=0;
    if(n===10||n===13||n===16){
      S.rep=Math.min(100,S.rep+10);
      notes.push(p.name+' 突破 '+realmName(n)+'，声望 +10');
    }
    if(n===31)notes.push(p.name+' 修至渡劫期，可应天劫');
    return true;
  }else{
    p.exp=Math.round(p.exp*0.75);
    if(gated&&ch(0.35))notes.push(p.name+' 资质不足，'+realmName(n)+'桎梏未破');
    if(ch(0.05)&&p.talent>20){p.talent-=3;notes.push(p.name+' 突破失败，伤及根基');}
    return false;
  }
}

/* ================= 生育与婚配 ================= */
function childOf(fa,mo){
  const mt=ch(0.05), mv=ch(0.02);
  let talent=Math.round((fa.talent+mo.talent)/2*0.92+rnd(-8,8));
  let note='';
  if(mt){
    const pool=S.people.filter(p=>p.gen>=fa.gen-2&&p.gen<=fa.gen);
    pool.sort((a,b)=>b.talent-a.talent);
    talent=Math.round((pool[0]?pool[0].talent:80)*rnd(90,100)/100); note='（返祖）';
  }
  if(mv){ talent=clamp(talent+rnd(18,28),1,100); S.rep+=15; note='（天纵变异）'; }
  talent=clamp(talent,1,100);
  let root;
  const a=ROOT[fa.root].n, b=ROOT[mo.root].n;
  if(ch(0.03)) root=['雷灵根','冰灵根','风灵根','暗灵根'][rnd(0,3)];
  else{
    let n=(ch(fa.root===mo.root?0.5:0.35)?a:b)+ (ch(0.15)?1:0);
    n=clamp(n,1,5);
    root=ROOTLIST[5-n];
  }
  const pen=Math.max(fa.blood,mo.blood)>60?0:(fa.blood<20&&mo.blood<20?10:0);
  let blood=clamp(Math.round((fa.blood+mo.blood)/2-8+(S.temple*2)-pen+(hasDeco('hua')?3:0)+Math.floor(sysLv()/3))+(policySet('xue')?5:0),0,100);
  if(policySet('xue'))talent=clamp(talent+3,1,100);
  let phys='凡体';
  const cands=[];
  [fa,mo].forEach(pp=>{ if(phOf(pp).ih&&ch(phOf(pp).ih)) cands.push(pp.phys); });
  if(cands.length>=2) phys=ch(0.05)?cands[0]+'·'+cands[1]:cands[0];
  else if(cands.length===1) phys=cands[0];
  else if(blood>=80&&ch(0.12)) phys=['灵体','道体'][rnd(0,1)];
  const st=clamp(Math.round((fa.str+mo.str)/2*0.95+rnd(-10,10)),1,100);
  const it=clamp(Math.round((fa.int+mo.int)/2*0.95+rnd(-10,10)),1,100);
  /* 跨宗血脉特质：父母任一方带特质，子嗣半数继承 */
  let gift=null;
  const gs=[fa.gift,mo.gift].filter(function(x){return !!x&&!!GIFTS[x];});
  if(gs.length&&ch(0.5)){
    gift=gs[rnd(0,gs.length-1)];
    const G=GIFTS[gift];
    if(G.tal)talent=clamp(talent+G.tal,1,100);
    if(G.blood)blood=clamp(blood+G.blood,0,100);
    note=note+'（承'+G.n+'）';
  }
  return {talent,root,blood,phys,note,str:st,int:it,gift:gift};
}
function bear(fa){
  const mo=byId(fa.spouse);
  if(!mo||!mo.alive)return null;
  if(clanLive()>=popCap()+5&&!splitOff())return null;
  const c=childOf(fa,mo);
  const child=newPerson({gen:Math.max(fa.gen,mo.gen)+1,talent:c.talent,root:c.root,blood:c.blood,phys:c.phys,realm:1,str:c.str,int:c.int,gift:c.gift});
  child.father=fa.id; child.mother=mo.id;
  S.people.push(child);
  fa.children.push(child.id); mo.children.push(child.id);
  S.totalBirths=(S.totalBirths||0)+1;
  let gain=10;
  if(c.talent>=70)gain+=15;
  if(c.talent>=85)gain+=40;
  S.luck+=gain;
  log('',fa.name+' 添丁，'+child.name+' 降世'+c.note+'，天资 '+c.talent+'，'+c.root+'，血脉 '+c.blood+'%，福缘 +'+gain);
  return child;
}

/* ================= 年份推进 ================= */
function earnBreak(){
  const alive=S.people.filter(p=>p.alive);
  const popN=alive.length;
  const base=70;
  const shop=indLv('shop')*70;
  const rep=Math.floor(S.rep*1.5);
  const cost=Math.floor(popN*1.2);
  let labor=0,workers=0;
  alive.forEach(p=>{
    if(ageOf(p)<16)return;
    workers++;
    labor+=3+Math.floor(effStr(p)/40)+Math.floor(effInt(p)/40);
  });
  /* 新增产业：茶寮、织坊、药铺、镖局、坊市 */
  const cha=indLv('cha')*45;
  const zhi=indLv('zhi')*35;
  const pu=Math.round(indLv('pu')*30*(S.herb>50?1.6:1));
  const avgStr=workers?Math.round(alive.filter(p=>ageOf(p)>=16).reduce((a,p)=>a+effStr(p),0)/workers):50;
  const biao=Math.round(indLv('biao')*(26+avgStr*0.7));
  const shi=indLv('shi')*55;
  const upkeep=indUpkeep();
  const guestGain2=guestGain();
  let total=base+shop+rep-cost+labor+cha+zhi+pu+biao+shi-upkeep+guestGain2;
  if(S.policy==='shang')total=Math.round(total*1.15);
  if(S.boomY===S.year)total=Math.round(total*2);
  return {base,shop,rep,cost,labor,workers,cha,zhi,pu,biao,shi,avgStr,upkeep,guestGain:guestGain2,total};
}
/* 灵兽牧场：随行灵兽之外，每只灵兽每年另产药材与灵石 */
function beastIncome(){return (S.beasts||[]).length*40;}
function beastHerb(){return (S.beasts||[]).length*2;}
/* 傀儡：不吃粮不领钱，做工折灵石 */
function puppetCap(){return 2+Math.floor((S.temple||0)/4);}
function puppetIncome(){return (S.puppets||[]).reduce((a,x)=>a+120+x.lv*45,0);}
function makePuppet(){
  if((S.puppets||[]).length>=puppetCap())return 'full';
  if(S.mine<10||S.stones<400)return 'lack';
  S.mine-=10;S.stones-=400;
  if(!ch(forgeRate()))return 'fail';
  S.puppets.push({lv:1});
  return true;
}
function upPuppet(i){
  const x=(S.puppets||[])[i];
  if(!x||x.lv>=6||S.mine<8)return false;
  S.mine-=8;x.lv++;return true;
}
function pillCap(){return 2+indLv('dan')+((S.posts&&S.posts.dan)||0);}
/* 丹坊每升一级，年产必涨一点五枚，不会再出现升了却不见数的情况 */
function pillRate(){
  const h=head();
  const r=2+indLv('dan')*1.5+((S.posts&&S.posts.dan)||0)*0.7+((h?effInt(h):50)/90);
  return Math.floor(r);
}
/* 丹方解锁：聚气、固元一开始就炼，续命 2 级、洗髓 4 级、凝灵 6 级起开炉 */
function pillPool(){
  const lv=indLv('dan');
  const w=[['guyuan',32],['juqi',26]];
  if(lv>=2)w.push(['xuming',16]);
  if(lv>=4)w.push(['ximai',13]);
  if(lv>=6)w.push(['ning',9]);
  return w;
}
function rollPill(){
  const w=pillPool();
  const t=w.reduce((a,x)=>a+x[1],0);
  let r=Math.random()*t;
  for(let i=0;i<w.length;i++){r-=w[i][1];if(r<=0)return w[i][0];}
  return w[0][0];
}
function tick(){
  if(S.dead)return;
  S.year++;
  const notes=[];
  const popN=S.people.filter(p=>p.alive).length;
  S.stones+=Math.max(0,earnBreak().total);
  S.luck+=Math.max(0,Math.floor(popN/4));
  S.herb+=Math.floor(4+S.shop*0.6+3*indLv('yao')+1.2*indLv('zhi'));
  /* 族人日常炼气耗药材：每个成年族人每年 0.35 份，至少留 20 份供手炼 */
  const adultN=S.people.filter(p=>p.alive&&ageOf(p)>=16).length;
  S.herb-=Math.min(Math.floor(adultN*0.35),Math.max(0,S.herb-20));
  /* 地牢囚徒服苦役：每年折算灵石 */
  if(S.jail&&S.jail.length)S.stones+=jailIncome();
  else if(S.jail&&!S.jail.length){}
  S.mine+=Math.floor(1+0.8*indLv('kuang')+1.2*indLv('ling')+0.1*S.shop);
  if(ch(0.3+0.04*S.shop))S.mine+=1;
  /* 灵兽牧场 · 傀儡做工：两项都是新增的进项 */
  if((S.beasts||[]).length){S.stones+=beastIncome();S.herb+=beastHerb();}
  if((S.puppets||[]).length)S.stones+=puppetIncome();
  if(hasDeco('deng'))S.luck+=2;
  if(S.sect>=0){
    S.stones+=SECT[S.sect].wage;
    const rk=RANKS[rankLv()];
    S.stones+=rk.wage; S.contrib+=2*rankLv();
  }
  if(S.posts.fa)S.rep=Math.min(100,S.rep+S.posts.fa);
  if(S.posts.qi&&ch(S.posts.qi*0.2))S.mine+=1;
  S.pillYear=0;
  S.pillUsedY=0;S.pillSoldY=0;S.pillSoldSt=0;
  /* 丹房年产：每枚耗药材 1；出来的丹按丹坊等阶分给五种丹方 */
  const pn0=pillRate();
  let pn=0;
  for(let i=0;i<pn0;i++){if(S.herb<1)break;S.herb-=1;pn++;}
  if(pn>0){
    for(let i=0;i<pn;i++){const k=rollPill();S.pills[k]=(S.pills[k]||0)+1;}
    /* 高阶丹方另有额外成丹 */
    if(indLv('dan')>=4&&ch(.35))S.pills.ximai=(S.pills.ximai||0)+1;
    if(indLv('dan')>=6&&ch(.30))S.pills.ning=(S.pills.ning||0)+1;
  }
  if(S.travel){S.travel.left--;if(S.travel.left<=0)endTravel();}
  /* 六方势力：盟友进贡、被冷落者寻衅 */
  factionYear(notes);
  /* 同盟：每年送礼、好感不坠 */
  const allyNotes=allyYear();
  if(allyNotes.length)notes.push(allyNotes.join('；'));
  /* 支脉养势、九州纪事 */
  branchYear();
  worldYear();
  /* 灵脉据点：分红与被夺 */
  veinYear(notes);
  /* 客卿年俸、兽潮 */
  guestYear(notes);
  tideYear(notes);
  tripYear(notes);
  plotYear(notes);
  heirYear(notes);
  taxYear(notes);
  loanYear(notes);
  invYear(notes);
  spyYear(notes);
  /* 阵法维护、族学授课、分家回奉 */
  formYear(notes);
  xueYear();
  if(S.splitN){const bt=branchTribute();S.stones+=bt;S.branchY=bt;}
  /* 拍卖会：每十年一届，只当年有效 */
  if(S.year%10===0)genAuction();

  const alive=S.people.filter(p=>p.alive);
  alive.forEach(p=>{
    if(ageOf(p)<16)return;
    const dStr=clamp(.26+.06*indLv('wu'),.26,.86), dInt=clamp(.26+.06*indLv('shu'),.26,.86);
    if(ch(dStr)&&p.str<strCap(p))p.str++;
    else if(ch(.06))p.str=Math.max(1,p.str-1);
    if(ch(dInt)&&p.int<intCap(p))p.int++;
    else if(ch(.06))p.int=Math.max(1,p.int-1);
  });
  alive.forEach(p=>{
    if(ageOf(p)<16)return;
    /* 闭关：家主修为增益大幅提升 */
    const sm=(p.isHead&&S.secl)?2.4:1;
    p.exp+=20*(1+0.12*p.realm)*kOf(p)*sm;
    if(S.auto.juqi&&S.pills.juqi>0&&p.exp>=need(p.realm)*0.6){
      S.pills.juqi--;S.pillUsedY=(S.pillUsedY||0)+1;p.exp+=need(p.realm)*0.5;
    }
    let g=0;
    while(p.realm<31&&p.exp>=need(p.realm)&&g++<3){
      if(!tryBreak(p,notes))break;
    }
    if(p.exp>need(p.realm)*3)p.exp=need(p.realm)*3;
  });

  if(S.auto.ximai&&S.pills.ximai>0){
    const k=S.people.filter(p=>p.alive&&!p.isSpouse&&ageOf(p)<16&&p.talent<50).sort((a,b)=>b.talent-a.talent)[0];
    if(k){S.pills.ximai--;k.talent=clamp(k.talent+6,1,100);log('','丹房给 '+k.name+' 服下洗髓丹，天资 +6');}
  }
  if(S.auto.ning&&S.pills.ning>0){
    const k=S.people.filter(p=>p.alive&&!p.isSpouse&&p.realm>=3&&(p.root==='五灵根'||p.root==='凡骨')).sort((a,b)=>b.talent-a.talent)[0];
    if(k){
      const i=ROOTLIST.indexOf(k.root);
      k.root=ROOTLIST[Math.max(0,i+1)]||'四灵根';
      S.pills.ning--;log('','丹房以凝灵丹改造 '+k.name+' 灵根，凝为'+k.root);
    }
  }
  /* 丹市：存量压过储量的丹药自动卖出，换成灵石 */
  (function(){
    let n=0,st=0;
    Object.keys(S.pills).forEach(function(k){
      const keep=(k==='guyuan'||k==='juqi')?8:(k==='xuming'?4:3);
      const q=S.pills[k]||0;
      if(q>keep){const v=PILLSELL[k]||[6,40],m=q-keep;S.pills[k]-=m;st+=v[1]*m;n+=m;}
    });
    if(n){S.stones+=st;S.pillSoldY=n;S.pillSoldSt=st;log('',n+' 枚余丹售与丹市，得灵石 '+st);}
  })();

  alive.forEach(p=>{
    if(!p.alive)return;
    if(S.auto.xuming&&S.pills.xuming>0&&ageOf(p)>=lifeOf(p)-10&&ageOf(p)<=lifeOf(p)){
      S.pills.xuming--;p.lifeB=(p.lifeB||0)+0.2;
      log('',p.name+' 寿元将尽，丹房以续命丹续命二十年');
    }
    if(ageOf(p)>lifeOf(p)){
      bury(p);
      if(p.isHead)notes.push('家主 '+p.name+' 寿终，享年 '+ageOf(p)+'，牌位入祠');
      else log('',p.name+' 寿终，享年 '+ageOf(p)+'，止步'+realmName(p.realm)+'，牌位入祠');
    }else if(ageOf(p)>lifeOf(p)*0.86&&ch(0.08)){
      bury(p);
      if(p.isHead)notes.push('家主 '+p.name+' 年老体衰，享年 '+ageOf(p)+'，牌位入祠');
      else log('',p.name+' 年老体衰，享年 '+ageOf(p)+'，牌位入祠');
    }
  });

  /* 旧档里到渡劫期曾被自动飞升，现统一交由天劫裁决 */
  alive.forEach(p=>{
    if(p.alive&&p.fly){p.fly=false;}
  });

  const popNow=alive.filter(p=>p.alive).length;
  const crowd=clamp(1-clanLive()/popCap()*0.7,.3,1);
  alive.forEach(p=>{
    if(p.alive&&!p.isSpouse&&ageOf(p)>=18&&ageOf(p)<=fertMax(p)&&ch(0.16*crowd)) bear(p);
  });

  S.wedY=autoWed();

  S.gen=Math.max(S.gen,...S.people.filter(p=>p.alive&&!p.isSpouse).map(p=>p.gen));

  const hd0=head();
  if(!hd0||!hd0.alive){ succession(notes); }
  else if(ageOf(hd0)>=50){
    const kids=S.people.filter(p=>p.alive&&!p.isSpouse&&p.id!==hd0.id&&p.gen>=hd0.gen&&ageOf(p)>=16&&ageOf(p)<=50);
    if(kids.length){
      kids.sort((a,b)=>(b.gen-a.gen)||(b.realm-a.realm)||((b.blood*2+b.talent)-(a.blood*2+a.talent)));
      transferTo(kids[0], hd0.name+' 年 '+ageOf(hd0)+' 退居长老，传位于 ');
    }
  }

  /* 地牢：囚徒或越狱 */
  if(S.jail&&S.jail.length){
    const keep=[];
    const risk=Math.max(0.01,0.10-0.017*((S.posts&&S.posts.fa)||0));
    S.jail.forEach(x=>{
      if(ch(risk)){S.rep=Math.max(0,S.rep-3);log('',x.n+' 越狱逃脱，看守失职，声望 -3');}
      else keep.push(x);
    });
    S.jail=keep;
  }

  /* 闭关年数递减 */
  if(S.secl){
    S.secl--;
    if(S.secl<=0){S.secl=0;const hs=head();log('',(hs?hs.name:'家主')+' 出关，面上有光，境界又稳了几分');}
  }

  S.candMap={};

  /* 族史：追踪家主最高境界与人丁峰值；族望计分 */
  const _h=head();
  if(_h&&(!_h.maxRealm||_h.realm>_h.maxRealm))_h.maxRealm=_h.realm;
  const _live=clanLive();
  if(_live>(S.peakPop||0))S.peakPop=_live;

  if(!M&&!BT)ruleYear();
  if(!M&&!BT)raidYear();
  rollEvent(notes);
  if(!M&&!BT)branchChallenge();
  if(!M&&!BT)usurpCheck();

  if(notes.length){if(SILENT)SNOTES.push(notes.join('；'));else toast(notes.join('；'));}
  save();
}
/* 连过多年：静默推进，把各年提示攒起来一次性说 */
let SILENT=0,SNOTES=[];
function splitOff(){
  /* 分家是稀罕事：人丁实在挤不下、且长者已满六十，才偶有一支另立门户 */
  if(clanLive()<=popCap())return false;
  const cands=S.people.filter(p=>p.alive&&!p.isSpouse&&p.id!==S.headId&&ageOf(p)>fertMax(p)&&ageOf(p)>=60);
  if(!cands.length)return false;
  if(!ch(0.22))return false;
  cands.sort((a,b)=>ageOf(b)-ageOf(a));
  const p=cands[0];
  p.alive=false; p.death=S.year; p.split=true;
  /* 分家时配偶随迁，不留寡妇在族中吃粮 */
  const sp0=p.spouse?byId(p.spouse):null;
  if(sp0&&sp0.alive&&sp0.isSpouse){sp0.alive=false;sp0.death=S.year;sp0.split=true;}
  const g=Math.round(80+ageOf(p)*1.2);
  S.stones+=g;S.splitN=(S.splitN||0)+1;
  log('',p.name+' 一支分家另立门户，分去家产，回奉 '+g+' 灵石');
  return true;
}
function autoMarry(p){
  if(clanLive()>=popCap()+5&&!splitOff())return;
  const pool=SOURCES.filter(s=>s.minRep<=S.rep&&s.cost[1]<=S.stones);
  if(!pool.length)return;
  const src=pool[rnd(0,pool.length-1)];
  const sp=makeSpouseFrom(p,src);
  if(!sp)return;
  S.stones-=Math.min(S.stones,src.cost[0]);
  log('',p.name+' 娶 '+src.p+'之女 '+sp.name);
}
/* 自动议亲规则：
   1. 每年年末跑一次，只给本族 18 岁至生育上限、且无在世配偶的族人说亲；
   2. 先顾家主、再顾无子女的，最后才是其余人；
   3. 只要钱够就一直娶，预算档位随时可调；家里留 100 灵石应急；
   4. 人丁挤爆上限也不拦，交给分家另立门户去腾地方。 */
function wedPref(c){
  const pf=(S.autoMarry&&S.autoMarry.prefer)||'apt';
  if(pf==='cost')return -c.cost;
  if(pf==='blood')return c.blood*2+c.talent*0.6;
  if(pf==='phys'){
    const t=(PHYS[c.phys]&&PHYS[c.phys].t)||0;
    return t*100+c.talent;
  }
  return aptOf({talent:c.talent,blood:c.blood,root:c.root,phys:c.phys,str:c.str,int:c.int});
}
function autoWed(){
  const cfg=S.autoMarry||{};
  if(!cfg.on)return 0;
  const bud=cfg.budget||0;
  const hd=head();
  const pool=S.people.filter(p=>p.alive&&!p.isSpouse&&canMarry(p)&&ageOf(p)>=18&&ageOf(p)<=fertMax(p));
  pool.sort(function(a,b){
    const ah=(a.isHead?1000:0), bh=(b.isHead?1000:0);
    if(ah!==bh)return bh-ah;
    const ak=(a.children?a.children.length:0), bk=(b.children?b.children.length:0);
    if(ak!==bk)return ak-bk;
    return ageOf(b)-ageOf(a);
  });
  let n=0, spent=0;
  for(let i=0;i<pool.length&&n<8;i++){
    const p=pool[i];
    if(!p.alive||!canMarry(p))continue;
    const cs=genCands().filter(c=>(bud===0||c.cost<=bud)&&S.stones>=c.cost+100);
    if(!cs.length){ if(S.stones<100)break; continue; }
    cs.sort((a,b)=>wedPref(b)-wedPref(a));
    const c=cs[0];
    const sp=makeSpouseFrom(p,c.src);
    if(!sp)continue;
    sp.talent=clamp(c.talent,1,100);sp.blood=c.blood;sp.root=c.root;sp.phys=c.phys;
    sp.str=c.str;sp.int=c.int;
    S.stones-=c.cost; spent+=c.cost;
    log('',p.name+' 与 '+sp.name+' 结亲（'+c.src.p+'），聘礼 '+c.cost+' 灵石');
    n++;
  }
  S.wedSt=spent;
  return n;
}
function makeSpouseFrom(p,src){
  const phys=src.phys==='随机'?Object.keys(PHYS)[rnd(1,4)]:src.phys;
  const sp=newPerson({
    name:'',gen:p.gen,birth:S.year-rnd(16,24),
    talent:rnd(src.tal[0],src.tal[1]),root:ROOTLIST[rnd(1,4)],
    blood:rnd(src.bl[0],src.bl[1]),phys:phys,realm:rnd(1,4),isSpouse:true,
    str:rnd(30,80),int:rnd(30,80)
  });
  sp.name=spouseName(src.p);
  if(p.spouse){
    const old=byId(p.spouse);
    if(old&&old.alive)return null;         /* 原配尚在，不再娶 */
    p.wasSpouse=p.wasSpouse||[];
    if(p.spouse)p.wasSpouse.push(p.spouse); /* 原配已故，记入前配 */
    if(old)old.spouse=null;
  }
  sp.spouse=p.id; p.spouse=sp.id;
  S.people.push(sp);
  return sp;
}
function spouseName(from){
  const SUR={'农家':'柳','武馆':'武','散修':'苏','药王谷':'白','器宗':'铁','世家':'崔','剑宗':'叶','仙门':'云','妖族':'狐',
    '青云宗':'云','柳氏商行':'柳','白鹿书院':'白','王家':'王','妖狐谷':'狐','血刀门':'厉'};
  const G=['三','青','晚','轻','静','阿','小'];
  const sur=SUR[from]||'某';
  for(let i=0;i<60;i++){
    const n=sur+G[rnd(0,G.length-1)]+MINGZI[rnd(0,MINGZI.length-1)];
    if(!nameTaken(n))return n;
  }
  for(let i=0;i<200;i++){
    const n=sur+G[rnd(0,G.length-1)]+MINGZI[rnd(0,MINGZI.length-1)]+MINGZI[rnd(0,MINGZI.length-1)];
    if(!nameTaken(n))return n;
  }
  return sur+'氏'+(S.people.length+1);
}
function succession(notes){
  const old=byId(S.headId);
  const hs=S.people.filter(p=>p.alive&&!p.isSpouse&&p!==old);
  if(!hs.length){S.dead=true;notes.push('陈家断了香火');return;}
  /* 立过世子且在世成年，先传给世子 */
  const he=byId(S.heir);
  if(he&&he.alive&&!he.isSpouse&&ageOf(he)>=16){
    transferTo(he, (old?old.name+' 之后，':'')+'世子 ');
    S.heir=0;
    return;
  }
  const alive=hs.filter(p=>ageOf(p)>=16);
  const src=alive.length?alive:hs;
  const jr=src.filter(p=>old&&p.gen>old.gen);
  const same=src.filter(p=>old&&p.gen===old.gen);
  const pool=jr.length?jr:(same.length?same:src);
  pool.sort((a,b)=>(b.gen-a.gen)||(b.realm-a.realm)||((b.blood*2+b.talent)-(a.blood*2+a.talent)));
  transferTo(pool[0]);
}
function transferTo(nh,why){
  const old=byId(S.headId);
  if(old){
    addChron(old, old.ascended?'飞升':(old.alive?'传位':'身死'));
    old.isHead=false;
  }
  nh.isHead=true;
  nh.reignFrom=S.year;
  nh.reignEnded=false;
  S.headId=nh.id;
  S.gen=Math.max(S.gen,nh.gen);
  const pre=why?why:((old?old.name+' 之后，':''));
  log('',pre+nh.name+' 继任家主，是为第 '+nh.gen+' 代');
}
function genCands(){
  const pool=[];
  SOURCES.forEach(s=>{
    if(s.minRep<=S.rep) pool.push(...Array(s.w).fill(s));
  });
  const out=[];
  const n=hasDeco('hong')?4:3;
  for(let i=0;i<n;i++){
    const src=pool[rnd(0,pool.length-1)];
    const phys=src.phys==='随机'?Object.keys(PHYS)[rnd(1,4)]:src.phys;
    out.push({
      src:src,
      name:spouseName(src.p),
      talent:rnd(src.tal[0],src.tal[1]),
      blood:rnd(src.bl[0],src.bl[1]),
      phys:phys,
      root:ROOTLIST[rnd(1,4)],
      str:rnd(30,80),int:rnd(30,80),
      cost:Math.round((src.cost[0]+src.cost[1])/2*(hasDeco('hong')?0.85:1)),
      pen:src.pen
    });
  }
  return out;
}

/* ================= 宗门 · 丹器 · 云游 ================= */
function alchemyRate(){
  const h=head()||{phys:'凡体',talent:50,int:50};
  return clamp(.50+.04*(S.sect+1)+(h.phys==='药灵体'?.10:0)+(h.talent||50)/800+(hasRelic('pan')?.15:0)
    +.02*indLv('dan')+((S.fate.dan||0)/500)+.04*((S.posts&&S.posts.dan)||0)+(effInt(h)/700),.15,.96);
}
function forgeRate(){
  const h=head()||{phys:'凡体',talent:50,int:50};
  return clamp(.46+.04*(S.sect+1)+(h.phys==='庚金体'?.10:0)+(h.talent||50)/800+(hasRelic('pan')?.15:0)
    +((S.fate.qi||0)/500)+.04*((S.posts&&S.posts.qi)||0)+(effInt(h)/700),.15,.96);
}
function promote(){
  const nx=SECT[S.sect+1], h=head();
  if(!nx||!h)return;
  if(h.realm<nx.realm||S.rep<nx.rep||S.stones<nx.due)return;
  S.stones-=nx.due; S.sect++;
  log('',h.name+' 献纳入宗，位列'+nx.n+'，年俸 '+nx.wage+' 灵石');
  toast('已任 '+nx.n);
}
function doPill(k){
  const p=PILLS.find(x=>x.k===k), h=head();
  if(!p||!h)return;
  if(S.herb<p.herb||S.stones<p.stone)return;
  S.herb-=p.herb;
  if(!ch(alchemyRate())){
    S.stones-=Math.round(p.stone*.5);
    log('',p.n+' 炸炉，药材尽毁，灵石折半'); toast('炸炉了');
    return;
  }
  S.stones-=p.stone;
  S.pills[k]=(S.pills[k]||0)+1;
  S.luck+=6;
  log('',h.name+' 开炉炼成'+p.n+'一枚，入库');
  toast(p.n+' 入库 ×1');
}
function doForge(k){
  const r=RELICS.find(x=>x.k===k), h=head();
  if(!r||hasRelic(k)||!h)return;
  if(r.need!==undefined&&S.sect<r.need)return;
  if(S.mine<r.mine||S.stones<r.stone)return;
  S.mine-=r.mine;
  if(!ch(forgeRate())){
    S.stones-=Math.round(r.stone*.5);
    log('',r.n+' 铸造失败，矿料尽废'); toast('铸废了');
    return;
  }
  S.stones-=r.stone; S.relics[k]=1; S.rep+=8; S.luck+=30;
  log('',h.name+' 铸成族器「'+r.n+'」，'+r.d);
  toast('族器「'+r.n+'」铸成');
}
/* ===== 符箓 ===== */
function doTali(k){
  const t=TALIS.find(x=>x.k===k), h=head();
  if(!t||!h)return;
  if(S.herb<t.herb||S.mine<t.mine||S.stones<t.stone)return;
  S.herb-=t.herb;S.mine-=t.mine;
  if(!ch(clamp(forgeRate()+0.08,.15,.96))){
    S.stones-=Math.round(t.stone*.5);
    log('',t.n+' 画符走墨，废了一张');toast('画符失败');
    return;
  }
  S.stones-=t.stone;
  S.talis[k]=(S.talis[k]||0)+1;
  log('',h.name+' 画成'+t.n+'一张，收入符箓匣');
  toast(t.n+' ×1');
}
function useJuTali(){
  if(!S.talis||!S.talis.ju)return;
  S.talis.ju--;S.taliBoost=1;
  log('','祠堂悬起聚灵符，本年全族修炼 +12%');
  toast('全族修炼 +12%');
}
/* ===== 修炼塔（层数无上限，越往上幻影越硬） ===== */
/* ===== 天劫 · 飞升：渡劫期族人可应三道雷 ===== */
function tribCands(){return S.people.filter(function(p){return p.alive&&!p.isSpouse&&p.realm>=31;});}
function tribStorm(){return 900+12*S.rep+80*(S.ascendN||0);}
function tribPower(p){
  const b=bst(p);
  return b.hp+b.def*8+(hasRelic('jia')?200:0)+formLv('jin')*60+formLv('ju')*15;
}
function tribChance(p){return clamp(tribPower(p)/tribStorm()*0.85,0.10,0.95);}
function tribulate(id){
  const p=byId(id);
  if(!p||!p.alive||p.realm<31)return 'none';
  const pc=tribChance(p);
  let taken=0, ok=true;
  for(let i=0;i<3;i++){
    if(!ch(pc)){ok=false;break;}
    taken++;
  }
  if(ok){
    p.ascended=true;p.alive=false;p.death=S.year;
    if(p.spouse){const sp=byId(p.spouse);if(sp&&sp.alive){sp.wasSpouse=sp.wasSpouse||[];sp.wasSpouse.push(p.id);sp.spouse=null;}p.spouse=null;}
    S.ascendN=(S.ascendN||0)+1;
    S.rep=Math.min(100,S.rep+20);S.stones+=2000;
    if(p.id===S.headId)succession([]);
    log('',p.name+'渡三道雷劫，白日飞升，仙泽加于陈家（全族修炼 +3%）');
    return {ok:true,txt:p.name+'扛过三道雷，白日飞升！声望 +20、灵石 +2000，全族修炼 +3%'};
  }else{
    const nm=p.name;
    bury(p);
    S.rep=Math.min(100,S.rep+5);
    if(p.id===S.headId)succession([]);
    log('',nm+'渡劫失败，殒于雷下，牌位入祠');
    return {ok:false,txt:nm+'在第 '+(taken+1)+' 道雷下化为焦灰，牌位入祠；声望 +5'};
  }
}
/* ===== 多子多福 · 族望：累计添丁、飞升、声望换系统等级 ===== */
const SYSLV=[0,20,70,160,300,520,850,1300,1900,2700,3800,5200];
function sysScore(){return (S.totalBirths||0)*2+(S.ascendN||0)*150+Math.round((S.rep||0)*0.8)+(S.peakPop||0)*2;}
function sysLv(){
  let l=1;
  for(let i=0;i<SYSLV.length;i++){if(sysScore()>=SYSLV[i])l=i+1;}
  return l;
}
function sysNext(){const l=sysLv();return SYSLV[l]||0;}
/* ===== 族史：每代家主的年表 ===== */
function addChron(p,how){
  if(!p)return;
  if(p.reignEnded)return;
  p.reignEnded=true;
  S.chronicle=S.chronicle||[];
  S.chronicle.push({n:p.name,from:p.reignFrom||S.year,to:S.year,
    realm:realmName(Math.max(p.maxRealm||1,p.realm||1)),
    kids:(p.children||[]).length,how:how});
  if(S.chronicle.length>50)S.chronicle.shift();
}
/* ===== 支脉竞争：分家养大了会回宗争位 ===== */
function branchPower(){return S.branchP||0;}
function clanPower(){
  const h=head();
  const mx=S.people.filter(function(p){return p.alive&&!p.isSpouse;})
    .reduce(function(a,p){return Math.max(a,p.realm);},1);
  return clanLive()*2+mx*3+(h?h.realm:0)+Math.round((S.guests||[]).reduce(function(a,g){return a+g.lv*2.2;},0));
}
function branchYear(){
  if(!S.splitN)return 0;
  S.branchP=(S.branchP||0)+Math.round(S.splitN*(0.35+Math.random()*0.45));
  return branchPower();
}
function summonBranchElder(){
  if(!S.splitN)return null;
  S.splitN--;
  const p=newPerson({name:'',gen:S.gen,birth:S.year-rnd(24,42),talent:rnd(56,88),
    root:ROOTLIST[rnd(1,4)],blood:rnd(30,65),phys:'凡体',realm:rnd(4,9),
    str:rnd(55,88),int:rnd(50,85)});
  S.people.push(p);
  return p;
}
function branchChallenge(){
  if(!S.splitN||S.splitN<2)return false;
  const bp=branchPower(), cp=clanPower();
  if(bp<cp*1.25)return false;
  if(!ch(0.06))return false;
  M={title:'分家回宗争位',
    text:'在外 '+S.splitN+' 支分家已成气候（支房声势 '+bp+'，本家 '+cp+'）。几位支房长老联袂回宗，说要重议家主之位。',
    opts:[
      {l:'设宴安抚 · 300 灵石',fn:function(){
        S.stones=Math.max(0,S.stones-300);
        S.branchP=Math.round(branchPower()*0.65);
        if(S.splitN>0)S.splitN--;
        S.rep=Math.min(100,S.rep+2);
        log('','设宴款待支房，分家散去，声望 +2');
      }},
      {l:'当众比试 · 定尊卑',fn:function(){
        const p=clamp(clanPower()/(clanPower()+branchPower()),0.15,0.88);
        if(Math.random()<p){
          S.branchP=Math.round(branchPower()*0.5);
          S.rep=Math.min(100,S.rep+5);
          log('','与分家当众比试得胜，支房俯首，声望 +5');
          return;
        }
        const np=summonBranchElder();
        const old=head();
        if(np){
          if(old){addChron(old,'被支房逼退');old.isHead=false;}
          np.isHead=true;np.reignFrom=S.year;np.reignEnded=false;
          S.headId=np.id;S.gen=Math.max(S.gen,np.gen);
          S.rep=Math.max(0,S.rep-5);
          log('','比试落败，家主之位由分家 '+np.name+' 接掌');
        }
      }},
      {l:'任其自立 · 声望 -3',fn:function(){
        S.branchP=0;S.splitN=(S.splitN||0)+1;
        S.rep=Math.max(0,S.rep-3);
        log('','任分家自立门户，声望 -3');
      }}
    ]};
  return true;
}
/* ===== 族学小比：蒙童较艺 ===== */
function xueMeet(){
  if(xueLv()<1)return 'noxue';
  if(S.xueY===S.year)return 'done';
  if(S.stones<120)return 'poor';
  const kids=S.people.filter(function(p){return p.alive&&!p.isSpouse&&ageOf(p)<16;});
  if(kids.length<3)return 'few';
  S.stones-=120;S.xueY=S.year;
  kids.sort(function(a,b){return (b.talent+b.int)-(a.talent+a.int);});
  const a=kids[0],b=kids[1],c=kids[2];
  a.talent=Math.min(100,a.talent+2);a.int=Math.min(99,a.int+2);
  b.talent=Math.min(100,b.talent+1);b.int=Math.min(99,b.int+1);
  c.int=Math.min(99,c.int+1);
  S.luck+=40;
  log('','族学小比：'+a.name+'夺魁，天资 +2、智力 +2，福缘 +40');
  return {txt:'小比：'+a.name+'夺魁（天资+2 智力+2），'+b.name+' 次之 +1，福缘 +40'};
}
/* ===== 九州纪事：六方势力自有兴衰 ===== */
const WORLD_UP=[
  '山门大兴，弟子扩至三千，四方散修来投',
  '掌门破境而出，声威压过邻境诸家',
  '新开坊市，财货流通，声望大涨',
  '得了一处灵脉，供奉翻倍'
];
const WORLD_DOWN=[
  '内斗不休，几房长老各立门户',
  '山门遭劫，库房空虚，士气低落',
  '掌门闭关不出，门下弟子四散',
  '灵脉枯竭，岁入骤减'
];
function worldYear(){
  S.fpow=S.fpow||{};
  FACTIONS.forEach(function(f){
    if(S.fpow[f.k]===undefined)S.fpow[f.k]=50;
    S.fpow[f.k]=clamp(S.fpow[f.k]+rnd(-4,4),10,100);
  });
  if(!ch(0.24))return null;
  const f=FACTIONS[rnd(0,FACTIONS.length-1)];
  const up=S.fpow[f.k]>=62;
  const arr=up?WORLD_UP:WORLD_DOWN;
  const t=f.n+(up?'：':'：')+arr[rnd(0,arr.length-1)]+'。';
  S.world=S.world||[];
  S.world.push({y:S.year,t:t});
  if(S.world.length>40)S.world.shift();
  return t;
}
/* ===== 宗门功法：以贡献换，学成永久生效 ===== */
const GONGS=[
  {k:'yin',  n:'《引气诀》',  cost:120,d:'全族修炼 +5%'},
  {k:'jing', n:'《金刚经》',  cost:200,d:'战时全族防御 +8%'},
  {k:'yu',   n:'《御剑术》',  cost:260,d:'战时全族攻击 +10%'},
  {k:'chang',n:'《长生经》',  cost:400,d:'全族寿元 +8%'},
  {k:'taixu',n:'《太虚道典》',cost:700,d:'全族修炼 +8%、突破 +6%'}
];
function hasGong(k){return !!(S.gong&&S.gong[k]);}
function learnGong(k){
  const g=GONGS.find(function(x){return x.k===k;});if(!g)return 'none';
  if(S.sect<0)return 'nosect';
  if(hasGong(k))return 'own';
  if(S.contrib<g.cost)return 'poor';
  S.contrib-=g.cost;
  S.gong=S.gong||{};S.gong[k]=1;
  log('','于藏经阁悟得'+g.n+'，'+g.d);
  return g.n;
}
/* ===== 宗门任务：每年一件，按境界挑 ===== */
const QUESTS=[
  {k:'xun',n:'巡山',  lv:1, rate:0.84,contrib:[8,15], stones:[60,120], mine:[0,2], d:'沿山门走一圈，驱几只野物'},
  {k:'cai',n:'采药',  lv:4, rate:0.74,contrib:[12,20],herb:[20,40],              d:'入后山采宗门例药'},
  {k:'biao',n:'押镖', lv:8, rate:0.66,contrib:[20,30], stones:[200,350],          d:'随商队走一趟中州'},
  {k:'yao',n:'除妖',  lv:12,rate:0.56,contrib:[25,40], stones:[150,300], mine:[3,8], d:'清剿山外作乱的妖兽'},
  {k:'mo', n:'诛魔',  lv:18,rate:0.48,contrib:[35,55], stones:[300,600], mine:[5,12],d:'奉宗门令下山讨魔修'}
];
function questRate(q){
  const h=head();if(!h)return 0;
  return clamp(q.rate+(aptOf(h)-50)/300+((S.posts&&S.posts.jing)?0.04:0)+0.02*rankLv(),0.15,0.95);
}
function doQuest(k){
  if(S.sect<0)return 'nosect';
  if(S.secl)return 'secl';
  if(S.questY===S.year)return 'done';
  const q=QUESTS.find(function(x){return x.k===k;});if(!q)return 'none';
  const h=head();if(!h||h.realm<q.lv-1)return 'weak';
  S.questY=S.year;
  const win=ch(questRate(q));
  if(win){
    const c=rnd(q.contrib[0],q.contrib[1]);
    S.contrib+=c;S.rep=Math.min(100,S.rep+1);
    let extra='',st=0;
    if(q.stones){st=rnd(q.stones[0],q.stones[1]);S.stones+=st;extra+=' 灵石+'+st;}
    if(q.herb){const hb=rnd(q.herb[0],q.herb[1]);S.herb+=hb;extra+=' 药材+'+hb;}
    if(q.mine){const mn=rnd(q.mine[0],q.mine[1]);S.mine+=mn;extra+=' 矿料+'+mn;}
    log('','接了宗门'+q.n+'的差事，办得妥当，贡献 +'+c+extra);
    return {ok:true,txt:q.n+'办妥：贡献 +'+c+extra};
  }
  S.contrib+=Math.max(2,Math.round(q.contrib[0]/3));S.rep=Math.max(0,S.rep-2);
  log('','宗门'+q.n+'的差事办砸了，声望 -2');
  return {ok:false,txt:q.n+'办砸了，声望 -2，只领了少许贡献'};
}
/* ===== 宗门大比：每五年一次，与七名同门争名次 ===== */
function dabiOpen(){return S.sect>=0&&S.year%5===0&&S.dabiY!==S.year;}
function joinDabi(){
  if(S.sect<0)return 'nosect';
  if(S.year%5!==0)return 'closed';
  if(S.dabiY===S.year)return 'done';
  const h=head();if(!h)return 'none';
  S.dabiY=S.year;
  const b=bst(h);
  const mine=b.hp*b.atk/1000*(1+b.crit*2);
  let better=0;
  for(let i=0;i<7;i++){
    const s=mine*(0.45+Math.random()*1.2);
    if(s>mine)better++;
  }
  const rank=1+better;
  let c=0,st=0,rp=0;
  if(rank===1){c=120;st=600;rp=8;}
  else if(rank<=3){c=70;st=350;rp=5;}
  else if(rank<=6){c=30;st=150;rp=2;}
  else {c=10;st=60;rp=0;}
  S.contrib+=c;S.stones+=st;S.rep=Math.min(100,S.rep+rp);
  if(rank<=3){h.breakBuf=(h.breakBuf||0)+0.02;}
  log('','宗门大比名列第 '+rank+'，贡献 +'+c+'、灵石 +'+st+'、声望 +'+rp);
  return {rank:rank,contrib:c,stones:st,rep:rp,txt:'大比第 '+rank+' 名：贡献 +'+c+'、灵石 +'+st+'、声望 +'+rp+(rank<=3?'，另得破境感悟 +2%':'')};
}
/* 同盟势力每年送礼、好感不坠 */
function allyYear(){
  const list=[];
  FACTIONS.forEach(function(f){
    if(!S.ally||!S.ally[f.k])return;
    if(favOf(f.k)<40)setFav(f.k,40);
    else if(favOf(f.k)<95)setFav(f.k,favOf(f.k)+1);
    if(f.res==='药材'){S.herb+=15;list.push(f.n+'送药材 15');}
    else if(f.res==='符纸'){S.mine+=4;S.herb+=6;list.push(f.n+'送符纸与药材');}
    else if(f.res==='妖丹'){S.mine+=6;list.push(f.n+'送妖丹料 6');}
    else if(f.res==='妖骨'){S.mine+=7;list.push(f.n+'送妖骨料 7');}
    else if(f.res==='米粮'){S.herb+=5;S.stones+=40;list.push(f.n+'送米粮与灵石 40');}
    else {S.herb+=10;S.mine+=2;list.push(f.n+'送药材 10、矿料 2');}
  });
  return list;
}
/* ===== 阵法：四座护族大阵，可并存，按总级数吃年维护 ===== */
const FORMS=[
  {k:'ju', n:'聚灵阵', cost:600, d:'全族修炼 +6%/级'},
  {k:'jin',n:'金刚阵', cost:700, d:'战时全族防御 +10%/级'},
  {k:'mi', n:'迷踪阵', cost:500, d:'据点被夺率 -15%/级'},
  {k:'sha',n:'诛仙阵', cost:900, d:'开战先伤敌 8% 气血/级'}
];
function formLv(k){return (S.forms&&S.forms[k])||0;}
function formTotal(){return FORMS.reduce((a,f)=>a+formLv(f.k),0);}
function formUpkeep(){return formTotal()*18;}
function formCost(k){
  const l=formLv(k)+1, f=FORMS.find(x=>x.k===k);
  return {stones:Math.round(f.cost*Math.pow(l,1.6)/10)*10, mine:2+2*l};
}
function buildForm(k){
  const f=FORMS.find(x=>x.k===k);if(!f)return 'none';
  if(formLv(k)>=5)return 'max';
  const c=formCost(k);
  if(S.stones<c.stones||S.mine<c.mine)return 'poor';
  S.stones-=c.stones;S.mine-=c.mine;
  S.forms=S.forms||{};S.forms[k]=formLv(k)+1;
  log('','布下'+f.n+'至 '+S.forms[k]+' 级');
  return S.forms[k];
}
/* 每年扣维护；钱不够则最高的一座降一级 */
function formYear(notes){
  const u=formUpkeep();if(!u)return 0;
  if(S.stones>=u){S.stones-=u;S.formUpkY=u;return u;}
  const top=FORMS.filter(function(f){return formLv(f.k)>0;}).sort(function(a,b){return formLv(b.k)-formLv(a.k);})[0];
  if(top){
    S.forms[top.k]=Math.max(0,formLv(top.k)-1);
    if(notes)notes.push(top.n+'无灵石维护，降为 '+S.forms[top.k]+' 级');
  }
  return 0;
}
/* ===== 族学：族中幼童每年受教，天资与智力缓涨 ===== */
function xueLv(){return S.xue||0;}
function xueCost(){return 400+400*(xueLv()+1);}
function buildXue(){
  if(xueLv()>=5)return 'max';
  const c=xueCost();
  if(S.stones<c)return 'poor';
  S.stones-=c;S.xue=xueLv()+1;
  log('','族学扩至 '+S.xue+' 级，族中幼童受教');
  return S.xue;
}
function xueYear(){
  const l=xueLv();S.xbCur=0;if(!l)return 0;
  const kids=S.people.filter(function(p){return p.alive&&ageOf(p)<16;});
  kids.forEach(function(p){
    if(ch(0.10+0.06*l)&&(p.xb||0)<12&&p.talent<95){p.talent++;p.xb=(p.xb||0)+1;S.xbCur++;}
    if(ch(0.05*l)&&p.int<95)p.int++;
  });
  return kids.length;
}
/* ===== 支脉分家：每年回奉，可召回子弟 ===== */
function branchTribute(){return (S.splitN||0)*rnd(18,36);}
function recallBranch(){
  if(!S.splitN)return 'none';
  if(clanLive()>=popCap()+5)return 'full';
  if(S.stones<300)return 'poor';
  S.stones-=300;S.splitN--;
  const p=newPerson({name:'',gen:S.gen,birth:S.year-rnd(16,26),talent:rnd(52,84),
    root:ROOTLIST[rnd(1,5)],blood:rnd(25,60),phys:'凡体',realm:rnd(1,4),
    str:rnd(45,80),int:rnd(45,80)});
  S.people.push(p);
  log('','分家子弟'+p.name+'归宗，认祖归宗');
  return p;
}
/* ===== 夺位：老家主势弱、族中出了更强的苗子，偶有逼宫 ===== */
function usurpCheck(){
  const h=head();if(!h)return false;
  if(ageOf(h)<50)return false;
  const cands=S.people.filter(function(p){return p.alive&&!p.isSpouse&&p!==h&&ageOf(p)>=20&&aptOf(p)>=aptOf(h)+12;});
  if(!cands.length)return false;
  if(!ch(0.05))return false;
  cands.sort(function(a,b){return aptOf(b)-aptOf(a);});
  const c=cands[0];
  M={title:c.name+' 欲夺家主之位',
    text:c.name+'（资质 '+aptOf(c)+'）自恃天赋，纠合少壮逼你交出家主权柄。',
    opts:[
      {l:'退位让贤 · '+c.name+'继任',fn:function(){
        addChron(h,'被逼让位');
        h.isHead=false;c.isHead=true;c.reignFrom=S.year;c.reignEnded=false;S.headId=c.id;
        S.rep=Math.min(100,S.rep+3);
        log('','家主之位让与'+c.name+'，族中称其贤');
      }},
      {l:'当众压服 · 声望 -5',fn:function(){
        S.rep=Math.max(0,S.rep-5);c.talent=Math.max(30,c.talent-4);
        log('','压下'+c.name+'夺位之议，声望 -5');
      }},
      {l:'准其分家另立',fn:function(){
        c.alive=false;c.death=S.year;c.split=true;
        const sp0=c.spouse?byId(c.spouse):null;
        if(sp0&&sp0.alive&&sp0.isSpouse){sp0.alive=false;sp0.death=S.year;sp0.split=true;}
        S.splitN=(S.splitN||0)+1;
        log('',''+c.name+'分家另立门户');
      }}
    ]};
  return true;
}
/* ===== 势力往来（舆图上六股势力） ===== */
function giftCost(f){return 120+f.lv*12;}
function giftFaction(k){
  const f=FACT[k];if(!f)return 'none';
  const c=giftCost(f);
  if(S.stones<c)return 'poor';
  S.stones-=c;
  const add=6+Math.floor(f.lv/3)+rnd(0,5);
  setFav(k,favOf(k)+add);S.rep=Math.min(100,S.rep+1);
  log('','备礼往'+f.n+'拜山，好感 +'+add);
  return add;
}
function tradeFaction(k){
  const f=FACT[k];if(!f)return 'none';
  if(favOf(k)<20)return 'cold';
  const c=160+f.lv*10;
  if(S.stones<c)return 'poor';
  S.stones-=c;
  if(f.res==='药材'){S.herb+=40;S.mine+=2;}
  else if(f.res==='符纸'){S.herb+=25;S.talis.ju=(S.talis.ju||0)+1;}
  else if(f.res==='妖丹'){S.herb+=20;S.mine+=5;}
  else if(f.res==='妖骨'){S.mine+=9;}
  else if(f.res==='米粮'){S.herb+=18;S.mine+=3;}
  else {S.herb+=22;S.mine+=4;}
  setFav(k,favOf(k)+2);
  log('','与'+f.n+'通商，换得'+f.res);
  return f.res;
}
function sparFaction(k){
  const f=FACT[k];if(!f)return;
  const hd=head();
  const lv=clamp(f.lv-2+(hd?Math.floor(hd.realm/6):0),1,31);
  startBattle({place:f.n+' · 山门前',noJail:true,
    intro:'你带着族人登门讨教，对方弟子列阵相迎。',
    foes:mkFoes(f.k==='xuedao'?'evil':'peer',lv,lv>=14?3:2,0.80),
    onEnd:function(w){
      if(w){
        setFav(k,favOf(k)+6);S.rep=Math.min(100,S.rep+5);
        const st=60+f.lv*18;S.stones+=st;
        if(typeof BT!=='undefined'&&BT&&BT.team)BT.team.forEach(function(c){if(c.ref&&c.ref.str)c.ref.str=clamp(c.ref.str+1,1,99);});
        log('','在'+f.n+'山门前讨教得胜，声望 +5，得彩头 '+st);
        return '胜！'+f.n+'上下侧目，声望 +5，得彩头 '+st+' 灵石';
      }
      setFav(k,favOf(k)-4);S.rep=Math.max(0,S.rep-3);
      log('','在'+f.n+'山门前折了一阵，声望 -3');
      return '输了一阵，声望 -3，'+f.n+'对陈家又轻慢了几分';
    }});
}
function warFaction(k){
  const f=FACT[k];if(!f)return;
  const hd=head();
  const lv=clamp(f.lv+(hd?Math.floor(hd.realm/8):0),1,31);
  startBattle({place:f.n+' · 破门',noJail:false,
    intro:'族人夜袭'+f.n+'，火光映着山门。此战之后，两家再无往来。',
    foes:mkFoes(f.k==='xuedao'?'evil':'clan',lv,f.k==='xuedao'?2:3,0.95),
    onEnd:function(w){
      setFav(k,favOf(k)-30);
      if(w){
        const st=Math.round(200+f.lv*45),mn=Math.round(4+f.lv*1.2);
        S.stones+=st;S.mine+=mn;S.rep=Math.min(100,S.rep+4);
        log('','破了'+f.n+'的山门，掠得灵石 '+st+'、矿料 '+mn);
        return '破门得手！掠得灵石 '+st+'、矿料 '+mn+'，声望 +4；'+f.n+'自此与陈家结仇';
      }
      S.rep=Math.max(0,S.rep-8);
      log('','攻'+f.n+'不成，折了人手退回，声望 -8');
      return '攻山失利，声望 -8，'+f.n+'记下这一笔';
    }});
}
function marryFaction(k){
  const f=FACT[k];if(!f)return 'none';
  if(favOf(k)<60)return 'cold';
  if(S.stones<800)return 'poor';
  const pool=S.people.filter(function(p){return p.alive&&!p.isSpouse&&canMarry(p)&&ageOf(p)>=16&&ageOf(p)<=fertMax(p);});
  if(!pool.length)return 'nobody';
  pool.sort(function(a,b){return (b.isHead?1:0)-(a.isHead?1:0)||ageOf(b)-ageOf(a);});
  const p=pool[0];
  const phyMap={qingyun:['道体','灵体'],xuedao:['魔骨体','武体'],wangjia:['凡体','武体'],
    liushi:['药灵体','灵体'],bailu:['灵犀体','道体'],yaohu:['妖丹体','灵体']};
  const arr=phyMap[k]||['灵体'];
  const sp=newPerson({name:'',gen:p.gen,birth:S.year-rnd(16,24),
    talent:rnd(58,88),root:ROOTLIST[rnd(1,4)],blood:rnd(45,78),
    phys:arr[rnd(0,arr.length-1)],realm:rnd(2,6),isSpouse:true,
    str:rnd(50,85),int:rnd(50,85)});
  sp.name=spouseName(f.n);
  /* 六方联姻：配偶带本家血脉特质，子嗣半数继承 */
  if(GIFTS[k])sp.gift=k;
  const old2=p.spouse?byId(p.spouse):null;
  if(old2&&old2.alive)return 'married';
  if(old2){p.wasSpouse=p.wasSpouse||[];p.wasSpouse.push(p.spouse);old2.spouse=null;}
  sp.spouse=p.id;p.spouse=sp.id;
  S.people.push(sp);
  S.stones-=800;
  if(favOf(k)>=80){
    S.ally=S.ally||{};S.ally[k]=1;
    setFav(k,favOf(k)-10);
    log('','陈家与'+f.n+'结为姻亲，更进一步结为同盟');
  }else{
    setFav(k,favOf(k)-20);
    log('','陈家与'+f.n+'结为姻亲，'+p.name+'娶'+sp.name+'（'+sp.phys+'）');
  }
  return sp;
}
/* ===== 灵脉据点：占了每年分红，势力也会来抢 ===== */
const VEINS=[
  {k:'quan',n:'临溪灵泉',lv:6, stones:70, herb:10,mine:0, d:'县后山泉眼，水带灵气'},
  {k:'tian',n:'青石灵田',lv:10,stones:40, herb:28,mine:0, d:'山间梯田，灵谷一年一熟'},
  {k:'kuang',n:'黑风矿脉',lv:14,stones:60,herb:0, mine:14,d:'深层玄铁，矿工常有去无回'},
  {k:'mai', n:'上品灵脉',lv:20,stones:220,herb:4, mine:2, d:'灵脉如龙，宗门必争之地'},
  {k:'huo', n:'火山地脉',lv:25,stones:120,herb:0, mine:24,d:'地火翻涌，炼器上料'}
];
function veinCap(){return clamp(2+Math.floor(S.rep/30),2,5);}
function veinOwn(k){return !!(S.veins&&S.veins[k]);}
function veinCount(){return VEINS.filter(function(v){return veinOwn(v.k);}).length;}
function veinIncome(){
  let st=0,hb=0,mn=0;
  VEINS.forEach(function(v){
    if(!veinOwn(v.k))return;
    const mul=1+S.temple*0.03;           /* 祠堂越盛，护脉越稳，产出略高 */
    st+=Math.round(v.stones*mul);hb+=Math.round(v.herb*mul);mn+=Math.round(v.mine*mul);
  });
  return {stones:st,herb:hb,mine:mn};
}
function veinTake(k){
  const v=VEINS.find(function(x){return x.k===k;});if(!v)return;
  if(veinOwn(k))return;
  if(veinCount()>=veinCap())return;
  startBattle({place:v.n+' · 夺脉',noJail:true,
    intro:'灵脉有主，对方在脉眼上设了阵。占下它，往后每年都有分红。',
    foes:mkFoes('rogue',v.lv,3,0.82),
    onEnd:function(w){
      if(w){
        S.veins=S.veins||{};S.veins[k]=1;
        S.rep=Math.min(100,S.rep+3);
        log('','夺下'+v.n+'，此后每年灵石 +'+v.stones+'、药材 +'+v.herb+'、矿料 +'+v.mine);
        return '夺脉成功！'+v.n+'归陈家，每年分红';
      }
      S.rep=Math.max(0,S.rep-5);
      log('','夺'+v.n+'不成，退守本家，声望 -5');
      return '夺脉失利，声望 -5';
    }});
}
/* 每年：据点分红 + 被势力觊觎 */
function veinYear(notes){
  const inc=veinIncome();
  S.stones+=inc.stones;S.herb+=inc.herb;S.mine+=inc.mine;
  VEINS.forEach(function(v){
    if(!veinOwn(v.k))return;
    const risk=clamp(0.10-S.rep/1200,0.02,0.10)*(1-0.15*formLv('mi'));
    if(!ch(risk))return;
    const maxR=S.people.filter(function(p){return p.alive&&!p.isSpouse;})
      .reduce(function(a,p){return Math.max(a,p.realm);},1);
    if(maxR>=v.lv+1)return;             /* 守住了，不记事 */
    delete S.veins[v.k];
    S.rep=Math.max(0,S.rep-2);
    if(notes)notes.push(v.n+'被外姓夺去，声望 -2');
    log('','守不住'+v.n+'，被外姓夺去');
  });
}
/* ===== 秘境：三年可探一处，派族中最强的三人 ===== */
const SRS=[
  {k:'luoxia',n:'落霞洞窟',lv:6, risk:8, herb:[60,110],mine:[6,12], stones:[100,220],d:'县外三十里，洞中灵草成片'},
  {k:'xuanyin',n:'玄阴古墓',lv:12,risk:18,herb:[80,150],mine:[10,20],stones:[250,450],pill:'guyuan',d:'前朝修士的墓穴，阴气蚀骨'},
  {k:'guixu',  n:'归墟海眼',lv:20,risk:30,herb:[120,220],mine:[16,30],stones:[600,1100],pill:'xuming',d:'东海漩涡之下，宝物与尸骨同沉'},
  {k:'taixu',  n:'太虚剑冢',lv:26,risk:42,herb:[160,300],mine:[24,45],stones:[1200,2200],pill:'ning',fate:1,d:'万剑归葬之地，剑气未散'}
];
function srReadyYear(){return (S.srY||0)+3;}
function exploreRealm(k){
  const r=SRS.find(function(x){return x.k===k;});if(!r)return 'none';
  if(S.year<srReadyYear())return 'wait';
  const team=S.people.filter(function(p){return p.alive&&!p.isSpouse&&ageOf(p)>=16;})
    .sort(function(a,b){return bst(b).hp*bst(b).atk-bst(a).hp*bst(a).atk;}).slice(0,5);
  if(!team.length)return 'nobody';
  S.srY=S.year;
  const avg=team.reduce(function(a,p){return a+p.realm;},0)/team.length
    +team.reduce(function(a,p){return a+(p.str||50);},0)/team.length/45;
  const win=clamp(0.30+(avg-r.lv)*0.07+(team.length-1)*0.06,0.12,0.90);
  const roll=Math.random();
  const mul=roll<win?1:(roll<win+0.28?0.45:0);
  if(!mul){
    const v=team[rnd(0,team.length-1)];
    v.str=Math.max(1,(v.str||50)-4);
    return {ok:false,who:v.name,txt:v.name+' 被'+r.n+'的禁制所伤，武力 -4，众人退回'};
  }
  const herb=Math.round(rnd(r.herb[0],r.herb[1])*mul);
  const mine=Math.round(rnd(r.mine[0],r.mine[1])*mul);
  const st=Math.round(rnd(r.stones[0],r.stones[1])*mul);
  S.herb+=herb;S.mine+=mine;S.stones+=st;S.rep=Math.min(100,S.rep+Math.round(2*mul+1));
  let extra='';
  if(r.pill&&ch(0.55*mul+0.2)){S.pills[r.pill]=(S.pills[r.pill]||0)+1;extra+='、'+PILLS.find(function(x){return x.k===r.pill;}).n+'×1';}
  if(r.fate&&ch(0.30*mul)){S.luck+=200;extra+='、仙缘 +200';}
  if(ch(0.25*mul)){S.pages=(S.pages||0)+1;extra+='、秘籍残页 +1';}
  log('','探'+r.n+'得手，药材 '+herb+'、矿料 '+mine+'、灵石 '+st+extra);
  return {ok:true,txt:(mul===1?'探'+r.n+'大获全胜：':'探'+r.n+'草草收场：')+'药材 '+herb+'、矿料 '+mine+'、灵石 '+st+extra};
}
/* ===== 拍卖会：每十年一届，四年轮空 ===== */
const AUC_POOL=[
  {k:'guyuan',n:'固元丹 ×5',base:240},
  {k:'xuming',n:'续命丹 ×3',base:520},
  {k:'ximai', n:'洗髓丹 ×2',base:460},
  {k:'ning',  n:'凝灵丹 ×1',base:900},
  {k:'herb',  n:'百年灵药一囊 · 药材 180',base:340},
  {k:'mine',  n:'玄铁矿一箱 · 矿料 40',base:380},
  {k:'relic', n:'古族器残样 · 得未藏族器一件',base:760},
  {k:'beast', n:'幼年灵兽 · 灵兽 +1',base:820},
  {k:'luck',  n:'仙缘玉简 · 福缘 +400',base:300},
  {k:'page',  n:'秘籍残页 ×2',base:320}
];
const AUC_FX={
  guyuan:function(){S.pills.guyuan=(S.pills.guyuan||0)+5;},
  xuming:function(){S.pills.xuming=(S.pills.xuming||0)+3;},
  ximai:function(){S.pills.ximai=(S.pills.ximai||0)+2;},
  ning:function(){S.pills.ning=(S.pills.ning||0)+1;},
  herb:function(){S.herb+=180;},
  mine:function(){S.mine+=40;},
  relic:function(){
    const r=RELICS.find(function(x){return !hasRelic(x.k);});
    if(r){S.relics[r.k]=1;return r.n;}
    S.stones+=600;return '无器可藏，折灵石 600';
  },
  beast:function(){const b=addBeast();return b?b.n:'灵兽已满，折灵石 500';},
  luck:function(){S.luck+=400;},
  page:function(){S.pages=(S.pages||0)+2;}
};
function genAuction(){
  const pool=AUC_POOL.slice();
  for(let i=pool.length-1;i>0;i--){const j=rnd(0,i);const t=pool[i];pool[i]=pool[j];pool[j]=t;}
  const items=pool.slice(0,4).map(function(it){
    return {k:it.k,n:it.n,price:Math.round(it.base*(0.85+Math.random()*0.5)/10)*10,interest:rnd(15,75),sold:false};
  });
  S.auc={y:S.year,items:items};
  log('','中州拍卖会开拍，四件拍品上架，只此一年');
}
function aucOpen(){return !!(S.auc&&S.auc.y===S.year&&(S.auc.items||[]).some(function(i){return !i.sold;}));}
function bidAuction(i){
  const a=S.auc;
  if(!a||a.y!==S.year)return 'closed';
  const it=a.items[i];if(!it||it.sold)return 'sold';
  const cost=Math.round(it.price*1.2);
  if(S.stones<cost)return 'poor';
  const p=clamp(0.45+S.rep/220-it.interest/200,0.28,0.92);
  if(ch(p)){
    S.stones-=cost;it.sold=true;
    const extra=AUC_FX[it.k]?AUC_FX[it.k]():'';
    log('','拍卖会上拍得'+it.n+'，花灵石 '+cost+(extra?('，'+extra):''));
    return {ok:true,cost:cost,extra:extra};
  }
  S.stones-=Math.round(cost*0.1);
  return {ok:false,cost:cost};
}

function factionYear(notes){
  let inc=0;
  FACTIONS.forEach(function(f){
    const v=favOf(f.k);
    if(v>=90){inc+=Math.round(40+f.lv*9);}
    else if(v<=12&&ch(0.10)){
      if(notes)notes.push(f.n+'遣人来县里寻衅，声望 -3');
      S.rep=Math.max(0,S.rep-3);
    }
  });
  S.tributeY=inc;
  if(inc)S.stones+=inc;
  return inc;
}
function towerFoeLv(){return clamp(3+Math.round((S.tower||0)*1.05),1,31);}
/* 塔的难度只按层数温和递增，不再叠成双倍乘区 */
function towerDiff(){const f=(S.tower||0)+1;return clamp(0.80+0.008*f,0.80,1.02);}
function challengeTower(){
  if(S.towerY===S.year)return;
  S.towerY=S.year;
  const floor=(S.tower||0)+1, lv=towerFoeLv();
  const foes=mkFoes('peer',lv,floor>=10?3:2,towerDiff());
  startBattle({place:'家族 · 修炼塔 第 '+floor+' 层',noJail:true,
    intro:'塔内幻影凝成人形，气息与真人无异，这一层是为第 '+floor+' 关。',
    foes:foes,
    onEnd:function(w){
      if(w){
        S.tower=floor;
        const st=Math.round((80+floor*70)*(1+Math.max(0,floor-30)*0.05));
        S.stones+=st;S.rep=Math.min(100,S.rep+2);
        BT.team.forEach(function(c){if(c.ref)c.ref.exp+=need(c.ref.realm)*Math.min(.5,.12+floor*.006);});
        let extra='';
        if(floor%5===0){S.talis.po=(S.talis.po||0)+1;extra+='　爆炎符 ×1';}
        if(floor%10===0){S.pills.guyuan=(S.pills.guyuan||0)+3;extra+='　固元丹 ×3';}
        log('','闯过修炼塔第 '+floor+' 层，得灵石 '+st);
        return '过第 '+floor+' 层！上场者修为大涨，灵石 +'+st+'，声望 +2'+extra;
      }
      S.rep=Math.max(0,S.rep-2);
      log('','修炼塔第 '+floor+' 层失手，众人退下');
      return '第 '+floor+' 层失手，众人退出塔来，声望 -2';
    }});
}
function startTravel(i){
  const r=REGIONS[i], h=head();
  if(!r||!h||S.travel||S.secl)return;
  S.travel={i:i,left:r.y,total:r.y};
  log('',h.name+' 动身前往'+r.n+'，一去 '+r.y+' 年');
  toast('已出发：'+r.n);
}
function endTravel(){
  const tr=S.travel; S.travel=null;
  const r=REGIONS[tr.i], h=head();
  if(!h)return;
  const mul=hasRelic('dai')?1.3:1;
  const herb=Math.round(rnd(r.herb[0],r.herb[1])*tr.total*mul);
  const st=Math.round(rnd(r.stone[0],r.stone[1])*tr.total*mul);
  const mine=Math.round(r.mine*tr.total*rnd(80,120)/100*mul);
  S.herb+=herb; S.stones+=st; S.mine+=mine;
  S.rep+=Math.round(tr.total*1.5); S.luck+=tr.total*3;
  if(r.f){S.fate[r.f]=(S.fate[r.f]||0)+tr.total*2;}
  if((S.beasts||[]).length<3&&ch(.22)){
    const b=addBeast();
    if(b)log('',h.name+' 在'+r.n+'收服灵兽「'+b.n+'」，'+b.t+' 阶，可随族出战');
  }
  log('',h.name+' 自'+r.n+'归来，得药材 '+herb+'、灵石 '+st+'、矿料 '+mine+'，声望 +'+Math.round(tr.total*1.5));
  if(ch(.30)){
    const lv=clamp(1+Math.round(r.dmg*45)+rnd(0,2),1,31);
    startBattle({place:r.n+' · 归途',
      intro:'归途上杀气逼来，道上有人拦路。',
      foes:mkFoes(r.f==='yao'?'beast':'rogue',lv,3,0.85),
      onEnd:function(w){
        if(w){const b=Math.round(rnd(60,160)*tr.total);S.stones+=b;addFate('jian',2);
          log('',h.name+' 在'+r.n+'斩退拦路之敌，得灵石 '+b);
          return '斩退拦路之敌，缴获灵石 '+b+'，剑缘 +2';}
        const who=BT.lead;
        if(who){who.lifeB=(who.lifeB||0)-0.08;}
        const ls=Math.round(S.stones*0.1);S.stones=Math.max(0,S.stones-ls);
        log('',h.name+' 归途不敌，负伤而返，折损灵石 '+ls);
        return '败退，'+h.name+' 负伤，折损灵石 '+ls;
      }});
    return;
  }
  if(ch(r.dmg*(1-effStr(h)/400))){
    h.lifeB=(h.lifeB||0)-.12;
    log('',h.name+' 途中受伤，元气大损');
    if(lifeOf(h)<=ageOf(h)){
      bury(h);
      log('',h.name+' 伤重不治，殁于归途，牌位入祠');
      return;
    }
  }
  if(ch(r.dmg*.25)){
    bury(h);
    log('',h.name+' 陨落于'+r.n+'，牌位入祠');
  }
}

/* ================= 事件 ================= */
const EVENTS=[
  {
    id:'tuihun',w:26,cond:()=>S.rep<45&&S.people.some(p=>p.alive&&!p.isSpouse&&ageOf(p)>=14&&ageOf(p)<=30),
    title:'镇上武馆登门退婚',
    text:'孙辈与武馆千金的亲事定了三年，今日对方当众毁约，只说了一句：陈家世代凡人，痴心妄想。',
    opts:[
      {l:'忍下这口气',fn:()=>{S.rep=Math.max(0,S.rep-10);const k=S.people.filter(p=>p.alive&&!p.isSpouse&&ageOf(p)>=14&&ageOf(p)<=30)[0];if(k){k.talent=clamp(k.talent+6,1,100);log('','退婚之辱化作道心种魔，'+k.name+' 天资 +6');}else log('','退婚之辱，族中无声');}},
      {l:'上门讨个说法',fn:()=>{if(ch(0.35)){S.rep+=15;log('','上门讨说法，武馆理亏赔礼，声望 +15');}else{S.rep=Math.max(0,S.rep-25);log('','上门讨说法反被羞辱，声望 -25');}}}
    ]
  },
  {
    id:'daoren',w:18,cond:()=>true,
    title:'云游道人借宿',
    text:'一个破落道人叩门借宿，说身上有半卷丹方，只求一口热饭。',
    opts:[
      {l:'好生招待（花 20 灵石）',fn:()=>{S.stones=Math.max(0,S.stones-20);if(ch(0.4)){S.shop+=1;log('','道人留下半卷丹方，产业升至 '+S.shop+' 级');}else log('','道人走了，什么也没留下');}},
      {l:'闭门不见',fn:()=>{S.rep=Math.max(0,S.rep-2);log('','闭门不见，声望 -2');}}
    ]
  },
  {
    id:'ciTang',w:14,cond:()=>S.people.some(p=>p.alive&&ageOf(p)<16),
    title:'祠堂显灵',
    text:'夜里祠堂烛火自明，祖灵托梦：此子可教。',
    opts:[
      {l:'依梦而行',fn:()=>{const k=S.people.filter(p=>p.alive&&ageOf(p)<16)[0];if(k){k.talent=clamp(k.talent+10,1,100);log('','祖灵庇佑，'+k.name+' 天资 +10');}}},
      {l:'不敢妄动',fn:()=>{S.luck+=20;log('','心存敬畏，福缘 +20');}}
    ]
  },
  {
    id:'za',w:16,cond:()=>true,
    title:'本地帮派砸了铺子',
    text:'一伙泼皮堵在米铺门口，说要收三成保护钱。',
    opts:[
      {l:'破财免灾（-80 灵石）',fn:()=>{S.stones=Math.max(0,S.stones-Math.round(80*lossMul()));log('','交了保护钱，铺子照常');}},
      {l:'硬扛到底',fn:()=>{if(ch(0.5)){S.rep+=8;log('','族中子弟打跑了泼皮，声望 +8');}else{S.stones=Math.max(0,S.stones-Math.round(150*lossMul()));log('','铺子被砸，损失 150 灵石');}}}
    ]
  },
  {
    id:'liuhuo',w:12,cond:()=>true,
    title:'天降流火',
    text:'一道赤光坠于后山，全族灵气骤浓，可山下的田也烧了一片。',
    opts:[
      {l:'举族吸纳',fn:()=>{S.people.filter(p=>p.alive&&ageOf(p)>=16).forEach(p=>{p.exp+=need(p.realm)*0.5;});S.shop=Math.max(1,S.shop-1);log('','举族吸纳流火之气，修为大涨，产业降一级');}},
      {l:'先救田',fn:()=>{S.stones+=120;log('','保住了田，得 120 灵石');}}
    ]
  },
  {
    id:'tijin',w:10,cond:()=>S.rep>=20,
    title:'邻家世家提亲',
    text:'县城崔家遣媒人上门，愿以 300 灵石聘礼与陈家结亲。',
    opts:[
      {l:'应下',fn:()=>{S.stones+=300;S.rep+=5;log('','与崔家结亲，得聘礼 300 灵石，声望 +5');}},
      {l:'婉拒',fn:()=>{S.rep=Math.max(0,S.rep-3);log('','婉拒崔家，声望 -3');}}
    ]
  },
  {
    id:'panTao',w:8,cond:()=>S.people.filter(p=>p.alive&&!p.isSpouse).length>3,
    title:'族人叛逃',
    text:'一名旁支子弟连夜卷了账房的银子出走，说是"不想再做凡人的子孙"。',
    opts:[
      {l:'追回来',fn:()=>{if(ch(0.5)){log('','追回叛逃者，家法处置，族人肃然');}else{S.stones=Math.round(S.stones*0.8);log('','人没追回，损失两成灵石');}}},
      {l:'随他去',fn:()=>{S.stones=Math.round(S.stones*0.85);S.rep=Math.max(0,S.rep-10);log('','放任叛逃，声望 -10');}}
    ]
  },
  {
    id:'shanzei',w:16,cond:()=>true,
    title:'山道遇贼',
    text:'押货的子弟半道被山贼截住，刀已经架在脖子上。',
    opts:[
      {l:'动手一搏',fn:()=>{const p=pickP(16,70),P=clamp(.3+effStr(p||{str:50})/250,.1,.92);
        if(ch(P)){S.stones+=120;addFate('jian',3);log('',''+(p?p.name:'族人')+' 打退山贼，夺回货物，灵石 +120，剑缘 +3');}
        else{S.stones=Math.max(0,S.stones-Math.round(150*lossMul()));log('','货被劫走，灵石 -150');}}},
      {l:'破财买命',fn:()=>{S.stones=Math.max(0,S.stones-Math.round(100*lossMul()));log('','交了买路钱，人货平安');}}
    ]
  },
  {
    id:'shuyuan',w:13,cond:()=>true,
    title:'县城书院招童生',
    text:'书院先生说陈家有个孩子眼神清亮，问愿不愿意送去读两年书。',
    opts:[
      {l:'送去读书（60 灵石）',fn:()=>{S.stones=Math.max(0,S.stones-60);const p=pickP(8,20);
        if(p){p.int=clamp(p.int+10,1,100);log('',''+p.name+' 入学两年，智力 +10');}S.rep+=4;log('','陈家有了读书人，声望 +4');}},
      {l:'留在家里种田',fn:()=>{S.stones+=40;log('','多一个劳力，得 40 灵石');}}
    ]
  },
  {
    id:'yaowang',w:11,cond:()=>S.herb>=8,
    title:'药王谷收药',
    text:'药王谷的采药人路过，愿用一炉灵丹换你家的药材。',
    opts:[
      {l:'换丹（药材 -8）',fn:()=>{S.herb-=8;addFate('dan',4);const h=head();if(h){h.breakBuf=(h.breakBuf||0)+.1;log('','换得一枚固元丹，'+h.name+' 下次突破 +10%，丹缘 +4');}}},
      {l:'要灵石',fn:()=>{S.herb=Math.max(0,S.herb-8);S.stones+=180;log('','卖了药材，得 180 灵石');}}
    ]
  },
  {
    id:'jianzhong',w:10,cond:()=>true,
    title:'后山剑冢',
    text:'雷雨夜，后山裂开一道石缝，里面插着半截断剑，剑身还在响。',
    opts:[
      {l:'取剑',fn:()=>{addFate('jian',5);const p=pickP(14,50);
        if(p){p.str=clamp(p.str+8,1,100);log('',''+p.name+' 握住断剑，武力 +8，剑缘 +5');}}},
      {l:'封起来',fn:()=>{S.luck+=40;log('','将剑冢重新填土，福缘 +40');}}
    ]
  },
  {
    id:'yaohu',w:8,cond:()=>true,
    title:'妖狐叩门',
    text:'一名白衣女子夜里叩门，自称山中修行者，愿与陈家结一段缘，只求一处安身。',
    opts:[
      {l:'迎入门中',fn:()=>{addFate('yao',6);const p=S.people.filter(x=>x.alive&&!x.isSpouse&&!x.spouse&&ageOf(x)>=18)[0];
        if(p){const sp=newPerson({name:spouseName('妖族'),gen:p.gen,birth:S.year-rnd(18,26),talent:rnd(60,90),root:'双灵根',blood:rnd(40,70),phys:'妖丹体',realm:rnd(4,9),isSpouse:true,str:rnd(50,90),int:rnd(40,80)});
          sp.spouse=p.id;p.spouse=sp.id;S.people.push(sp);S.luck+=60;
          log('',''+p.name+' 与 '+sp.name+' 结缘，妖丹体入族，妖缘 +6');}
        else{S.luck+=40;log('','家中无适龄子弟，只得婉言谢绝，妖缘 +6');}}},
      {l:'不敢招惹',fn:()=>{S.rep+=3;log('','闭门不纳，声望 +3');}}
    ]
  },
  {
    id:'hanchao',w:12,cond:()=>S.herb>10,
    title:'倒春寒',
    text:'一场倒春寒，药圃里的苗冻死大半。',
    opts:[
      {l:'烧炭护苗',fn:()=>{S.stones=Math.max(0,S.stones-80);log('','烧了八十灵石买炭，保住了药材');}},
      {l:'认了',fn:()=>{S.herb=Math.round(S.herb*.55);log('','药材损失近半，只剩 '+S.herb);}}
    ]
  },
  {
    id:'xiucai',w:10,cond:()=>true,
    title:'族中出了个秀才',
    text:'县试放榜，陈家子弟榜上有名，邻里都在门口张望。',
    opts:[
      {l:'摆酒庆贺（100 灵石）',fn:()=>{S.stones=Math.max(0,S.stones-100);S.rep+=18;addFate('dao',3);log('','摆酒三日，声望 +18，道缘 +3');}},
      {l:'低调点',fn:()=>{const p=pickP(10,40);if(p){p.int=clamp(p.int+6,1,100);}S.luck+=30;log('','闷声读书，福缘 +30');}}
    ]
  },
  {
    id:'leijie',w:9,cond:()=>S.people.some(p=>p.alive&&p.realm>=13),
    title:'雷劫余波',
    text:'远处有人渡劫，劫云压到陈家屋顶，院中灵气忽然浓得化不开。',
    opts:[
      {l:'借劫气冲关',fn:()=>{S.people.filter(p=>p.alive&&ageOf(p)>=16).forEach(p=>{p.exp+=need(p.realm)*.35;});
        if(ch(.25)){const p=pickP(16,80);if(p){bury(p);log('',''+p.name+' 被劫雷波及，当场气绝，牌位入祠');}else log('','族中借劫气精进');}
        else log('','举族借劫气精进');}},
      {l:'闭门不出',fn:()=>{S.luck+=25;log('','避过劫气，福缘 +25');}}
    ]
  },
  {
    id:'shangdui',w:13,cond:()=>true,
    title:'商队借宿',
    text:'一队西边来的商人在镇上找不到住处，愿出银子借陈家后院一夜。',
    opts:[
      {l:'好生招待',fn:()=>{const g=rnd(90,260);S.stones+=g;S.rep+=6;log('','商队留下 '+g+' 灵石，声望 +6');}},
      {l:'顺便打听门路',fn:()=>{S.rep+=10;addFate('dao',2);log('','攀上一条商路，声望 +10，道缘 +2');}}
    ]
  },
  {
    id:'liumin',w:11,cond:()=>true,
    title:'流民叩门',
    text:'北边逃来的一户人家跪在门口，只求一口饭，愿意入陈家做佃户。',
    opts:[
      {l:'收留（-60 灵石）',fn:()=>{S.stones=Math.max(0,S.stones-60);S.rep+=8;S.luck+=40;log('','收留流民，声望 +8，福缘 +40');}},
      {l:'给碗饭打发',fn:()=>{S.luck+=15;log('','施了一碗饭，福缘 +15');}}
    ]
  },
  {
    id:'zhengzhao',w:12,cond:()=>S.sect>=2,
    title:'宗门征召',
    text:'宗门传讯：北境有事，门中弟子需出人出力。',
    opts:[
      {l:'应召（出 200 灵石）',fn:()=>{S.stones=Math.max(0,S.stones-200);S.rep+=20;addFate('jian',4);log('','应召出力，声望 +20，剑缘 +4');}},
      {l:'称病推脱',fn:()=>{S.rep=Math.max(0,S.rep-12);log('','称病不往，声望 -12');}}
    ]
  },
  {
    id:'duanmai',w:8,cond:()=>S.shop>=2,
    title:'灵脉枯竭',
    text:'米铺后院那口老井忽然见了底，井壁上的灵纹也暗了。',
    opts:[
      {l:'投灵石续脉（300）',fn:()=>{S.stones=Math.max(0,S.stones-300);log('','以灵石续脉，产业无恙');}},
      {l:'弃了这口井',fn:()=>{S.shop=Math.max(1,S.shop-1);log('','井废了，产业降为 '+S.shop+' 级');}}
    ]
  },
  {
    id:'tongzi',w:6,cond:()=>true,
    title:'灵童降世',
    text:'族中一个孩子出生时满室异香，产婆说这辈子没见过这样的娃娃。',
    opts:[
      {l:'倾力培养',fn:()=>{const p=S.people.filter(x=>x.alive&&!x.isSpouse&&ageOf(x)<16).sort((a,b)=>b.talent-a.talent)[0];
        if(p){p.talent=clamp(p.talent+14,1,100);log('',''+p.name+' 天资 +14，族中视若珍宝');}S.luck+=80;}},
      {l:'照常养着',fn:()=>{S.luck+=40;log('','不求异数，福缘 +40');}}
    ]
  },
  {
    id:'zumeng',w:10,cond:()=>true,
    title:'祖师托梦',
    text:'族长梦见一位白须老者立于祠堂，只说了一句：血脉未纯，火候未到。',
    opts:[
      {l:'依言闭门静修',fn:()=>{addFate('dao',5);S.people.filter(p=>p.alive&&!p.isSpouse).forEach(p=>{p.exp+=need(p.realm)*.15;});log('','举族静修，道缘 +5');}},
      {l:'重修祠堂',fn:()=>{S.temple=Math.min(12,S.temple+1);log('','祠堂重修至 '+S.temple+' 级');}}
    ]
  },
  {
    id:'mishu',w:9,cond:()=>true,
    title:'秘术残卷',
    text:'旧书摊上翻出一册无名残卷，字迹古拙，翻到第三页竟有灵气流动。',
    opts:[
      {l:'买下（150 灵石）',fn:()=>{S.stones=Math.max(0,S.stones-150);const p=pickP(12,60);
        if(p){p.int=clamp(p.int+8,1,100);p.talent=clamp(p.talent+3,1,100);log('',''+p.name+' 参悟残卷，智力 +8、天资 +3');}addFate('dao',3);}},
      {l:'翻两页就走',fn:()=>{addFate('dao',1);log('','记住了两页残文，道缘 +1');}}
    ]
  },
  {
    id:'huoqi',w:8,cond:()=>S.people.some(p=>p.alive&&p.realm>=9),
    title:'走火入魔',
    text:'族中一位长辈闭关时气息紊乱，屋内传出闷响。',
    opts:[
      {l:'强行镇压',fn:()=>{const p=S.people.filter(x=>x.alive&&!x.isSpouse).sort((a,b)=>b.realm-a.realm)[0];
        if(p){if(p.phys==='琉璃体'){log('',''+p.name+' 琉璃体护心，安然无恙');}
        else{p.exp=Math.round(p.exp*.4);p.talent=clamp(p.talent-3,1,100);log('',''+p.name+' 走火入魔，修为大损');}}}},
      {l:'请人护法（200）',fn:()=>{S.stones=Math.max(0,S.stones-200);addFate('dan',2);log('','请来护法，虚惊一场，丹缘 +2');}}
    ]
  },
  {
    id:'yaoxi',w:12,cond:()=>S.year>=6,
    title:'妖兽闯村',
    text:'一头妖兽自后山下来，咬死了两头牛，村民堵在祠堂门口要个说法。',
    opts:[
      {l:'带人迎战',fn:function(){
        var hd=head(), lv=clamp((hd?hd.realm:1)+rnd(-1,1),1,31);
        startBattle({place:'临溪村口',intro:'妖兽腥气扑面，村人四散奔逃。',foes:mkFoes('beast',lv,3,0.78),
          onEnd:function(w){
            if(w){S.rep+=12;S.stones+=120;addFate('jian',2);
              log('','斩杀妖兽，村民称颂，声望 +12，得灵石 120');
              return '斩杀妖兽，村民称颂。声望 +12，灵石 +120，剑缘 +2';}
            const v=S.people.filter(function(p){return p.alive&&!p.isSpouse&&ageOf(p)>=16;});
            let t='';
            if(v.length){const x=v[rnd(0,v.length-1)];bury(x);t=x.name+' 死于兽口，牌位入祠，';log('',x.name+' 死于兽口，牌位入祠');}
            S.rep=Math.max(0,S.rep-15);
            return '不敌妖兽，'+t+'声望 -15';
          }});
      }},
      {l:'闭门不出（-80 灵石）',fn:function(){S.stones=Math.max(0,S.stones-80);S.rep=Math.max(0,S.rep-5);log('','闭门不出，赔了村民 80 灵石，声望 -5');}}
    ]
  },
  {
    id:'xunmen',w:10,cond:()=>S.rep>=25,
    title:'邻族上门寻衅',
    text:'王氏一族在县里经营百年，近日带人堵在陈家米铺门口，说陈家抢了他们的生意。',
    opts:[
      {l:'当场斗法',fn:function(){
        var hd=head(), lv=clamp((hd?hd.realm:1)+rnd(0,2),1,31);
        startBattle({place:'临溪县 · 米铺前',intro:'王家三人拔剑，围观的人退开三丈。',foes:mkFoes('clan',lv,3,0.82),
          onEnd:function(w){
            if(w){S.rep+=18;S.stones+=200;
              log('','斗法取胜，王家低头赔礼，声望 +18，得灵石 200');
              return '斗法取胜，王家低头。声望 +18，得赔礼 200 灵石';}
            S.stones=Math.max(0,S.stones-200);S.rep=Math.max(0,S.rep-12);
            log('','斗法落败，赔了王家 200 灵石，声望 -12');
            return '斗法落败，赔礼 200 灵石，声望 -12';
          }});
      }},
      {l:'备厚礼登门赔罪（150）',fn:function(){S.stones=Math.max(0,S.stones-150);log('','备厚礼登门赔罪，风波暂平');}}
    ]
  },
  {
    id:'mozhang',w:7,cond:()=>S.rep>=40,
    title:'魔修索命',
    text:'一黑袍魔修夜里叩门，说陈家祖上欠他一桩因果，今夜便要收。',
    opts:[
      {l:'举族死战',fn:function(){
        var hd=head(), lv=clamp((hd?hd.realm:1)+rnd(1,2),1,31);
        startBattle({place:'陈氏祠堂',intro:'魔气弥漫，老幼退入内堂，族中修士拔剑列阵。',foes:mkFoes('evil',lv,1,0.95),
          onEnd:function(w){
            if(w){S.rep+=30;S.luck+=120;addFate('jian',4);S.stones+=300;
              log('','力斩魔修，声名大振，福缘 +120，剑缘 +4');
              return '力斩魔修，声名大振。声望 +30，福缘 +120，剑缘 +4，得灵石 300';}
            S.rep=Math.max(0,S.rep-20);S.luck=Math.max(0,S.luck-80);
            const who=BT.lead;if(who)who.lifeB=(who.lifeB||0)-0.1;
            log('','魔修退去，族中元气大伤，声望 -20，福缘 -80');
            return '魔修退去，但族中元气大伤。声望 -20，福缘 -80，家主折寿';
          }});
      }},
      {l:'交出族中秘藏（400 灵石）',fn:function(){S.stones=Math.max(0,S.stones-400);S.luck=Math.max(0,S.luck-40);log('','交出秘藏，魔修冷笑离去');}}
    ]
  }
];
function pickP(a,b){
  const cs=S.people.filter(p=>p.alive&&!p.isSpouse&&ageOf(p)>=a&&ageOf(p)<=b);
  return cs.length?cs[rnd(0,cs.length-1)]:null;
}
function addFate(k,n){S.fate[k]=(S.fate[k]||0)+n;}
function rollEvent(notes){
  if(M||BT)return;
  if(S.travel)return;
  if(!ch(eventChance()))return;
  const pool=EVENTS.filter(e=>e.cond()&&(S.year-(S.evcd[e.id]||-99))>=8);
  if(!pool.length)return;
  let sum=pool.reduce((a,b)=>a+b.w,0), r=Math.random()*sum, pick=pool[0];
  for(const e of pool){ r-=e.w; if(r<=0){pick=e;break;} }
  S.evcd[pick.id]=S.year;
  M={title:pick.title,text:pick.text,opts:pick.opts};
}

/* ================= 战斗 ================= */
const FOES=[
  {k:'beast',ns:['灰毛山狼','青背山魈','铁甲蜈','赤睛虎','旱地蛟','白毛老猿'],hp:1.10,atk:1.00,df:1},
  {k:'rogue',ns:['黑衣散修','游方剑客','独眼道人','断刀客'],hp:1.00,atk:1.06,df:1},
  {k:'clan', ns:['王家子弟','柳氏旁支','赵家护院','李家二郎'],hp:1.00,atk:0.98,df:1.08},
  {k:'evil', ns:['血袍道人','炼尸客','噬魂老鬼','黑袍魔修'],hp:0.95,atk:1.14,df:.9},
  {k:'peer', ns:['同门师兄','外门执事','内门弟子','执法弟子'],hp:0.95,atk:0.92,df:1}
];
/* 敌人不再死按境界表长个头，而是照本族前三可战者的总战力来定：
   同一来源，族强则敌强、族弱则敌弱，不会撞上打不动的墙，也不会后期一刀一个 */
function fighterCount(){
  return S.people.filter(function(p){return p.alive&&!p.isSpouse&&ageOf(p)>=16;}).length;
}
function fieldPower(){
  const cs=S.people.filter(function(p){return p.alive&&!p.isSpouse&&ageOf(p)>=16;})
    .map(function(p){const s=bst(p);return s.hp*s.atk/100;})
    .sort(function(a,b){return b-a;});
  if(!cs.length)return 60;
  return cs.slice(0,Math.min(3,cs.length)).reduce(function(a,x){return a+x;},0);
}
function topRealm(){
  let r=1;
  S.people.forEach(function(p){if(p.alive&&!p.isSpouse&&p.realm>r)r=p.realm;});
  return r;
}
/* diff：来源难度，取 1.0 即"敌我总战力相当"。lv 只用来定名号与外观 */
function mkFoe(kind,lv,diff,n){
  const g=FOES.find(function(x){return x.k===kind;})||FOES[1];
  const cnt=Math.max(1,n||1);
  const tr=topRealm();
  lv=clamp(lv,1,Math.min(31,tr+2));
  /* 敌方每人摊到的战力：先按"我方每人"为基准，再乘来源难度；
     一对一的首领另有加成，成群的敌人则平分队伍总战力 */
  const avail=fighterCount();
  const teamN=Math.min(3,Math.max(1,avail));
  const unit=fieldPower()/teamN;
  const solo=avail<=1?0.78:(avail===2?0.90:1);
  const boss=cnt===1?(teamN>=3?2.5:(teamN===2?1.5:1)):1;
  const per=Math.max(30,unit*(diff||1)*solo*boss);
  const gap=clamp((lv-tr)*0.05,-0.12,0.18);
  const tgt=per*(1+gap);
  /* 由目标战力反推攻与血：血约是攻的 5.2 倍，再按妖兽/魔修的类型系数微调 */
  const k=Math.sqrt(tgt*100/(5.2*g.hp*g.atk));
  const atk=Math.max(5,Math.round(k*g.atk*rnd(92,108)/100));
  const hp=Math.max(40,Math.round(5.2*k*g.hp*rnd(94,106)/100));
  return {name:g.ns[rnd(0,g.ns.length-1)],lv:lv,hp:hp,maxhp:hp,guard:0,kind:kind,
    atk:atk,def:Math.round((4+1.7*tr)*g.df),crit:.08,
    spd:Math.round(8+lv*0.55+rnd(-1,1))};
}

function bst(p){
  const ph=phOf(p);
  const r=p.realm||1, s=effStr(p), t=effInt(p);
  let hp=70+r*30+s*1.6, atk=9+r*3.6+s*.75, def=3+r*1.5+ph.bt*60;
  if(p.phys==='武体'){hp*=1.25;atk*=1.3;}
  if(p.phys==='剑心体'){atk*=1.5;}
  if(hasRelic('jia'))hp*=1.15;
  if(hasRelic('jian'))atk*=1.1;
  const fa=1+0.04*((S.posts&&S.posts.fa)||0);
  hp*=fa;atk*=fa;
  const gf=giftOf(p);
  if(gf){if(gf.atk)atk*=gf.atk;if(gf.hp)hp*=gf.hp;}
  if(policySet('wu')){atk*=1.08;}
  if(hasOwn('cjjian'))atk*=1.08;
  if(hasOwn('cjquan'))hp*=1.10;
  if(hasOwn('cjzhen'))def*=1.12;
  if(S.godY&&S.year<S.godY){atk*=1.2;hp*=1.2;}
  def*=1+0.10*formLv('jin');
  if(hasGong('jing'))def*=1.08;
  if(hasGong('yu'))atk*=1.10;
  const gr=gearOf(p.id);
  let gc=0;
  if(gr){const gm=1+0.06*((gr.up||0));atk+=gr.atk*gm;hp+=gr.hp*gm;def+=gr.def*gm;gc=gr.crit;}
  return {hp:Math.round(hp),atk:Math.round(atk),def:Math.round(def),
    spd:Math.round(8+t*.05+s*.08),crit:clamp(.05+(S.fate.jian||0)*.0012+s*.0008+gc,.05,.55)};
}
function bestFighter(){
  const cs=S.people.filter(p=>p.alive&&!p.isSpouse);
  if(!cs.length)return head();
  let best=cs[0],bv=-1;
  cs.forEach(p=>{const a=bst(p),v=a.hp*a.atk;if(v>bv){bv=v;best=p;}});
  return best;
}
let BT=null;
function cbtOf(p){
  const s=bst(p);
  const b=activeBeast();
  /* 出战灵兽为主家助战：+气血、+攻 */
  const hpB=b?Math.round(b.t*22+b.lv*11):0, atkB=b?Math.round(b.t*3+b.lv*1.5):0;
  return {ref:p,name:p.name,lv:p.realm,hp:s.hp+hpB,maxhp:s.hp+hpB,atk:s.atk+atkB,def:s.def,spd:s.spd,crit:s.crit,guard:0};
}
/* 六方势力联姻带来的血脉特质：配偶带一条，子嗣约半数继承 */
const GIFTS={
  qingyun:{n:'青云剑骨',d:'攻击 +12%',atk:1.12},
  xuedao: {n:'血刀凶性',d:'攻击 +10%、气血 +5%',atk:1.10,hp:1.05},
  bailu:  {n:'白鹿文心',d:'智力 +8、突破 +3%',int:8,brk:0.03},
  yaohu:  {n:'妖狐媚骨',d:'天资 +6、血脉 +6',tal:6,blood:6},
  liushi: {n:'柳氏药脉',d:'寿元 +6%',life:0.06},
  wangjia:{n:'临溪俗骨',d:'气血 +8%',hp:1.08}
};
function giftOf(p){return (p&&p.gift&&GIFTS[p.gift])||null;}
/* 宗门职阶：与外门阁职分开，是一条靠境界与贡献往上爬的rank线 */
const RANKS=[
  {n:'杂役',   realm:1, rep:0,  contrib:0,    wage:0},
  {n:'外门弟子',realm:4, rep:0,  contrib:80,   wage:40},
  {n:'内门弟子',realm:8, rep:10, contrib:200,  wage:100},
  {n:'真传弟子',realm:13,rep:25, contrib:450,  wage:200},
  {n:'执事',   realm:18,rep:45, contrib:800,  wage:360},
  {n:'长老',   realm:24,rep:70, contrib:1400, wage:600}
];
function rankLv(){return clamp(S.rank||0,0,RANKS.length-1);}
function rankNext(){return RANKS[rankLv()+1]||null;}
/* 家训：一族立身之本，四者择一，改换要花银子且十年内不得再改 */
const POLICIES=[
  {k:'wu',   n:'尚武传家', d:'全族武力 +6、战力 +8%',   cost:500},
  {k:'wen',  n:'诗书传家', d:'全族智力 +6、修炼 +6%',   cost:500},
  {k:'shang',n:'经商传家', d:'产业年入 +15%',           cost:600},
  {k:'xue',  n:'绵延血脉', d:'新生儿血脉 +5、天资 +3',  cost:800}
];
function policySet(k){return (S.policy||'')===k;}
function setPolicy(k){
  const p=POLICIES.find(function(x){return x.k===k;});
  if(!p)return 'none';
  if(policySet(k))return 'same';
  if(S.polY&&S.year-S.polY<10)return 'cool';
  if(S.stones<p.cost)return 'poor';
  S.stones-=p.cost;S.policy=k;S.polY=S.year;
  log('','祠堂议定家训：'+p.n);
  return p.n;
}
/* 客卿：外姓修士坐镇，领年俸、添产业进项 */
const GUEST_TRAITS=['善剑','通医','精算','识宝','善阵'];
function guestCap(){return clamp(2+Math.floor((S.temple||0)/4),2,4);}
function guestWage(g){return g.lv*18;}
function guestCost(){return 500+300*((S.guests||[]).length);}
function guestGain(){return (S.guests||[]).reduce(function(a,g){return a+g.lv*6;},0);}
function guestName(){
  const SUR=['秦','孟','裴','岑','褚','薛','霍','厉','阮','钟','费','滕'];
  const SUF=['清','崖','客','翁','生','子'];
  for(let i=0;i<80;i++){
    const n=SUR[rnd(0,SUR.length-1)]+MINGZI[rnd(0,MINGZI.length-1)]+SUF[rnd(0,SUF.length-1)];
    if(!nameTaken(n))return n;
  }
  return '客卿'+((S.guests||[]).length+1);
}
function hireGuest(){
  if(!S.guests)S.guests=[];
  if(S.guests.length>=guestCap())return 'full';
  const c=guestCost();
  if(S.stones<c)return 'poor';
  S.stones-=c;
  const g={n:'',lv:rnd(6,14),trait:GUEST_TRAITS[rnd(0,GUEST_TRAITS.length-1)]};
  g.n=guestName();
  S.guests.push(g);
  log('','礼聘客卿'+g.n+'（'+realmName(g.lv)+'·'+g.trait+'），年俸 '+guestWage(g)+' 灵石');
  return g;
}
function dismissGuest(i){
  const g=(S.guests||[])[i];
  if(!g)return false;
  S.guests.splice(i,1);S.rep=Math.max(0,S.rep-1);
  log('','辞退客卿'+g.n+'，族中议论其薄情，声望 -1');
  return true;
}
function guestYear(notes){
  const gs=S.guests||[];
  if(!gs.length)return;
  const pay=gs.reduce(function(a,g){return a+guestWage(g);},0);
  if(S.stones<pay){S.guests=[];notes.push('灵石不继，客卿尽数散去');return;}
  S.stones-=pay;
  const keep=gs.filter(function(g){return !(ch(0.05)&&(S.rep||0)<60);});
  if(keep.length<gs.length)notes.push('客卿嫌族小庙低，辞馆而去');
  S.guests=keep;
}
/* 兽潮：山外妖兽成群下山，按族中前三人战力硬顶 */
function tideYear(notes){
  if(S.year<17||S.year%8!==0)return;
  if(!ch(0.4))return;
  const top=S.people.filter(function(p){return p.alive&&!p.isSpouse&&ageOf(p)>=16;})
    .map(function(p){const b=bst(p);return b.hp*b.atk/1000;})
    .sort(function(a,b){return b-a;}).slice(0,5);
  const mine=top.reduce(function(a,b){return a+b;},0)*(1+0.05*formLv('jin'))*(1+0.04*((S.posts&&S.posts.fa)||0));
  if(mine<=0)return;
  /* 三档兽潮：小股、成群、兽王，来势越凶，缴获越厚 */
  const ti=rnd(0,2), mul=[0.55,0.95,1.45][ti];
  const tn=['小股妖兽','成群妖兽','兽王率兽潮'][ti];
  const foe=Math.round(mine*mul);
  if(mine*(0.9+Math.random()*0.35)>=foe){
    const st=Math.round(90+(S.rep||0)*2+foe*0.7);
    S.stones+=st;S.rep=Math.min(100,S.rep+2);
    notes.push(tn+'下山，族中力战得胜，缴获灵石 '+st);
    log('',tn+'下山，族中力战却之，声望 +2、灵石 +'+st);
  }else{
    const loss=Math.round(S.stones*(0.06+0.06*ti));
    S.stones-=loss;S.rep=Math.max(0,S.rep-3);
    const vic=S.people.filter(function(p){return p.alive&&!p.isSpouse&&ageOf(p)>=16;});
    let dead='';
    if(vic.length&&ch(ti===2?0.22:0.14)){
      const v=vic[rnd(0,vic.length-1)];
      dead='，'+v.name+'力战身死';
      bury(v);
    }else if(vic.length){
      const v=vic[rnd(0,vic.length-1)];
      v.str=Math.max(1,v.str-5);dead='，'+v.name+'重伤（武力 -5）';
    }
    notes.push(tn+'破门而入，损灵石 '+loss+dead);
    log('',tn+'破门，损灵石 '+loss+dead+'，声望 -3');
  }
}
function upRank(){
  if(S.sect<0)return 'nosect';
  const nx=rankNext();
  if(!nx)return 'max';
  const h=head();
  if(!h||h.realm<nx.realm)return 'realm';
  if((S.rep||0)<nx.rep)return 'rep';
  if(S.contrib<nx.contrib)return 'poor';
  S.contrib-=nx.contrib; S.rank=rankLv()+1;
  log('','宗门论功行赏，'+h.name+' 升为'+nx.n+'，年俸 +'+nx.wage+' 灵石');
  return nx.n;
}
/* 离族：外嫁、逐出、改投他门，都要把配偶关系断干净，免得亡者占着活人的婚位 */
function leaveClan(p,how){
  if(!p||!p.alive)return;
  p.alive=false;p.death=S.year;p.out=how;
  p.onTrip=0;
  dropGearOf(p.id);
  if(p.spouse){
    const s=byId(p.spouse);
    if(s&&s.alive){s.wasSpouse=s.wasSpouse||[];s.wasSpouse.push(p.id);s.spouse=null;}
    p.spouse=null;
  }
  if(p.id===S.headId)succession([]);
}
/* ===== 随身法器：一人一件，铸出自动分给战力最高者 ===== */
const GEAR_T=[
  {t:1,n:'凡器',mine:6, stone:180, atk:[6,10],  hp:[30,50],   def:[2,4],   crit:0.00,
   names:['青锋剑','铁胎弓','柳叶刀','短匕','熟铜棍']},
  {t:2,n:'灵器',mine:12,stone:420, atk:[14,22], hp:[70,110],  def:[5,8],   crit:0.02,
   names:['流云剑','赤铜锤','寒星枪','青木杖','乌金刀']},
  {t:3,n:'宝器',mine:22,stone:900, atk:[28,40], hp:[150,220], def:[10,15], crit:0.04,
   names:['玄铁重剑','九幽爪','紫雷枪','白骨幡','寒月轮']},
  {t:4,n:'仙器',mine:36,stone:1800,atk:[48,70], hp:[260,400], def:[16,24], crit:0.06,
   names:['太虚剑','镇岳印','星河幡','青莲剑','斩仙飞刀']}
];
function gearTier(t){return GEAR_T.find(function(x){return x.t===t;})||GEAR_T[0];}
function gearPow(g){return g?(g.atk*3+g.hp*0.35+g.def*2.4+g.crit*400)*(1+0.06*((g.up||0))):0;}
function gearMul(g){return 1+0.06*((g&&g.up)||0);}
function gearUpCost(g){
  const u=(g&&g.up)||0;
  return {stone:Math.round((140+110*g.t)*(u+1)),mine:2*g.t+(u+1)};
}
function bestGearOnBody(){
  const a=(S.gear||[]).filter(function(g){return !!g.pid;});
  a.sort(function(x,y){return gearPow(y)-gearPow(x);});
  return a[0]||null;
}
/* 族器淬炼：后期灵石太多没处花，这里是唯一能一直往里砸的口子 */
function upGear(){
  const g=bestGearOnBody();
  if(!g)return 'none';
  if((g.up||0)>=9)return 'max';
  const c=gearUpCost(g);
  if(S.stones<c.stone)return 'poor';
  if(S.mine<c.mine)return 'mine';
  S.stones-=c.stone;S.mine-=c.mine;
  g.up=(g.up||0)+1;
  const who=gearHolderName(g);
  log('','以矿料重铸「'+g.n+'」，淬炼至 +'+g.up+'（攻血防各 +'+Math.round(6*g.up)+'%）'+(who!=='在库'?'，'+who+'持之更利':'，存于器库'));
  return g;
}
function gearOf(pid){
  const a=S.gear||[];
  for(let i=0;i<a.length;i++)if(a[i].pid===pid)return a[i];
  return null;
}
function gearHolderName(g){
  if(!g||!g.pid)return '在库';
  const p=byId(g.pid);
  return p&&p.alive?p.name:'在库';
}
function autoGiveGear(it){
  const pool=S.people.filter(function(p){return p.alive&&!p.isSpouse&&ageOf(p)>=12;});
  if(!pool.length){it.pid=null;return null;}
  const free=pool.filter(function(p){return !gearOf(p.id);});
  if(free.length){
    free.sort(function(a,b){const x=bst(a),y=bst(b);return y.hp*y.atk-x.hp*x.atk;});
    it.pid=free[0].id;return free[0];
  }
  /* 人手一件了，就把最弱的那件换下，让新人持器 */
  const list=pool.map(function(p){return {p:p,g:gearOf(p.id)};})
    .sort(function(a,b){return gearPow(a.g)-gearPow(b.g);});
  const worst=list[0];
  if(worst&&gearPow(worst.g)<gearPow(it)){
    worst.g.pid=null;
    it.pid=worst.p.id;
    return worst.p;
  }
  it.pid=null;
  return null;
}
function rebalanceGear(){
  const items=(S.gear||[]).slice().sort(function(a,b){return gearPow(b)-gearPow(a);});
  items.forEach(function(g){g.pid=null;});
  const pool=S.people.filter(function(p){return p.alive&&!p.isSpouse&&ageOf(p)>=12;});
  pool.sort(function(a,b){const x=bst(a),y=bst(b);return y.hp*y.atk-x.hp*x.atk;});
  const n=Math.min(items.length,pool.length);
  for(let i=0;i<n;i++)items[i].pid=pool[i].id;
  return n;
}
function forgeGear(t){
  const T=gearTier(t);
  if(S.mine<T.mine)return 'mine';
  if(S.stones<T.stone)return 'poor';
  S.mine-=T.mine;
  if(!ch(forgeRate())){
    S.stones-=Math.round(T.stone*0.5);
    log('','铸'+T.n+'失败，矿料尽废');
    return 'fail';
  }
  S.stones-=T.stone;
  const rd=function(a){return rnd(a[0],a[1]);};
  const it={t:T.t,n:T.names[rnd(0,T.names.length-1)],
    atk:Math.round(rd(T.atk)*(0.9+Math.random()*0.25)),
    hp:Math.round(rd(T.hp)*(0.9+Math.random()*0.25)),
    def:Math.round(rd(T.def)*(0.9+Math.random()*0.25)),
    crit:+(T.crit+Math.random()*0.01).toFixed(3),pid:null};
  S.gear=S.gear||[];
  S.gear.push(it);
  const who=autoGiveGear(it);
  log('','铸成'+T.n+'「'+it.n+'」（攻+'+it.atk+' 血+'+it.hp+' 防+'+it.def+'）'+(who?'，付与'+who.name:'，存入器库'));
  return {it:it,who:who?who.name:null};
}
function dropGearOf(pid){
  const g=gearOf(pid);
  if(g)g.pid=null;
}
/* ===== 立世子：押一人，全族资源向他倾斜 ===== */
function heirOf(){const p=byId(S.heir);return p&&p.alive?p:null;}
function heirCands(){
  return S.people.filter(function(p){
    return p.alive&&!p.isSpouse&&p.id!==S.headId&&ageOf(p)>=14&&ageOf(p)<=45;
  }).sort(function(a,b){return (b.talent*2+b.blood+aptOf(b))-(a.talent*2+a.blood+aptOf(a));});
}
function pickHeir(){
  if(heirOf())return 'has';
  const c=heirCands();
  if(!c.length)return 'nobody';
  const p=c[0];
  S.heir=p.id;S.heirY=S.year;
  S.rep=Math.min(100,S.rep+2);
  log('','家主立'+p.name+'为世子，祠堂昭告全族');
  return p.name;
}
function dropHeir(){
  if(!heirOf())return 'none';
  S.heir=0;S.rep=Math.max(0,S.rep-3);
  log('','废世子，族中议论纷纷，声望 -3');
  return true;
}
function heirYear(notes){
  const p=heirOf();
  if(!p)return;
  /* 世子每年受教：天资与武力各涨一点，修为另有加成（kOf 内生效） */
  if(ch(0.6))p.talent=clamp(p.talent+1,1,100);
  if(ch(0.5))p.str=clamp(p.str+1,1,99);
  if(p.id===S.heir&&!p.heirLog){p.heirLog=1;notes.push('世子 '+p.name+' 入祠堂受教，天资渐长');}
}
/* ===== 家族神通：族望等级解锁，十年一用 ===== */
const SHENS=[
  {k:'mai', n:'血脉共鸣', lv:2, d:'全族修为暴涨（各得 1.5 年修为）'},
  {k:'zu',  n:'祖灵附体', lv:4, d:'十年之内，全族战力气血 +20%'},
  {k:'kai', n:'开枝散叶', lv:6, d:'一举添三名子嗣'},
  {k:'yun', n:'族运亨通', lv:8, d:'当年产业年入翻倍'}
];
function shenOpen(s){return sysLv()>=s.lv;}
function shenCd(s){const y=(S.shen&&S.shen[s.k])||0;return y?Math.max(0,10-(S.year-y)):0;}
function useShen(k){
  const s=SHENS.find(function(x){return x.k===k;});
  if(!s)return 'none';
  if(!shenOpen(s))return 'lock';
  if(shenCd(s)>0)return 'cool';
  S.shen=S.shen||{};S.shen[k]=S.year;
  if(k==='mai'){
    S.people.forEach(function(p){if(p.alive&&ageOf(p)>=16)p.exp+=need(p.realm)*1.5;});
    log('','血脉共鸣，全族同修，修为大进');
  }else if(k==='zu'){
    S.godY=S.year+10;
    log('','祖灵附体，十年之内全族战力气血大盛');
  }else if(k==='kai'){
    let n=0;
    for(let i=0;i<3;i++){
      const fa=S.people.filter(function(p){return p.alive&&!p.isSpouse&&ageOf(p)>=18&&ageOf(p)<=fertMax(p)&&p.spouse;});
      if(!fa.length)break;
      const p=fa[rnd(0,fa.length-1)];
      if(bear(p))n++;
    }
    log('','开通枝散叶之神通，一夕添丁 '+n+' 人');
  }else if(k==='yun'){
    S.boomY=S.year;
    log('','族运亨通，本年产业翻倍');
  }
  return s.n;
}
/* ===== 势力寻仇：被打狠了的势力会带人上门 ===== */
function raidPower(){
  /* 与前排战力同一把尺子：全族前六的战力之和，客卿按境界折算 */
  const top=S.people.filter(function(p){return p.alive&&!p.isSpouse&&ageOf(p)>=16;})
    .map(function(p){const b=bst(p);return b.hp*b.atk/100;})
    .sort(function(a,b){return b-a;}).slice(0,6);
  return top.reduce(function(a,b){return a+b;},0)*(1+0.05*formLv('jin'))*(1+0.04*((S.posts&&S.posts.fa)||0))
    +(S.guests||[]).reduce(function(a,g){return a+g.lv*40;},0);
}
function raidYear(){
  if(S.year<12||S.year%3!==0)return false;
  if(S.raidY===S.year)return false;
  const foes=FACTIONS.filter(function(f){return favOf(f.k)<15;});
  if(!foes.length)return false;
  if(!ch(0.10+(S.rep||0)/500))return false;
  const f=foes[rnd(0,foes.length-1)];
  S.raidY=S.year;
  const my=raidPower();
  const foeP=Math.round(my*(0.75+0.012*f.lv)*(0.94+Math.random()*0.12));
  const win=clamp(my/(my+foeP),0.08,0.92);
  const cost=Math.round(300+f.lv*50);
  M={title:f.n+'打上门来',
    text:f.n+'记恨陈家已久，点齐人马压在山门外。族中能战者 '+Math.max(1,S.people.filter(function(p){return p.alive&&!p.isSpouse&&ageOf(p)>=16;}).length)+' 人，护族之力约 '+Math.round(my)+'，来敌约 '+foeP+'。',
    opts:[
      {l:'倾族迎战',fn:function(){
        if(Math.random()<win){
          const st=Math.round(400+f.lv*60);
          S.stones+=st;S.rep=Math.min(100,S.rep+4);
          setFav(f.k,favOf(f.k)+6);
          log('','迎战'+f.n+'得胜，缴获 '+st+' 灵石，声望 +4');
        }else{
          const loss=Math.round(S.stones*0.25);
          S.stones-=loss;S.rep=Math.max(0,S.rep-6);
          const v=S.people.filter(function(p){return p.alive&&!p.isSpouse&&ageOf(p)>=16;});
          if(v.length&&ch(0.25))bury(v[rnd(0,v.length-1)]);
          log('','迎战'+f.n+'大败，损灵石 '+loss+'，声望 -6');
        }
      }},
      {l:'闭门死守 · 声望 -3',fn:function(){
        if(Math.random()<clamp(win+0.2,0.2,0.95)){
          S.stones=Math.max(0,S.stones-Math.round(S.stones*0.08));
          S.rep=Math.max(0,S.rep-3);
          log('','闭门死守，'+f.n+'攻山不入，只损些粮食，声望 -3');
        }else{
          const loss=Math.round(S.stones*0.2);
          S.stones-=loss;S.rep=Math.max(0,S.rep-6);
          const inds=IND.filter(function(x){return indLv(x.k)>0;});
          if(inds.length){const t=inds[rnd(0,inds.length-1)];if(t.k==='shop')S.shop=Math.max(0,S.shop-1);else S.ind[t.k]=Math.max(0,(S.ind[t.k]||0)-1);}
          log('','死守不住，'+f.n+'破了山门，损灵石 '+loss+'，一处产业被砸');
        }
      }},
      {l:'破财求和 · '+cost+' 灵石',fn:function(){
        if(S.stones<cost){toast('灵石不够，只能迎战');return;}
        S.stones-=cost;setFav(f.k,favOf(f.k)+10);S.rep=Math.max(0,S.rep-2);
        log('','备厚礼与'+f.n+'和解，破财 '+cost+' 灵石，好感 +10');
      }}
    ]};
  return true;
}
/* ===== 势力内应：好感低时会有人混进族里做手脚 ===== */
function spyYear(notes){
  if(S.year<10||S.year%4!==0||S.spyY===S.year)return;
  const foes=FACTIONS.filter(function(f){return favOf(f.k)<20;});
  if(!foes.length)return;
  if(!ch(0.22))return;
  S.spyY=S.year;
  const f=foes[rnd(0,foes.length-1)];
  const guard=clamp(0.25+0.12*((S.posts&&S.posts.fa)||0)+(S.jail||[]).length*0.05,0.25,0.8);
  if(ch(guard)){
    const st=200+f.lv*30;
    S.stones+=st;S.rep=Math.min(100,S.rep+2);
    notes.push('擒获'+f.n+'细作一名，拷问得灵石 '+st);
    log('','执法堂擒下'+f.n+'细作，拷出灵石 '+st+'，声望 +2');
    return;
  }
  const roll=Math.random();
  if(roll<0.4){
    const keys=Object.keys(S.pills).filter(function(k){return (S.pills[k]||0)>0;});
    if(keys.length){const k=keys[rnd(0,keys.length-1)];S.pills[k]--;}
    notes.push(f.n+'细作摸进丹房，偷走一枚丹药');
    log('',''+f.n+'细作潜入丹房，丹药失窃');
  }else if(roll<0.75){
    const loss=Math.round(S.stones*0.06);
    S.stones-=loss;
    notes.push(f.n+'细作卷走账房 '+loss+' 灵石');
    log('',''+f.n+'细作卷走账房 '+loss+' 灵石');
  }else{
    S.rep=Math.max(0,S.rep-5);
    S.branchP=(S.branchP||0)+12;
    notes.push(f.n+'细作在族中挑唆，分家声势大盛，声望 -5');
    log('',''+f.n+'细作挑唆分家，声望 -5');
  }
}
/* ===== 钱庄：可借可贷，逾期拍卖产业 ===== */
function loanTake(n){
  const amts={a:800,b:2000,c:4000};
  const amt=amts[n];
  if(!amt)return 'none';
  if((S.loans||[]).length>=2)return 'full';
  S.loans=S.loans||[];
  S.loans.push({amt:amt,left:5});
  S.stones+=amt;
  log('','向临溪钱庄借银 '+amt+' 灵石，五年为期，本息 1.75 倍');
  return amt;
}
function loanRepay(i){
  const L=(S.loans||[])[i];
  if(!L)return 'none';
  const due=Math.round(L.amt*1.75);
  if(S.stones<due)return 'poor';
  S.stones-=due;S.loans.splice(i,1);S.rep=Math.min(100,S.rep+2);
  log('','还清钱庄本息 '+due+' 灵石，信誉见长');
  return due;
}
function loanYear(notes){
  const ls=S.loans||[];
  if(!ls.length)return;
  const keep=[];
  ls.forEach(function(L){
    L.left--;
    if(L.left>0){keep.push(L);return;}
    const due=Math.round(L.amt*1.75);
    if(S.stones>=due){S.stones-=due;notes.push('钱庄本息 '+due+' 灵石到期已还');return;}
    /* 还不上：拍卖产业 */
    const inds=IND.filter(function(x){return indLv(x.k)>0;});
    let deal='';
    if(inds.length){
      const t=inds[rnd(0,inds.length-1)];
      if(t.k==='shop')S.shop=Math.max(0,S.shop-1);else S.ind[t.k]=Math.max(0,(S.ind[t.k]||0)-1);
      deal='，'+t.n+'被钱庄收走';
    }
    S.stones=0;S.rep=Math.max(0,S.rep-8);
    notes.push('钱庄逼债，本息未还，声望 -8'+deal);
    log('','钱庄逼债，产业被收'+deal+'，声望 -8');
  });
  S.loans=keep;
}
function invTake(n){
  const amts={a:500,b:1500};
  const amt=amts[n];
  if(!amt||S.stones<amt)return 'poor';
  S.stones-=amt;
  S.invests=S.invests||[];
  S.invests.push({amt:amt,left:3});
  log('','放贷给县中商户 '+amt+' 灵石，三年后收回本息');
  return amt;
}
function invYear(notes){
  const arr=S.invests||[];
  if(!arr.length)return;
  const keep=[];
  arr.forEach(function(v){
    v.left--;
    if(v.left>0){keep.push(v);return;}
    if(ch(0.1)){notes.push('放出去的 '+v.amt+' 灵石，商户跑了，本息无归');log('','商户卷款跑路，放贷本息无归');return;}
    const back=Math.round(v.amt*1.35);
    S.stones+=back;
    notes.push('放贷收回本息 '+back+' 灵石');
    log('','放贷收回本息 '+back+' 灵石');
  });
  S.invests=keep;
}
/* ===== 官府：纳税、徭役、捐官 ===== */
function taxDue(){return Math.round(clanLive()*2+IND.reduce(function(a,x){return a+indLv(x.k);},0)*8);}
function yamenName(v){return v>=80?'县尊青眼':v>=55?'相识有礼':v>=30?'公事公办':v>=15?'多有刁难':'视你如仇';}
function payTax(){
  const due=taxDue();
  if(S.stones<due)return 'poor';
  S.stones-=due;
  S.yamen=clamp((S.yamen||50)+2,0,100);
  return due;
}
function buyOffice(){
  if(S.office)return 'own';
  if(S.stones<2000)return 'poor';
  S.stones-=2000;S.office=1;S.yamen=clamp((S.yamen||50)+15,0,100);
  S.rep=Math.min(100,S.rep+10);
  log('','捐得县中散官一职，免徭役，声望 +10');
  return true;
}
function taxYear(notes){
  if(S.office)return;
  const due=taxDue();
  if(S.stones>=due){
    S.stones-=due;
    S.yamen=clamp((S.yamen||50)+1,0,100);
  }else{
    S.yamen=clamp((S.yamen||50)-8,0,100);
    notes.push('本年赋税欠缴，衙门记了一笔');
    log('','赋税欠缴，衙门记了一笔');
  }
  /* 徭役：三年一次，抽一名壮丁 */
  if(S.year%3===0){
    const pool=S.people.filter(function(p){return p.alive&&!p.isSpouse&&ageOf(p)>=18&&ageOf(p)<=50;});
    if(pool.length){
      const p=pool[rnd(0,pool.length-1)];
      p.str=Math.max(1,p.str-2);
      notes.push('衙门抽丁服役，'+p.name+' 回来时瘦了一圈（武力 -2）');
    }
  }
  /* 衙门刁难 */
  if((S.yamen||50)<25&&ch(0.15)){
    const fine=Math.round(150+Math.random()*250);
    S.stones=Math.max(0,S.stones-fine);
    notes.push('衙门寻了个由头查账，罚银 '+fine);
    log('','衙门查账，罚银 '+fine+' 灵石');
  }
}
/* ===== 门下行走：遣子弟往六方当差或求学 ===== */
const TRIP_KINDS={work:{n:'当差'},study:{n:'求学'}};
function tripCap(){return S.sect>=2?3:2;}
function tripPool(){
  return S.people.filter(function(p){
    return p.alive&&!p.isSpouse&&!p.onTrip&&p.id!==S.headId&&ageOf(p)>=16&&ageOf(p)<=45;
  });
}
function sendTrip(kind){
  const k=S.tripFac;
  const f=FACT[k];
  if(!f)return 'nofac';
  if((S.trips||[]).length>=tripCap())return 'full';
  if(favOf(k)<20)return 'cold';
  const pool=tripPool();
  if(!pool.length)return 'nobody';
  pool.sort(function(a,b){return (b.talent*2+b.blood+b.realm*4)-(a.talent*2+a.blood+a.realm*4);});
  const p=pool[0];
  p.onTrip=1;
  S.trips=S.trips||[];
  S.trips.push({pid:p.id,fac:k,kind:kind,left:rnd(2,4)});
  log('','遣'+p.name+'往'+f.n+TRIP_KINDS[kind].n+'，约期而返');
  return {name:p.name,fac:f.n,kind:TRIP_KINDS[kind].n};
}
function tripYear(notes){
  const arr=S.trips||[];
  if(!arr.length)return;
  const keep=[];
  arr.forEach(function(t){
    const p=byId(t.pid);
    if(!p||!p.alive)return;
    t.left--;
    if(t.left>0){keep.push(t);return;}
    const f=FACT[t.fac];
    /* 改投他门：极少数，丢了人还丢脸 */
    if(ch(0.05)){
      leaveClan(p,'改投'+f.n);
      S.rep=Math.max(0,S.rep-6);
      notes.push(p.name+'在外改投'+f.n+'，不肯归族，声望 -6');
      log('',p.name+'改投'+f.n+'门墙，陈家面上无光');
      return;
    }
    /* 遇险被扣，归期推后 */
    if(ch(0.10)){
      t.left=rnd(1,2);keep.push(t);
      notes.push(p.name+'在'+f.n+'遇险被扣，归期推后');
      return;
    }
    p.onTrip=0;
    if(t.kind==='work'){
      const st=120+f.lv*40+rnd(0,80);
      S.stones+=st;S.contrib+=8;S.rep=Math.min(100,S.rep+2);setFav(t.fac,favOf(t.fac)+3);
      notes.push(p.name+'自'+f.n+'当差归族，带俸 '+st+' 灵石');
      log('',p.name+'自'+f.n+'当差归族，灵石 +'+st+'、贡献 +8');
    }else{
      p.exp+=need(p.realm)*1.2;
      S.rep=Math.min(100,S.rep+1);setFav(t.fac,favOf(t.fac)+2);
      let ex='';
      if(ch(0.35)){S.pages=(S.pages||0)+1;ex='，抄得秘籍残页一张';}
      notes.push(p.name+'自'+f.n+'求学归来，修为大进'+ex);
      log('',p.name+'自'+f.n+'求学归来'+ex);
    }
  });
  S.trips=keep;
}
/* ===== 灵田：一季只种一样，看年景收成 ===== */
const CROPS=[
  {k:'dao',n:'灵稻',y:3,herb:[88,98], stone:0,  risk:0,   d:'三年一熟，最稳'},
  {k:'cao',n:'百草',y:2,herb:[58,68], stone:0,  risk:0.3, d:'两年一熟，三成歉收'},
  {k:'guo',n:'朱果',y:4,herb:[135,155],stone:320,risk:0.2, d:'四年一熟，两成绝收'}
];
function plantCrop(k){
  const c=CROPS.find(function(x){return x.k===k;});
  if(!c)return 'none';
  if(S.plot)return 'busy';
  if(indLv('yao')<2)return 'noind';
  S.plot={k:k,left:c.y,total:c.y};
  log('','灵田下种'+c.n+'，'+c.y+' 年可收');
  return c.n;
}
function plotYear(notes){
  if(!S.plot)return;
  S.plot.left--;
  if(S.plot.left>0)return;
  const c=CROPS.find(function(x){return x.k===S.plot.k;})||CROPS[0];
  S.plot=null;
  if(c.risk&&ch(c.risk)){
    const hb=Math.round(rnd(c.herb[0],c.herb[1])*0.4);
    S.herb+=hb;
    notes.push('灵田'+c.n+'遇了年景，只收药材 '+hb);
    log('','灵田'+c.n+'歉收，仅得药材 '+hb+' 份');
  }else{
    const hb=rnd(c.herb[0],c.herb[1]);
    S.herb+=hb;
    let ex='';
    if(c.stone){S.stones+=c.stone;ex='、灵石 +'+c.stone;}
    notes.push('灵田'+c.n+'丰收，药材 +'+hb+ex);
    log('','灵田'+c.n+'丰收，药材 +'+hb+ex);
  }
}
/* ===== 族规判罚：族中出了丑事，家主当众裁断 ===== */
const RULE_CASES=[
  function(){
    const p=pickP(16,45);
    if(!p)return null;
    return {title:'忤逆不孝',text:p.name+'当着族人摔了祠堂的茶盏，说长辈偏心。',
      opts:[
        {l:'家法重责，跪祠三日',fn:function(){p.str=Math.max(1,p.str-3);S.rep=Math.min(100,S.rep+3);log('','重责'+p.name+'，族中肃然，声望 +3');}},
        {l:'宽宥了事（声望 -2）',fn:function(){S.rep=Math.max(0,S.rep-2);p.int=clamp(p.int+2,1,99);log('','宽宥'+p.name+'，其心稍安，声望 -2');}},
        {l:'逐出族谱',fn:function(){leaveClan(p,'被逐出族');S.rep=Math.min(100,S.rep+5);log('','逐出'+p.name+'，声望 +5');}}
      ]};
  },
  function(){
    const p=pickP(16,35);
    if(!p)return null;
    return {title:'私通外姓',text:'有人撞见'+p.name+'夜里与山外修士私相授受，还收了一枚玉佩。',
      opts:[
        {l:'沉塘正法',fn:function(){leaveClan(p,'家法沉塘');S.rep=Math.min(100,S.rep+2);log('',''+p.name+'依家法沉塘，族中噤声');}},
        {l:'许其成婚，收聘礼',fn:function(){leaveClan(p,'嫁与外姓');S.stones+=400;S.rep=Math.max(0,S.rep-1);log('','许'+p.name+'与外姓成婚，收聘礼 400 灵石');}},
        {l:'压下不表',fn:function(){if(ch(0.5)){S.rep=Math.max(0,S.rep-5);log('','丑事外传，声望 -5');}else log('','此事压下了，无人再提');}}
      ]};
  },
  function(){
    const p=pickP(18,50);
    if(!p)return null;
    return {title:'盗卖产业',text:'账房查出'+p.name+'私卖了两亩族田，钱进了自己腰包。',
      opts:[
        {l:'追赃，逐出家门',fn:function(){S.stones+=300;leaveClan(p,'盗卖族产被逐');S.rep=Math.min(100,S.rep+3);log('','追回 300 灵石，'+p.name+'被逐，声望 +3');}},
        {l:'送官究办',fn:function(){S.stones+=150;S.rep=Math.min(100,S.rep+1);leaveClan(p,'送官究办');log('','把'+p.name+'送官，得 150 灵石');}},
        {l:'罚俸私了',fn:function(){S.stones=Math.max(0,S.stones-200);log('','私了此事，倒贴 200 灵石封口');}}
      ]};
  }
];
function ruleYear(){
  if(S.year<6||S.year%5!==0)return false;
  if(S.ruleY===S.year)return false;
  if(!ch(0.55))return false;
  const cases=RULE_CASES.slice();
  for(let i=cases.length-1;i>0;i--){const j=rnd(0,i);const t=cases[i];cases[i]=cases[j];cases[j]=t;}
  for(let i=0;i<cases.length;i++){
    const r=cases[i]();
    if(r){S.ruleY=S.year;M=r;return true;}
  }
  return false;
}
/* ===== 秘籍残页 → 自创功法 ===== */
const OWN_GONG=[
  {k:'cjjian',n:'陈家剑诀',page:4,stone:600,d:'全族攻击 +8%'},
  {k:'cjxin', n:'陈家心法',page:4,stone:600,d:'全族修炼 +6%'},
  {k:'cjquan',n:'伏魔拳谱',page:5,stone:800,d:'全族气血 +10%'},
  {k:'cjzhen',n:'镇族法印',page:6,stone:1000,d:'全族防御 +12%'}
];
function hasOwn(k){return !!(S.own&&S.own[k]);}
function craftOwn(k){
  const g=OWN_GONG.find(function(x){return x.k===k;});
  if(!g)return 'none';
  if(hasOwn(k))return 'own';
  if((S.pages||0)<g.page)return 'page';
  if(S.stones<g.stone)return 'poor';
  S.pages-=g.page;S.stones-=g.stone;
  S.own=S.own||{};S.own[k]=1;
  log('','残页参悟成篇，陈家自创《'+g.n+'》，'+g.d);
  return g.n;
}
/* ===== 送亲结好：把未婚族人送去他门，换聘礼与好感 ===== */
function sendBride(k){
  const f=FACT[k];
  if(!f)return 'none';
  if(favOf(k)<40)return 'cold';
  const pool=S.people.filter(function(p){return p.alive&&!p.isSpouse&&canMarry(p)&&ageOf(p)>=16;});
  if(!pool.length)return 'nobody';
  pool.sort(function(a,b){return a.talent-b.talent;});
  const p=pool[0];
  const gift=260+f.lv*30;
  leaveClan(p,'送亲入'+f.n);
  S.stones+=gift;setFav(k,favOf(k)+12);S.rep=Math.min(100,S.rep+1);
  log('','送'+p.name+'入'+f.n+'结好，得聘礼 '+gift+' 灵石，好感 +12');
  return {name:p.name,fac:f.n,stone:gift};
}


function activeBeast(){
  const a=(S&&S.beasts)||[];
  if(!a.length)return null;
  return a[clamp(S.beastOn||0,0,a.length-1)];
}
/* ===== 灵兽 ===== */
function beastCap(){return Math.min(6,4+Math.floor((S.temple||0)/3));}
function beastPower(b){return Math.round((b.t*24+b.lv*8)*(b.breed?1.1:1));}
function breedBeast(){
  if(S.breedY===S.year)return 'done';
  const bs=S.beasts||[];
  if(bs.length>=beastCap())return 'full';
  const c=bs.filter(function(b){return b.lv>=3;});
  if(c.length<2)return 'few';
  if(S.stones<300||S.herb<30)return 'poor';
  S.stones-=300;S.herb-=30;
  const a=c[0], b2=c[1];
  let t=clamp(Math.round((Math.max(a.t,b2.t)+1)*0.82)+rnd(0,1),1,5);
  let mut=false;
  if(ch(0.18)){t=clamp(t+1,1,5);mut=true;}
  const cands=BEASTS.filter(function(x){return x.t===t;});
  const nb={n:(cands.length?cands[rnd(0,cands.length-1)]:BEASTS[0]).n,t:t,lv:1,breed:mut?2:1};
  S.beasts.push(nb);S.breedY=S.year;
  log('','灵兽牧场以'+a.n+'与'+b2.n+'配种，得幼兽「'+nb.n+'」'+t+' 阶'+(mut?'，血脉有异，战力更盛':''));
  return nb;
}
function addBeast(){
  if(!S.beasts)S.beasts=[];
  if(S.beasts.length>=beastCap())return null;
  const b=BEASTS[rnd(0,BEASTS.length-1)];
  const o={n:b.n,t:b.t,lv:rnd(1,2)};
  S.beasts.push(o);return o;
}
function feedBeast(i){
  const b=(S.beasts||[])[i];
  if(!b||b.lv>=10||S.herb<20)return false;
  S.herb-=20;b.lv++;
  return true;
}
/* ===== 地牢 ===== */
function jailCap(){return 3+((S.posts&&S.posts.fa)||0);}
function jailIncome(){return (S.jail||[]).reduce((a,x)=>a+Math.round(x.lv*7),0);}
function addJail(f){
  if(!S.jail)S.jail=[];
  if(S.jail.length>=jailCap())return false;
  S.jail.push({n:f.name,lv:f.lv});
  return true;
}
function mkFoes(kind,lv,n,diff){
  const g=FOES.find(x=>x.k===kind)||FOES[1];
  const pool=g.ns.slice();
  for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const t=pool[i];pool[i]=pool[j];pool[j]=t;}
  /* 族里能打的没几个时，来敌也不会成群结队 */
  const avail=Math.max(1,fighterCount());
  const cnt=clamp(n||1,1,Math.min(3,avail));
  const arr=[];
  for(let i=0;i<cnt;i++){
    const f=mkFoe(kind,clamp(lv+(i?rnd(-1,1):0),1,31),diff,cnt);
    f.name=pool[i%pool.length];
    arr.push(f);
  }
  /* 单挑的强敌已经在 mkFoe 里按 boss 系数加过，这里不再二次叠血 */
  return arr;
}
function startBattle(cfg){
  if(BT||!cfg)return;
  const foes=cfg.foes||(cfg.foe?[cfg.foe]:[]);
  if(!foes.length)return;
  BT={phase:'pick',cfg:cfg,foes:foes,fIdx:0,team:[],mIdx:0,pick:[],
    round:1,lines:[cfg.intro||'狭路相逢，唯有一战。'],spd:1,useDrug:1,done:false,sum:'',lead:null};
  /* 诛仙阵：开战先以阵光削敌一层气血 */
  const sha=0.08*formLv('sha');
  if(sha>0){
    foes.forEach(function(f){f.hp=Math.max(1,Math.round(f.hp*(1-sha)));});
    BT.lines.push('诛仙阵发动，敌阵气血先削 '+(Math.round(sha*100))+'%。');
  }
  const cs=S.people.filter(p=>p.alive&&!p.isSpouse&&ageOf(p)>=16);
  cs.sort((a,b)=>{const x=bst(a),y=bst(b);return y.hp*y.atk-x.hp*x.atk;});
  BT.roster=cs.slice(0,16);
  /* 可上阵人数：3 人起，家主境界越高带得越多，最多 5 人 */
  const hr=(head()&&head().realm)||1;
  BT.max=clamp(2+Math.floor(hr/5),3,5);
  BT.pick=cs.slice(0,Math.min(3,BT.max)).map(p=>p.id);
  const d=document.createElement('div');
  d.className='bt';d.id='btLayer';
  d.innerHTML='<div class="btc" id="btC"></div>';
  document.body.appendChild(d);
  paintBattle();
}
function bpush(t){BT.lines.unshift(t);if(BT.lines.length>8)BT.lines.pop();}
function tuRow(c,isCur,isFoe){
  const dead=c.hp<=0;
  return '<div class="tu'+(dead?' dead':'')+(isCur?' act':'')+(isFoe?' f':'')+'">'
    +'<span class="tn">'+c.name+'</span><span class="tr">'+realmName(c.lv)+'</span>'
    +'<span class="tb"><b style="width:'+clamp(Math.max(0,c.hp)/c.maxhp*100,0,100)+'%"></b></span>'
    +'<span class="hv">'+Math.max(0,Math.ceil(c.hp))+'</span></div>';
}
function paintBattle(){
  const L=document.getElementById('btC');if(!L||!BT)return;
  if(BT.phase==='pick'){
    const top=BT.foes.reduce((a,b)=>b.lv>a.lv?b:a,BT.foes[0]);
    let s='<div class="bhd"><span>出战</span><span>派谁去</span></div>'
      +'<div style="font-size:12px;color:#B8AE9C;margin-top:10px">'+BT.cfg.place+'　敌方 '+BT.foes.length+' 人，合计战力 '+Math.round(BT.foes.reduce(function(a,f){return a+f.maxhp*f.atk/100;},0))+'，最高 '+realmName(top.lv)+'</div>'
      +'<div class="tip" style="padding:6px 0 0;color:#8E8472">可派 1 至 '+(BT.max||3)+' 人上阵，按点选顺序接战。家主境界越高带得越多，撞见的人多就该多带人。</div>'
      +'<div class="roster">';
    if(!BT.roster.length)s+='<div class="rk">族中无人可战。</div>';
    BT.roster.forEach(function(p){
      const c=cbtOf(p), on=BT.pick.indexOf(p.id)>=0, ord=BT.pick.indexOf(p.id)+1;
      s+='<div class="rk'+(on?' on':'')+'" data-act="btpick" data-id="'+p.id+'">'
        +'<div class="chk">'+(on?ord:'')+'</div>'
        +'<div style="flex:1;min-width:0"><div style="font-size:13px;font-weight:600;color:#E8DCC4">'+p.name
          +'<span style="font-size:10px;color:#8E8472;font-weight:400"> '+realmName(p.realm)+'</span></div>'
          +'<div style="font-size:10px;color:#9C9280">气血 '+c.maxhp+' · 攻 '+c.atk+' · 武 '+Math.round(effStr(p))+' 智 '+Math.round(effInt(p))+'</div></div>'
        +'<div style="font-size:11px;color:#D8755C">战力 '+Math.round(c.maxhp*c.atk/100)+'</div></div>';
    });
    s+='</div><div class="bact"><button class="main" data-act="btgo" '+(BT.pick.length?'':'disabled')+'>开战（'+BT.pick.length+'/'+(BT.max||3)+'）</button></div>';
    L.innerHTML=s;return;
  }
  const me=curMe(),foe=curFoe();
  L.innerHTML='<div class="bhd"><span>'+BT.cfg.place+'</span><span>第 '+BT.round+' 回合</span></div>'
    +'<div class="team">'+BT.foes.map((c,i)=>tuRow(c,i===BT.fIdx,true)).join('')+'</div>'
    +'<div class="vs"><svg width="34" height="34" viewBox="0 0 48 48" aria-hidden="true">'
      +'<rect x="10" y="10" width="28" height="28" rx="3" transform="rotate(45 24 24)" fill="none" stroke="#B4442E" stroke-width="1.3" opacity=".75"/>'
      +'<text x="24" y="29" text-anchor="middle" font-size="13" fill="#E0D2B4">战</text></svg></div>'
    +'<div class="team">'+BT.team.map((c,i)=>tuRow(c,i===BT.mIdx,false)).join('')+'</div>'
    +'<div class="blog">'+BT.lines.slice(0,5).map(x=>'<div>'+x+'</div>').join('')+'</div>'
    +(BT.done?'<div class="res">'+BT.sum+'</div>':'')
    +'<div class="bact">'+(BT.done
      ?'<button class="main" data-act="btclose">收下战果</button>'
      :'<button data-act="btspeed">'+(BT.spd>1?'常速':'加速 ×3')+'</button>'
        +'<button data-act="btdrug" '+(BT.useDrug<=0||!me||me.hp>=me.maxhp?'disabled':'')+'>服丹续气 · 药材5</button>')
    +'</div>';
}
function bdmg(a,b,mult){
  let d=a.atk*mult*(0.88+Math.random()*0.28);
  d*=1-b.def/(b.def+160);
  const crit=ch(a.crit);
  if(crit)d*=1.75;
  if(b.guard)d*=0.45;
  return {d:Math.max(1,Math.round(d)),crit:crit};
}
function actOf(a,b){
  const an=a.name, bn=b.name, r=Math.random();
  if(r<0.10){a.guard=1;const h=Math.round(a.maxhp*0.05);a.hp=Math.min(a.maxhp,a.hp+h);
    bpush('◇ '+an+' 凝气护体，回复 '+h);return;}
  if(r<0.38){
    if(ch(.76)){const x=bdmg(a,b,1.75);b.hp-=x.d;
      bpush('◆ '+an+' 一记重手'+(x.crit?'·会心':'')+'，'+bn+' 受创 '+x.d);}
    else bpush('◇ '+an+' 重手落空');
    return;
  }
  if(ch(.9)){const x=bdmg(a,b,1);b.hp-=x.d;
    bpush('· '+an+' 出手'+(x.crit?'·会心':'')+'，'+bn+' 受创 '+x.d);}
  else bpush('· '+an+' 招式被避过');
}
function curMe(){return BT.team[BT.mIdx];}
function curFoe(){return BT.foes[BT.fIdx];}
function nextMe(){
  BT.mIdx++;
  if(BT.mIdx>=BT.team.length)return false;
  bpush('◇ '+BT.team[BT.mIdx].name+' 上前接战');
  return true;
}
function nextFoe(){
  BT.fIdx++;
  if(BT.fIdx>=BT.foes.length)return false;
  bpush('◇ 对方 '+BT.foes[BT.fIdx].name+' 补上');
  return true;
}
function bstep(){
  if(!BT||BT.phase!=='fight'||BT.done)return;
  const a=curMe(),b=curFoe();
  if(!a||!b)return bEnd(!!a);
  a.guard=0;b.guard=0;
  const seq=a.spd>=b.spd?[[a,b],[b,a]]:[[b,a],[a,b]];
  for(let i=0;i<seq.length;i++){
    const x=seq[i][0],y=seq[i][1];
    if(x.hp<=0)continue;
    actOf(x,y);
    if(y.hp<=0){
      if(y===b){ if(!nextFoe())return bEnd(true); }
      else { if(!nextMe())return bEnd(false); }
      break;
    }
  }
  BT.round++;
  paintBattle();
  BT.timer=setTimeout(bstep,520/BT.spd);
}
function bEnd(win){
  BT.done=true;clearTimeout(BT.timer);
  bpush(win?'—— 敌方尽数倒下 ——':'—— 我族退阵 ——');
  BT.team.forEach(function(c){
    if(c.hp<=0&&c.ref){c.ref.lifeB=(c.ref.lifeB||0)-0.05;}
  });
  if(win)captureAfter();
  let sum='';
  try{sum=(BT.cfg.onEnd?BT.cfg.onEnd(win):'')||'';}catch(e){sum='';}
  BT.sum=sum;
  paintBattle();
  save();
}
/* 战后缴获：妖兽可收为灵兽，人可押入地牢 */
function captureAfter(){
  try{
    if(BT.cfg&&BT.cfg.noJail)return;
    const foes=BT.foes||[];
    if(!foes.length)return;
    const f=foes[foes.length-1];
    if(f.kind==='beast'){
      if((S.beasts||[]).length<3&&ch(.28)){
        const b=addBeast();
        if(b){bpush('◇ 收服了「'+b.n+'」，灵兽随族同行');log('','战后收服灵兽「'+b.n+'」，可助战养族');}
      }
    }else if(ch(.22)){
      if(addJail(f)){bpush('◇ 生擒了「'+f.name+'」，押入地牢');log('','生擒 '+f.name+'，押入地牢');}
    }
  }catch(e){}
}
function btGo(){
  if(!BT||!BT.pick.length)return;
  BT.team=BT.pick.map(function(id){const p=byId(id);return p?cbtOf(p):null;}).filter(Boolean);
  if(!BT.team.length)return;
  BT.lead=BT.team[0].ref;
  BT.phase='fight';
  /* 符箓：开战自动用掉一张 */
  if(S.talis&&S.talis.po>0&&BT.foes.length){
    S.talis.po--;
    BT.foes.forEach(function(f){f.hp=Math.max(1,Math.round(f.hp*0.7));});
    bpush('◇ 燃起一张爆炎符，敌阵气焰顿挫');
  }
  if(S.talis&&S.talis.jin>0){
    S.talis.jin--;
    BT.team.forEach(function(c){const add=Math.round(c.maxhp*0.2);c.maxhp+=add;c.hp+=add;});
    bpush('◇ 金刚符化作金光，罩住众人');
  }
  paintBattle();
  clearTimeout(BT.timer);
  BT.timer=setTimeout(bstep,600);
}
function arena(){
  const h=head();if(!h||S.arenaY===S.year)return;
  S.arenaY=S.year;
  S.streak=S.streak||0;
  /* 演武台固定三人登台；连胜越多对手越硬，但不算离谱 */
  const st=Math.min(S.streak||0,8);
  const foes=mkFoes('peer',clamp((h.realm||1)+1+Math.min(S.streak||0,3),1,31),3,clamp(0.80+0.025*st,0.80,1.02));
  startBattle({place:'宗门 · 演武台',intro:'同门列阵登台，点到为止。台下已围了一圈人。',foes:foes,onEnd:function(w){
    const p=BT.lead, gain=40+30*((S.sect||0)+1)+20*S.streak;
    if(w){S.streak++;S.arenaWin=(S.arenaWin||0)+1;S.rep+=8;S.contrib+=5;addFate('jian',2);S.stones+=gain;
      BT.team.forEach(function(c){if(c.ref)c.ref.str=clamp((c.ref.str||50)+2,1,99);});
      log('',(p?p.name:'族中弟子')+' 演武台第 '+S.streak+' 场得胜，声望 +8，上场者武力 +2');
      return '胜！连胜 '+S.streak+' 场。声望 +8，贡献 +5，上场者武力 +2，剑缘 +2，得赏 '+gain+' 灵石';}
    S.streak=0;S.rep=Math.max(0,S.rep-2);
    BT.team.forEach(function(c){if(c.ref)c.ref.str=clamp((c.ref.str||50)-1,1,99);});
    log('','演武台落败，连胜中断，声望 -2');
    return '败。连胜中断，声望 -2，上场者武力 -1，伤者需静养';
  }});
}

/* ================= 界面 ================= */
function bar(v,max,cls){
  const pct=clamp(v/max*100,0,100);
  return '<div class="bar '+(cls||'')+'"><i style="width:'+pct+'%"></i></div>';
}
/* 家主页的桎梏提示：综合资质 + 下一境界门槛 */
function gateLine(p){
  const apt=aptOf(p);
  const rg=nextGateRealm(p.realm);
  let s='<div class="tags" style="margin-top:6px"><span class="tag n">资质 '+apt+'</span>';
  if(!rg) s+='<span class="tag g">已至渡劫</span>';
  else{
    const need=gateOf(rg), rn=realmName(rg);
    if(apt>=need) s+='<span class="tag g">'+rn+'桎梏 '+need+' · 已破</span>';
    else s+='<span class="tag">'+rn+'桎梏 '+need+' · 差 '+(need-apt)+'</span>';
  }
  s+='</div><div class="tiny">资质＝天资·血脉·灵根·体质·武智 综合；不足桎梏者破境仅剩一线，需丹药/族器/闭关硬顶</div>';
  return s;
}
/* 福缘施术目标：只取在世族人，且与点击时用的是同一套判定 */
function pickTuomeng(){return S.people.filter(p=>p.alive&&!p.isSpouse&&ageOf(p)<16).sort((a,b)=>b.talent-a.talent)[0];}
function pickCigen(){return S.people.filter(p=>p.alive&&!p.isSpouse&&ageOf(p)<16&&ROOT[p.root].n>2).sort((a,b)=>b.talent-a.talent)[0];}
/* 洗髓：在在世族人里随机挑一个，优先还年轻、寿元尚有余量的；同年界面显示与点击落到同一人 */
function pickXimai(){
  const cs=S.people.filter(p=>p.alive&&!p.isSpouse);
  if(!cs.length)return null;
  const young=cs.filter(p=>ageOf(p)<Math.floor(lifeOf(p)*0.7));
  const pool=young.length?young:cs;
  const i=(S.year*13+7+(S.ximaiN||0)*5)%pool.length;
  return pool[i];
}
function canMarry(p){
  if(!p||!p.alive||p.isSpouse)return false;
  if(!p.spouse)return true;
  const s=byId(p.spouse);
  return !s||!s.alive;   /* 配偶已故可续弦 */
}
function viewHome(){
  const h=head();
  if(!h)return '<div class="card"><p>陈家已断。</p></div>';
  const alive=S.people.filter(p=>p.alive);
  const kids=alive.filter(p=>ageOf(p)<16).length;
  const rn=realmName(h.realm);
  let s='';
  s+='<div class="hd"><h1>陈家 · 第 '+S.gen+' 代</h1><div class="sub">江南 · 临溪县 · 农商之家</div><div class="yr">第 '+S.year+' 年</div></div>';
  s+='<div class="stats">'
    +'<div class="stat"><div class="l">灵石</div><div class="v">'+fmt(S.stones)+'</div></div>'
    +'<div class="stat"><div class="l">福缘</div><div class="v" style="color:var(--accent)">'+fmt(S.luck)+'</div></div>'
    +'<div class="stat"><div class="l">本族</div><div class="v">'+clanLive()+'<span style="font-size:10px;color:#9C9280">/'+popCap()+'</span></div></div>'
    +'<div class="stat"><div class="l">姻亲</div><div class="v" style="color:#8E8578">'+S.people.filter(p=>p.alive&&p.isSpouse).length+'</div></div>'
    +'<div class="stat"><div class="l">声望</div><div class="v">'+S.rep+'</div></div>'
    +'</div>';
  s+='<div class="card"><div class="row"><div class="av">'+h.name.slice(1,3)+'</div>'
    +'<div><div class="name">'+h.name+' · 家主</div>'
    +'<div class="tiny">'+rn+' · '+h.root+' · '+h.phys+'</div>'
    +'<div class="meta">天资 '+h.talent+'　血脉 '+h.blood+'%　武力 '+Math.round(effStr(h))+'　智力 '+Math.round(effInt(h))+'</div></div></div>'
    +bar(ageOf(h),lifeOf(h))
    +'<div class="barlab"><span>寿元 '+ageOf(h)+' / '+lifeOf(h)+'</span><span>修为 '+Math.floor(h.exp/need(h.realm)*100)+'%</span></div>'
    +bar(h.exp,need(h.realm),'g')
    +'<div class="tags"><span class="tag">'+phOf(h).d+'</span>'
    +'<span class="tag g">下一代 '+kids+' 人</span>'
    +'<span class="tag n">'+(S.sect>=0?SECT[S.sect].n:'白身')+'</span>'
    +'<span class="tag n">药材 '+S.herb+' · 矿料 '+S.mine+'</span>'
    +'<span class="tag">气血 '+bst(h).hp+' · 攻 '+bst(h).atk+'</span></div>'
    +gateLine(h)
    +'<div class="tiny" style="margin-top:6px">武力提升突破与斗法·云游存活；智力提升修炼速度与机缘事件</div></div>';

  /* 多子多福 · 族望 */
  const slv=sysLv(), ssc=sysScore(), snx=sysNext();
  const spct=snx?Math.round(ssc/snx*100):100;
  s+='<div class="card accent"><div class="row"><div style="flex:1"><div class="tiny" style="color:var(--accent)">多子多福 · 族望</div>'
    +'<div class="name">第 '+slv+' 级</div>'
    +'<div class="tiny">突破 +'+(Math.min(10,slv))+'%　新生儿血脉 +'+Math.floor(slv/3)+'</div></div>'
    +'<div class="tiny" style="text-align:right">累计添丁 '+(S.totalBirths||0)+'<br>飞升 '+(S.ascendN||0)+' · 人丁峰值 '+(S.peakPop||0)+'</div></div>'
    +'<div class="bar"><i style="width:'+Math.min(100,spct)+'%"></i></div>'
    +'<div class="barlab"><span>族望点数 '+ssc+'</span><span>'+(snx?('下一级 '+snx):'已至满级')+'</span></div>'
    +'<div class="tiny" style="margin-top:6px">添丁、飞升、声望、人丁峰值都涨族望；族望越高，破境越顺、后代血脉越厚。</div></div>';

  const tm=pickTuomeng(), cg=pickCigen(), xm=pickXimai();
  s+='<div class="card"><div class="tiny" style="margin-bottom:8px">福缘可用</div>'
    +'<div class="luckbar">'
    +'<button class="btn small" data-act="tuomeng" '+((S.luck<200||!tm)?'disabled':'')+'>托梦 200</button>'
    +'<button class="btn small" data-act="cigen" '+((S.luck<800||!cg)?'disabled':'')+'>赐灵根 800</button>'
    +'<button class="btn small" data-act="ximai" '+((S.luck<1200||!xm)?'disabled':'')+'>洗髓 1200</button>'
    +'</div>'
    +'<div class="tiny" style="margin-top:8px;line-height:1.7">'
    +'托梦 → '+(tm?tm.name:'无在世幼童')
    +'　赐灵根 → '+(cg?cg.name:'无可用子弟')
    +'　洗髓 → '+(xm?xm.name+'（'+xm.phys+'）':'无在世族人')
    +'</div></div>';

  s+='<div class="card"><div class="tiny" style="margin-bottom:6px">仙缘 · 事件概率 '+Math.round(eventChance()*100)+'%</div>'
    +'<div class="tags" style="margin:0">'+FATES.map(f=>'<span class="tag g">'+f.n+' '+(S.fate[f.k]||0)+'</span>').join('')+'</div>'
    +'<div class="tiny" style="margin-top:8px">仙缘越高，奇遇越密；各缘另有专属加成，见「道」页。</div></div>';

  const hSp=h.spouse?byId(h.spouse):null;
  if(!hSp||!hSp.alive){
    s+='<div class="card accent"><div class="tiny" style="color:var(--accent)">'+(hSp?'家主原配已故，可续弦':'家主尚未成亲')+'</div>'
      +'<p style="margin:6px 0 0;font-size:13px">血脉要传下去，先得有人肯嫁进来。去「族」页给他挑一门亲事。</p></div>';
  }
  s+='<div style="display:flex;gap:10px;margin:16px 16px 0">'
    +'<button class="btn" data-act="tick" style="flex:2;width:auto;margin:0">'+(S.travel?('过一年 · 云游余 '+S.travel.left+' 年'):'过一年')+'</button>'
    +'<button class="btn ghost" data-act="tick5" style="flex:1;width:auto;margin:0">快进 5 年</button>'
    +'</div>';
  s+='<div class="card" style="margin-top:12px"><div class="tiny" style="margin-bottom:2px">近事</div>'
    +(S.log.length?S.log.slice(0,5).map(e=>'<div style="font-size:12px;color:#4A4A4A;margin-top:7px"><b style="color:var(--accent);font-weight:600;margin-right:4px">'+e.t+'</b>'+e.x+'</div>').join('')
      :'<div class="tiny" style="margin-top:6px">尚无记载。</div>')
    +'</div>';
  /* 存档：清缓存就全没了，留一个导出口 */
  s+='<div class="card" style="padding:12px 14px"><div class="row"><div style="flex:1">'
    +'<div class="tiny">存档 · 第 '+S.year+' 年</div>'
    +'<div style="font-size:13px;font-weight:600">进度存在本机浏览器里</div>'
    +'<div class="tiny">换设备或清缓存会丢档，可用存档码留底</div></div>'
    +'<button class="btn small ghost" data-act="saveexp" style="width:66px;flex:none;margin-top:0;font-size:12px">导出</button></div>';
  if(SAVECODE){
    s+='<textarea id="savebox" readonly style="width:100%;height:74px;margin-top:9px;font-size:11px;line-height:1.5;border:1px solid #e2d9cc;border-radius:8px;padding:8px;box-sizing:border-box;color:#6E6252">'+SAVECODE+'</textarea>'
      +'<div style="display:flex;gap:8px;margin-top:8px">'
      +'<button class="btn small" data-act="savecopy" style="flex:1;margin-top:0;font-size:12px">复制存档码</button>'
      +'<button class="btn small ghost" data-act="savedl" style="flex:1;margin-top:0;font-size:12px">下载文件</button>'
      +'<button class="btn small ghost" data-act="savehide" style="flex:0 0 52px;margin-top:0;font-size:12px">收起</button></div>';
  }
  s+='<textarea id="loadbox" placeholder="整段粘贴存档码" style="width:100%;height:56px;margin-top:9px;font-size:11px;line-height:1.5;border:1px solid #e2d9cc;border-radius:8px;padding:8px;box-sizing:border-box"></textarea>'
    +'<button class="btn small ghost" data-act="saveimp" style="margin-top:8px;font-size:12px">读取存档码</button></div>';
  return s;
}
/* 存档码：base64(encodeURIComponent(json))，纯 ASCII，便于复制粘贴 */
let SAVECODE='';
function packSave(){
  try{
    /* 只打包必要字段：日志留 30 条、去掉临时缓存，存档码能短一半 */
    const o=JSON.parse(JSON.stringify(S));
    o.log=(o.log||[]).slice(0,30);
    delete o.candMap;delete o.sel;delete o.evcd;
    return btoa(encodeURIComponent(JSON.stringify(o)));
  }catch(e){return '';}
}
function unpackSave(t){
  const raw=String(t||'').replace(/\s+/g,'');
  if(!raw)return null;
  let j=null;
  try{j=decodeURIComponent(atob(raw));}catch(e){
    try{j=decodeURIComponent(raw);}catch(e2){j=raw;}
  }
  try{const o=JSON.parse(j);if(o&&o.people&&o.people.length)return o;}catch(e){}
  return null;
}
function importSave(t){
  const o=unpackSave(t);
  if(!o)return false;
  S=o;ensureS();
  if(S.tombs===undefined)S.tombs=S.people.filter(p=>!p.alive&&!p.split).length;
  PID=Math.max.apply(null,S.people.map(p=>p.id))+1;
  SAVECODE='';
  save();
  return true;
}
function candCards(t){
  const key=t.id+'_'+S.year;
  if(!S.candMap)S.candMap={};
  if(!S.candMap[key])S.candMap[key]=genCands();
  const cs=S.candMap[key];
  let s='<div style="padding:2px 0 6px"><div class="tiny" style="padding:2px 2px 0">择配 · '+cs.length+' 人</div>';
  cs.forEach((c,i)=>{
    s+='<div style="background:#fff;border-radius:10px;padding:9px 11px;margin-top:6px;display:flex;align-items:center;gap:8px">'
      +'<div style="flex:1;min-width:0">'
      +'<div style="font-size:13px;font-weight:600">'+c.name+'<span class="tiny" style="font-weight:400"> '+c.src.p+' · '+c.cost+' 灵石</span></div>'
      +'<div class="tiny" style="margin-top:2px;line-height:1.55">'+c.phys+' · '+c.root+' · 血脉'+c.blood+'% · 天资'+c.talent+' · 武'+c.str+' 智'+c.int+'</div>'
      +'<div class="tiny" style="color:var(--green)">'+(phOf(c).ih?('子女继承 '+Math.round(phOf(c).ih*100)+'%'):'无特殊血脉')+'</div>'
      +'</div>'
      +'<button class="btn small" data-act="marry" data-t="'+t.id+'" data-i="'+i+'" '+(S.stones<c.cost?'disabled':'')+' style="width:62px;flex:none;margin-top:0;padding:8px 0;font-size:12px">'+(S.stones<c.cost?'不足':'提亲')+'</button>'
      +'</div>';
  });
  s+='</div>';
  return s;
}
function viewPeople(){
  const gens={};
  S.people.filter(p=>!p.isSpouse&&!p.split).forEach(p=>{(gens[p.gen]=gens[p.gen]||[]).push(p);});
  const aliveN=S.people.filter(p=>p.alive).length;
  let s='<div class="hd"><h1>族谱</h1><div class="sub">本族 '+clanLive()+' 人 · 姻亲 '+(aliveN-clanLive())+' 人 · 已故 '+S.people.filter(p=>!p.alive&&!p.split&&!p.ascended).length+' 人'+(S.ascendN?(' · 飞升 '+S.ascendN+' 人'):'')+'</div><div class="yr">第 '+S.year+' 年</div></div>';
  /* 以下族务整段可折叠：族谱页太长，先看人，族务按需展开 */
  const _gov0=s.length;
  if(S.chronicle&&S.chronicle.length){
    const rec=S.chronicle.slice(-6).reverse();
    s+='<div class="card"><div class="row"><div style="flex:1"><div class="tiny">族史 · 历代家主</div>'
      +'<div class="name">已历 '+(S.chronicle.length+(S.chronicle[S.chronicle.length-1].to<S.year?1:0))+' 代家主</div></div>'
      +'<div class="tag n">第 '+S.year+' 年</div></div>';
    rec.forEach(function(c){
      s+='<div class="p" style="margin-top:8px"><div class="dot" style="background:#9A8A70"></div>'
        +'<div class="info"><div class="nm">'+c.n+' <span class="tiny" style="font-weight:400">'+c.how+'</span></div>'
        +'<div class="dt">'+(c.from===c.to?('第 '+c.from+' 年'):('第 '+c.from+'–'+c.to+' 年 · '+(c.to-c.from+1)+' 载'))+' · 最高 '+c.realm+' · 子女 '+c.kids+'</div></div></div>';
    });
    s+='</div>';
  }
  if(S.world&&S.world.length){
    const we=S.world.slice(-6).reverse();
    s+='<div class="card"><div class="row"><div style="flex:1"><div class="tiny">九州纪事</div>'
      +'<div class="name">六方势力的兴衰</div></div><div class="tag n">近 '+we.length+' 条</div></div>';
    we.forEach(function(w){
      s+='<div class="le" style="margin-top:8px"><b>第 '+w.y+' 年</b>'+w.t+'</div>';
    });
    s+='</div>';
  }
  if(S.splitN)s+='<div class="tip" style="padding:0 0 6px">另有 '+S.splitN+' 支分家另立门户，已不入本谱。</div>';
  if(S.splitN){
    s+='<div class="card" style="padding:12px 14px"><div class="row"><div style="flex:1">'
      +'<div class="tiny">支脉分家</div>'
      +'<div style="font-size:13px;font-weight:600">在外 '+S.splitN+' 支 · 上年回奉 '+(S.branchY||0)+' 灵石</div>'
      +'<div class="tiny">分家每年回奉灵石；可花 300 召一位子弟归宗（须有余位）</div>'
      +'<div class="tiny">支房声势 '+branchPower()+' / 本家 '+clanPower()+'（声势压过本家，支房会回宗争位）</div></div>'
      +'<button class="btn small'+(clanLive()>=popCap()+5?' ghost':'')+'" data-act="recall" '
      +(S.stones<300||clanLive()>=popCap()+5?'disabled':'')+' style="width:74px;flex:none;margin-top:0;font-size:12px">召回 300</button></div></div>';
  }
  /* 门下行走 */
  const trips=S.trips||[], pool=tripPool();
  if(!S.tripFac)S.tripFac='qingyun';
  s+='<div class="card" style="padding:12px 14px"><div class="row"><div style="flex:1">'
    +'<div class="tiny">门下行走 · '+trips.length+'/'+tripCap()+' 人在外</div>'
    +'<div style="font-size:13px;font-weight:600">'+(trips.length?('约期而返：'+trips.map(function(t){const p=byId(t.pid);return (p?p.name:'?')+' '+t.left+'年';}).join('、')):'遣子弟出门见世面')+'</div>'
    +'<div class="tiny">当差带回俸禄与贡献，求学长修为、偶得残页；五年里约有一成遇险被扣，极少数改投他门</div></div></div>';
  s+='<div class="tags" style="margin-top:9px">';
  FACTIONS.forEach(function(f){
    const on=S.tripFac===f.k;
    s+='<span class="tag'+(on?' g':(favOf(f.k)<20?' n':''))+'" data-act="tripsel" data-k="'+f.k+'" style="cursor:pointer">'+f.n+'</span>';
  });
  s+='</div><div style="display:flex;gap:8px;margin-top:10px">'
    +'<button class="btn small" data-act="tripgo" data-kind="work" '+(trips.length>=tripCap()||!pool.length||favOf(S.tripFac)<20?'disabled':'')+' style="flex:1;margin-top:0">派去当差</button>'
    +'<button class="btn small ghost" data-act="tripgo" data-kind="study" '+(trips.length>=tripCap()||!pool.length||favOf(S.tripFac)<20?'disabled':'')+' style="flex:1;margin-top:0">遣去求学</button>'
    +'</div>'
    +'<div class="tiny" style="margin-top:8px">'+(pool.length?('可遣者 '+pool.length+' 人，择资质最厚者'):'族中无 16–45 岁可遣之人')+(favOf(S.tripFac)<20?' · 该门好感不足 20，不敢收':'')+'</div></div>';
  /* 世子 */
  const he=heirOf(), hec=heirCands();
  s+='<div class="card" style="padding:12px 14px"><div class="row"><div style="flex:1">'
    +'<div class="tiny">世子 · 立储</div>'
    +'<div style="font-size:13px;font-weight:600">'+(he?he.name:'未立世子')+'</div>'
    +'<div class="tiny">'+(he?(realmName(he.realm)+' · 天资 '+he.talent+' · 修炼 +25%，每年受教长天资与武力；家主身故或退位，世子先继'):'择资质最厚者立为世子；世子若夭折，族中必生议论')+'</div></div>'
    +(he?('<button class="btn small ghost" data-act="heirdrop" style="width:66px;flex:none;margin-top:0;font-size:12px">废世子</button>')
        :('<button class="btn small" data-act="heirpick" '+(hec.length?'':'disabled')+' style="width:74px;flex:none;margin-top:0;font-size:12px">立世子</button>'))
    +'</div>'
    +(he?'':'<div class="tiny" style="margin-top:8px">'+(hec.length?('首选 '+hec[0].name+'（天资 '+hec[0].talent+' · 资质 '+aptOf(hec[0])+'）'):'族中无 14 岁以上可立之人')+'</div>')
    +'</div>';
  /* 家训 */
  const polName={'wu':'尚武传家','wen':'诗书传家','shang':'经商传家','xue':'绵延血脉'};
  s+='<div class="card" style="padding:12px 14px"><div class="row"><div style="flex:1">'
    +'<div class="tiny">家训 · 祠堂议定</div>'
    +'<div style="font-size:13px;font-weight:600">'+(S.policy?polName[S.policy]:'未立家训')+'</div>'
    +'<div class="tiny">'+(S.policy?'四训只择其一，改换须满十年':'择一立训，四者各有所长')+'</div></div>'
    +(S.polY?('<div class="tag n">'+Math.max(0,10-(S.year-S.polY))+' 年后可改</div>'):'')+'</div>';
  s+='<div class="tags" style="margin-top:9px">';
  POLICIES.forEach(function(p){
    const on=S.policy===p.k;
    s+='<span class="tag'+(on?' g':' n')+'" data-act="policy" data-k="'+p.k+'" style="cursor:pointer;max-width:100%">'
      +p.n+' · '+p.cost+'</span>';
  });
  s+='</div><div class="tiny" style="margin-top:8px;line-height:1.7">'
    +POLICIES.map(function(p){return p.n+'：'+p.d;}).join('　')
    +'</div></div>';
  /* 客卿 */
  const gs=S.guests||[];
  s+='<div class="card" style="padding:12px 14px"><div class="row"><div style="flex:1">'
    +'<div class="tiny">客卿 · '+gs.length+'/'+guestCap()+'</div>'
    +'<div style="font-size:13px;font-weight:600">'+(gs.length?('年俸共 '+gs.reduce(function(a,g){return a+guestWage(g);},0)+' 灵石'):'尚无客卿')+'</div>'
    +'<div class="tiny">外姓修士坐镇：添战力、添产业进项（每人境界×6 灵石/年），声望低时会辞馆</div></div>'
    +'<button class="btn small" data-act="guesthire" '+(gs.length>=guestCap()||S.stones<guestCost()?'disabled':'')+' style="width:74px;flex:none;margin-top:0;font-size:12px">'
    +(gs.length>=guestCap()?'客舍已满':'礼聘 '+guestCost())+'</button></div>';
  gs.forEach(function(g,i){
    s+='<div class="row" style="margin-top:9px"><div style="flex:1;min-width:0">'
      +'<div style="font-size:13px;font-weight:600">'+g.n+' <span class="tiny" style="font-weight:400">'+realmName(g.lv)+' · '+g.trait+'</span></div>'
      +'<div class="tiny">年俸 '+guestWage(g)+' · 产业 +'+(g.lv*6)+' 灵石/年 · 战力 '+Math.round(g.lv*2.2)+'</div></div>'
      +'<button class="btn small ghost" data-act="guestfire" data-i="'+i+'" style="width:54px;flex:none;margin-top:0;font-size:12px">辞退</button></div>';
  });
  s+='</div>';
  /* 自动议亲（紧凑三行） */
  const am=S.autoMarry||{on:0,budget:0,prefer:'apt'};
  const budName={'300':'300','800':'800','2000':'2000','0':'不限'};
  const pfName={apt:'资质',phys:'体质',blood:'血脉',cost:'省钱'};
  s+='<div class="card" style="padding:12px 14px"><div class="row" style="align-items:center">'
    +'<div style="flex:1"><div style="font-size:13px;font-weight:600">自动议亲'
    +(am.on?('<span class="tiny" style="color:var(--green);font-weight:400"> · 本年 '+(S.wedY||0)+' 对'+(S.wedSt?(' · 花 '+S.wedSt):'')+'</span>'):'<span class="tiny" style="font-weight:400"> · 已关</span>')+'</div>'
    +'<div class="tiny">钱够就娶，先顾家主与无后者</div></div>'
    +'<button class="btn small'+(am.on?'':' ghost')+'" data-act="awon" style="width:52px;flex:none;margin-top:0;padding:7px 0;font-size:12px">'+(am.on?'关':'开')+'</button></div>'
    +'<div class="tags" style="margin:8px 0 0"><span class="tiny" style="line-height:22px">聘礼</span>'
    +['300','800','2000','0'].map(v=>'<span class="tag'+(String(am.budget)===v?' g':' n')+'" data-act="awbud" data-v="'+v+'" style="cursor:pointer">'+budName[v]+'</span>').join('')
    +'</div>'
    +'<div class="tags" style="margin:6px 0 0"><span class="tiny" style="line-height:22px">择偶</span>'
    +['apt','phys','blood'].map(v=>'<span class="tag'+(am.prefer===v?' g':' n')+'" data-act="awpref" data-v="'+v+'" style="cursor:pointer">'+pfName[v]+'</span>').join('')
    +'<span class="tiny" style="line-height:22px;margin-left:4px">留 100 灵石应急</span></div></div>';
  /* 族务收拢成一行摘要，展开才铺细节 */
  const _gov=s.slice(_gov0);
  s=s.slice(0,_gov0);
  const govOpen=!!(S.fold&&S.fold.gov);
  s+='<div class="card" style="padding:12px 14px"><div class="row" style="align-items:center">'
    +'<div style="flex:1;min-width:0"><div class="tiny">族务</div>'
    +'<div style="font-size:13px;font-weight:600">世子 '+(he?he.name:'未立')+' · 家训 '+(S.policy?polName[S.policy]:'未立')
    +' · 客卿 '+(S.guests||[]).length+' · 行走 '+(S.trips||[]).length+'</div>'
    +'<div class="tiny">族史、九州纪事、支脉、行走、世子、家训、客卿、自动议亲都在此处</div></div>'
    +'<button class="btn small ghost" data-act="govfold" style="width:60px;flex:none;margin-top:0;font-size:12px">'+(govOpen?'收起':'展开')+'</button></div></div>';
  if(govOpen)s+=_gov;

  /* 排序与筛人：人多了按天资/境界找人不至于翻到底 */
  const pSort=S.pSort||'gen';
  const sortName={gen:'辈分',tal:'天资',realm:'境界',age:'年长'};
  s+='<div style="display:flex;gap:6px;flex-wrap:wrap;padding:2px 2px 0">'
    +['gen','tal','realm','age'].map(k=>'<span class="tag '+(pSort===k?'g':'n')+'" data-act="psort" data-k="'+k+'" style="cursor:pointer">'+sortName[k]+'</span>').join('')
    +'<span class="tag '+(S.pOnly?'g':'n')+'" data-act="ponly" style="cursor:pointer">只看在世</span></div>';
  const pCmp=pSort==='tal'?(a,b)=>b.talent-a.talent
    :pSort==='realm'?(a,b)=>(b.realm-a.realm)||(b.exp-a.exp)
    :pSort==='age'?(a,b)=>a.birth-b.birth
    :(a,b)=>a.birth-b.birth;
  Object.keys(gens).sort((a,b)=>a-b).forEach(g=>{
    const list=gens[g].filter(p=>!S.pOnly||p.alive);
    if(!list.length)return;
    s+='<div class="gen">第 '+g+' 代</div><div class="plist">';
    list.sort(pCmp).forEach(p=>{
      const dark=p.blood>=70?'#B4442E':p.blood>=40?'#C08A72':p.blood>=20?'#D8C4AC':'#E6DAC6';
      const size=14+Math.round(p.talent/100*14);
      const sp=p.spouse?byId(p.spouse):null;
      s+='<div class="p '+(p.alive?'':'dead')+'">'
        +'<div class="dot" style="width:'+size+'px;height:'+size+'px;background:'+dark+'"></div>'
        +'<div class="info" style="min-width:0"><div class="nm">'+p.name+(p.isHead?' · 家主':'')+'</div>'
        +'<div class="dt">'+realmName(p.realm)+' · '+p.root+' · '+p.phys+(giftOf(p)?(' · <span style="color:#B4472E">'+giftOf(p).n+'</span>'):'')+'</div>'
        +'<div class="dt">天资'+p.talent+' · 血脉'+p.blood+'% · 武'+Math.round(effStr(p))+' · 智'+Math.round(effInt(p))+' · 资'+aptOf(p)
          +((p.alive&&gateOf(p.realm+1)&&aptOf(p)<gateOf(p.realm+1))?'<span style="color:#B4442E"> 桎</span>':'')
          +((p.alive&&gearOf(p.id))?('<span style="color:#7A6A4A"> · 持'+gearOf(p.id).n+(gearOf(p.id).up?(' +'+gearOf(p.id).up):'')+'</span>'):'')+'</div>'
        +(sp?'<div class="dt" style="color:var(--green)">配 '+sp.name+'（'+sp.phys+'·'+sp.root+(sp.alive?'':(sp.split?'·已迁出':'·已故'))+'）</div>':'')
        +'</div>'
        +'<div class="tiny" style="text-align:right;flex:none">'+(p.alive?ageOf(p)+'岁':(p.ascended?('飞升于'+p.death):(p.out?(p.out+'·'+p.death):(p.split?'分家于'+p.death:'殁于'+p.death))))+'</div></div>';
      if(canMarry(p)&&ageOf(p)>=18){
        s+= (S.sel===p.id)
          ? candCards(p)
          : '<div style="text-align:right"><button class="btn small ghost" data-act="sel" data-id="'+p.id+'" style="display:inline-block;width:auto;padding:6px 18px;margin-top:4px">议亲</button></div>';
      }
    });
    s+='</div>';
  });
  s+='<div class="tip">配偶的体质会写进族谱；体质可被子女继承，这是全游戏最要紧的一步棋。</div>';
  return s;
}
function viewInd(){
  const E=earnBreak();
  let s='<div class="hd"><h1>产业</h1><div class="sub">灵石 '+fmt(S.stones)+' · 药材 '+S.herb+' · 矿料 '+S.mine+'</div><div class="yr">第 '+S.year+' 年</div></div>';
  s+='<div class="card"><div class="tiny" style="margin-bottom:6px">年入账目</div>'
    +'<div class="row" style="font-size:13px"><span style="flex:1">固定底薪</span><span>+'+E.base+'</span></div>'
    +'<div class="row" style="font-size:13px;margin-top:4px"><span style="flex:1">米铺 '+indLv('shop')+' 级</span><span>+'+E.shop+'</span></div>'
    +'<div class="row" style="font-size:13px;margin-top:4px"><span style="flex:1">茶寮 '+indLv('cha')+' 级 · 坊市 '+indLv('shi')+' 级</span><span>+'+(E.cha+E.shi)+'</span></div>'
    +'<div class="row" style="font-size:13px;margin-top:4px"><span style="flex:1">织坊 '+indLv('zhi')+' 级 · 药铺 '+indLv('pu')+' 级</span><span>+'+(E.zhi+E.pu)+'</span></div>'
    +'<div class="row" style="font-size:13px;margin-top:4px"><span style="flex:1">镖局 '+indLv('biao')+' 级（武风 '+E.avgStr+'）</span><span>+'+E.biao+'</span></div>'
    +'<div class="row" style="font-size:13px;margin-top:4px"><span style="flex:1">声望折银</span><span>+'+E.rep+'</span></div>'
    +'<div class="row" style="font-size:13px;margin-top:4px"><span style="flex:1">族人务工 '+E.workers+' 人</span><span>+'+E.labor+'</span></div>'
    +'<div class="row" style="font-size:13px;margin-top:4px"><span style="flex:1">养人开销</span><span>-'+E.cost+'</span></div>'
    +'<div class="row" style="font-size:13px;margin-top:4px"><span style="flex:1">产业维护</span><span>-'+E.upkeep+'</span></div>'
    +'<div class="row" style="margin-top:8px;padding-top:8px;border-top:1px dashed #e2d9cc"><span style="flex:1;font-weight:600">每年净入</span><b>'+fmt(E.total)+' 灵石</b></div>'
    +((S.jail&&S.jail.length)?'<div class="row" style="font-size:13px;margin-top:6px"><span style="flex:1">地牢苦役 '+S.jail.length+' 人</span><span>+'+jailIncome()+'</span></div>':'')
    +((S.beasts||[]).length?'<div class="row" style="font-size:13px;margin-top:6px"><span style="flex:1">灵兽牧场 '+S.beasts.length+' 只</span><span>+'+beastIncome()+' 灵石 · 药材 +'+beastHerb()+'</span></div>':'')
    +((S.guests||[]).length?'<div class="row" style="font-size:13px;margin-top:6px"><span style="flex:1">客卿 '+S.guests.length+' 位（年俸另计）</span><span>+'+E.guestGain+'</span></div>':'')
    +((S.policy==='shang')?'<div class="row" style="font-size:13px;margin-top:6px"><span style="flex:1">家训 · 经商传家</span><span>+15%</span></div>':'')
    +((S.puppets||[]).length?'<div class="row" style="font-size:13px;margin-top:6px"><span style="flex:1">傀儡做工 '+S.puppets.length+' 具</span><span>+'+puppetIncome()+'</span></div>':'')
    +'<div class="row" style="font-size:13px;margin-top:6px"><span style="flex:1">丹市余丹</span><span>'+(S.pillSoldY?('+'+S.pillSoldSt+'（'+S.pillSoldY+' 枚）'):'本年无')+'</span></div>'
    +'<div class="row" style="font-size:13px;margin-top:6px"><span style="flex:1">药材 '+indLv('yao')+' 级药圃</span><span>+'+Math.floor(4+S.shop*0.6+3*indLv('yao'))+' 份/年</span></div>'
    +'<div class="row" style="font-size:13px;margin-top:4px"><span style="flex:1">矿料 '+indLv('kuang')+' 级矿场</span><span>+'+Math.floor(1+0.8*indLv('kuang')+0.1*S.shop)+' 份/年</span></div>'
    +'<div class="tiny" style="margin-top:6px">务工收入 = 每人 3 + 武力/40 + 智力/40，人多族旺钱就多；成年族人每年另耗 0.35 份药材。产业每级每年另有 5 灵石维护。</div></div>';
  /* 钱庄与官府 */
  const loans=S.loans||[], invs=S.invests||[];
  s+='<div class="card"><div class="row"><div style="flex:1"><div class="tiny">临溪钱庄</div>'
    +'<div style="font-size:13px;font-weight:600">'+(loans.length?('欠银 '+loans.reduce(function(a,L){return a+Math.round(L.amt*1.75);},0)+' 灵石（本息）'):'无债一身轻')+'</div>'
    +'<div class="tiny">借银五年为期，本息 1.75 倍；还不上产业被收、声望 -8。也可放贷给商户，三年回本息 1.35 倍，一成坏账</div></div>'
    +'<div class="tag '+(loans.length?'n':'g')+'">'+(loans.length?('在借 '+loans.length+' 笔'):'清白')+'</div></div>';
  if(loans.length){
    loans.forEach(function(L,i){
      const due=Math.round(L.amt*1.75);
      s+='<div class="row" style="margin-top:8px"><div style="flex:1;min-width:0">'
        +'<div style="font-size:13px;font-weight:600">借 '+L.amt+' · 尚余 '+L.left+' 年</div>'
        +'<div class="tiny">到期应还 '+due+' 灵石</div></div>'
        +'<button class="btn small ghost" data-act="repay" data-i="'+i+'" '+(S.stones<due?'disabled':'')+' style="width:74px;flex:none;margin-top:0;font-size:12px">还本息</button></div>';
    });
  }
  s+='<div style="display:flex;gap:8px;margin-top:10px">'
    +'<button class="btn small ghost" data-act="loan" data-n="a" '+(loans.length>=2?'disabled':'')+' style="flex:1;margin-top:0;font-size:12px">借 800</button>'
    +'<button class="btn small ghost" data-act="loan" data-n="b" '+(loans.length>=2?'disabled':'')+' style="flex:1;margin-top:0;font-size:12px">借 2000</button>'
    +'<button class="btn small ghost" data-act="loan" data-n="c" '+(loans.length>=2?'disabled':'')+' style="flex:1;margin-top:0;font-size:12px">借 4000</button>'
    +'</div>'
    +'<div style="display:flex;gap:8px;margin-top:8px">'
    +'<button class="btn small ghost" data-act="inv" data-n="a" '+(S.stones<500?'disabled':'')+' style="flex:1;margin-top:0;font-size:12px">放贷 500</button>'
    +'<button class="btn small ghost" data-act="inv" data-n="b" '+(S.stones<1500?'disabled':'')+' style="flex:1;margin-top:0;font-size:12px">放贷 1500</button>'
    +'</div>'
    +((invs.length)?('<div class="tiny" style="margin-top:8px">在外放贷 '+invs.length+' 笔，'+invs.map(function(v){return v.amt+'（余 '+v.left+' 年）';}).join('、')+'</div>'):'')
    +'</div>';

  const due=taxDue();
  s+='<div class="card"><div class="row"><div style="flex:1"><div class="tiny">县中官府</div>'
    +'<div style="font-size:13px;font-weight:600">'+(S.office?'县中散官 · 免徭役':'白身 · 每年纳税 '+due)+'</div>'
    +'<div class="tiny">衙门观感 '+yamenName(S.yamen||50)+'（'+(S.yamen||50)+'/100）'+(S.office?'':'；三年一次抽丁服役，欠税与观感过低会被查账罚银')+'</div></div>'
    +'<div class="tag '+(S.office?'g':'n')+'">'+(S.office?'有官身':'编户')+'</div></div>';
  if(!S.office){
    s+='<div style="display:flex;gap:8px;margin-top:10px">'
      +'<button class="btn small'+(S.stones<due?' ghost':'')+'" data-act="tax" '+(S.stones<due?'disabled':'')+' style="flex:1;margin-top:0">完税 '+due+'</button>'
      +'<button class="btn small ghost" data-act="office" '+(S.stones<2000?'disabled':'')+' style="flex:1;margin-top:0">捐官 2000</button>'
      +'</div>'
      +'<div class="tiny" style="margin-top:8px">完税可抬衙门观感；捐得散官后终身免徭役，声望 +10，事件里也更吃得开。</div>';
  }else{
    s+='<div class="tiny" style="margin-top:8px">既有官身，赋税徭役皆免，县中遇事也好说话。</div>';
  }
  s+='</div>';

  /* 灵田 */
  const pl=S.plot;
  s+='<div class="card"><div class="row"><div style="flex:1"><div class="tiny">灵田 · 一季只种一样</div>'
    +'<div style="font-size:13px;font-weight:600">'+(pl?((CROPS.find(function(x){return x.k===pl.k;})||CROPS[0]).n+' · 尚余 '+pl.left+' 年'):'地闲着')+'</div>'
    +'<div class="tiny">药圃 2 级才能开灵田；灵稻最稳，百草快但易歉收，朱果最厚但可能绝收</div></div>'
    +'<div class="tag '+(pl?'g':'n')+'">'+(pl?'在种':'空闲')+'</div></div>';
  s+='<div class="tags" style="margin-top:9px">';
  CROPS.forEach(function(c){
    s+='<span class="tag n'+(pl?'':'')+'" data-act="plant" data-k="'+c.k+'" style="cursor:pointer;'+(pl?'opacity:.45;pointer-events:none':'')+'">'+c.n+' '+c.y+'年</span>';
  });
  s+='</div><div class="tiny" style="margin-top:8px;line-height:1.7">'
    +CROPS.map(function(c){return c.n+'：'+c.d;}).join('　')+'</div></div>';
  s+='<div class="card"><div class="tiny" style="margin-bottom:4px">田产商铺 · 按钮上的数字就是升级价</div>';
  IND.forEach(x=>{
    const lv=indLv(x.k), max=lv>=x.max, cost=indCost(x.k);
    const lock=x.need!==undefined&&S.temple<x.need;
    s+='<div class="row" style="margin-top:9px"><div style="flex:1;min-width:0">'
      +'<div style="font-size:13px;font-weight:600">'+x.n+' <span class="tiny" style="font-weight:400">'+lv+'/'+x.max+' 级</span></div>'
      +'<div class="tiny">'+x.d+(lock?' · 需祠堂 '+x.need+' 级':'')+'</div></div>'
      +'<button class="btn small" data-act="ind" data-k="'+x.k+'" '+(max||lock||S.stones<cost?'disabled':'')+' style="width:74px;flex:none;margin-top:0">'+(max?'已满':cost)+'</button></div>';
  });
  s+='</div>';
  s+='<div class="card"><div class="row"><div style="flex:1"><div class="tiny">祠堂</div><div class="name">'+S.temple+' 级</div>'
    +'<div class="tiny">子女血脉 +'+(S.temple*2)+' · 牌位 '+(S.tombs||0)+' 座 · 全族修炼 +'+Math.round(Math.min(0.5,0.01*(S.tombs||0))*100)+'%</div></div>'
    +'<button class="btn small" data-act="temple" '+(S.temple>=12||S.stones<800*(S.temple+1)?'disabled':'')+' style="width:74px;flex:none;margin-top:0">'+(S.temple>=12?'已满':(800*(S.temple+1)))+'</button></div>'
    +'<div class="tiny" style="margin-top:8px;line-height:1.7">族人故去后牌位归祠，每座牌位为全族修炼 +1%（至多 +50%）。祠堂每升一级，子女血脉 +2。</div></div>';
  s+='<div class="card"><div class="tiny" style="margin-bottom:4px">祠堂陈设 · 各一件，永久生效</div>';
  DECOS.forEach(d=>{
    const got=hasDeco(d.k);
    s+='<div class="row" style="margin-top:9px"><div style="flex:1;min-width:0"><div style="font-size:13px;font-weight:600">'+d.n+'</div><div class="tiny">'+d.d+'</div></div>'
      +'<button class="btn small" data-act="deco" data-k="'+d.k+'" '+(got||S.stones<d.cost?'disabled':'')+' style="width:74px;flex:none;margin-top:0">'+(got?'已置':d.cost)+'</button></div>';
  });
  s+='</div>';
  /* 傀儡 */
  const pp=S.puppets||[];
  s+='<div class="card"><div class="row"><div style="flex:1"><div class="tiny">机关傀儡 · '+pp.length+'/'+puppetCap()+' 具</div>'
    +'<div class="name">年入 '+(pp.length?puppetIncome():0)+' 灵石</div>'
    +'<div class="tiny">不吃粮不领钱，只耗矿料；一具起价 矿料 10 + 灵石 400</div></div>'
    +'<button class="btn small" data-act="pupmake" '+(pp.length>=puppetCap()||S.mine<10||S.stones<400?'disabled':'')+' style="width:74px;flex:none;margin-top:0">造一具</button></div>';
  pp.forEach((x,i)=>{
    s+='<div class="row" style="margin-top:9px"><div style="flex:1;min-width:0">'
      +'<div style="font-size:13px;font-weight:600">傀儡 '+(i+1)+' 号 <span class="tiny" style="font-weight:400">'+x.lv+'/6 级</span></div>'
      +'<div class="tiny">做工年入 '+(120+x.lv*45)+' 灵石</div></div>'
      +'<button class="btn small ghost" data-act="pupup" data-i="'+i+'" '+(x.lv>=6||S.mine<8?'disabled':'')+' style="width:66px;flex:none;margin-top:0">'+(x.lv>=6?'满级':'矿8')+'</button></div>';
  });
  s+='<div class="tiny" style="margin-top:8px">傀儡常年驻守产业、代族人劳作，不占人口、不耗米粮，是最稳的一笔进项。</div></div>';
  return s;
}
function viewDao(){
  const h=head();
  let s='<div class="hd"><h1>修行</h1><div class="sub">药材 '+S.herb+' · 矿料 '+S.mine+' · 声望 '+S.rep+' · 贡献 '+S.contrib+'</div><div class="yr">第 '+S.year+' 年</div></div>';
  if(!h)return s;

  /* 资质与桎梏 */
  const apt=aptOf(h), rg=nextGateRealm(h.realm), nrn=rg?realmName(rg):'';
  let gtxt='', gcls='';
  if(!rg){ gtxt='已至渡劫，天下桎梏再拦不住他'; gcls='g'; }
  else if(apt>=gateOf(rg)){ gtxt=nrn+'桎梏 '+gateOf(rg)+' · 已破（资质 '+apt+'）'; gcls='g'; }
  else { gtxt=nrn+'桎梏 '+gateOf(rg)+' · 现资质 '+apt+'，差 '+(gateOf(rg)-apt); gcls='n'; }
  s+='<div class="card"><div class="tiny" style="margin-bottom:4px">资质与桎梏</div>'
    +'<div class="row"><div style="flex:1"><div class="name">资质 '+apt+'</div>'
    +'<div class="tiny">天资 '+h.talent+' × 32%　血脉 '+h.blood+'% × 16%</div>'
    +'<div class="tiny">灵根「'+h.root+'」　体质「'+phOf(h).d+'」</div>'
    +'<div class="tiny">武 '+Math.round(effStr(h))+' · 智 '+Math.round(effInt(h))+'（均值 ×12%）</div></div></div>'
    +'<div class="tags" style="margin-top:8px"><span class="tag '+gcls+'">'+gtxt+'</span></div>'
    +'<div class="tiny" style="margin-top:6px">大境界设有关卡：资质不足者冲境概率只剩三成到一成，须靠固元丹、护身甲、闭关硬顶；洗髓提天资、凝灵降灵根、修祠堂提血脉，都是抬资质的路子。</div></div>';

  const cur=S.sect>=0?SECT[S.sect]:null, nx=SECT[S.sect+1];
  s+='<div class="card accent"><div class="tiny">宗门之位</div><div class="name">'+(cur?cur.n:'未入宗门')+'</div>'
    +'<div class="tiny" style="margin-top:4px">'+(cur?('年俸 '+cur.wage+' 灵石 · 全族修炼 +'+(5*(S.sect+1))+'%'):'入宗可得年俸，全族修炼加成随位阶提升')+'</div>';
  if(nx){
    const ok=h.realm>=nx.realm&&S.rep>=nx.rep&&S.stones>=nx.due;
    s+='<div class="tip" style="padding:8px 0 0">'+(S.sect<0?'入门条件：':'下一阶 '+nx.n+'：')+(S.sect<0?('拜入宗门需 '+realmName(nx.realm)+'、声望 '+nx.rep+'、献纳 '+nx.due):('　'+realmName(nx.realm)+' · 声望 '+nx.rep+' · 献纳 '+nx.due+' 灵石'))+'</div>'
      +'<button class="btn small" data-act="promote" '+(ok?'':'disabled')+' style="margin-top:10px">'+(ok?(S.sect<0?'拜入宗门':'献纳晋升'):'条件未足')+'</button>';
  } else s+='<div class="tip" style="padding:8px 0 0">已至宗门之巅，一族的荣耀尽在于此。</div>';
  /* 宗门职阶：靠境界、声望、贡献往上爬 */
  if(S.sect>=0){
    const rk=RANKS[rankLv()], rn=rankNext();
    s+='<div style="margin-top:12px;border-top:1px solid #E5DDCB;padding-top:10px">'
      +'<div class="tiny">宗门职阶</div>'
      +'<div class="name">'+rk.n+'</div>'
      +'<div class="tiny" style="margin-top:4px">年俸 '+rk.wage+' 灵石 · 全族修炼 +'+(1.2*rankLv()).toFixed(1)+'% · 差事成算 +'+(2*rankLv())+'% · 年得贡献 '+2*rankLv()+'</div>';
    if(rn){
      const rok=h.realm>=rn.realm&&S.rep>=rn.rep&&S.contrib>=rn.contrib;
      s+='<div class="tip" style="padding:8px 0 0">下一阶 '+rn.n+'　'+realmName(rn.realm)+' · 声望 '+rn.rep+' · 贡献 '+rn.contrib+'</div>'
        +'<button class="btn small" data-act="rank" '+(rok?'':'disabled')+' style="margin-top:10px">'+(rok?'论功升位':'条件未足')+'</button>';
    }else s+='<div class="tip" style="padding:8px 0 0">已居长老之位，宗门上下俱要称一声真人。</div>';
    s+='</div>';
  }
  s+='</div>';

  /* 宗门差事 */
  const qdone=S.questY===S.year;
  s+='<div class="card"><div class="row"><div style="flex:1"><div class="tiny">宗门差事 · 每年一件</div>'
    +'<div class="name">'+(S.sect<0?'未入宗门':'贡献 '+S.contrib)+'</div>'
    +'<div class="tiny">'+(qdone?'今年已领过差事，明年再来':'按家主境界挑差事，办得漂亮贡献更多')+'</div></div>'
    +'<div class="tag'+(qdone?' n':' g')+'">'+(qdone?'已领':'待领')+'</div></div>';
  QUESTS.forEach(function(q){
    const lvOk=h.realm>=q.lv-1;
    s+='<div class="p" style="margin-top:8px"><div class="dot" style="background:'+(lvOk?'#7A6A4A':'#B8AC96')+'"></div>'
      +'<div class="info"><div class="nm">'+q.n+'<span class="tiny" style="font-weight:400"> · 需 '+realmName(Math.max(1,q.lv))+'</span></div>'
      +'<div class="dt">'+q.d+' · 成算 '+Math.round(questRate(q)*100)+'% · 贡献 '+q.contrib[0]+'-'+q.contrib[1]+'</div></div>'
      +'<button class="btn small'+(lvOk?'':' ghost')+'" data-act="quest" data-k="'+q.k+'" '
      +(S.sect<0||qdone||!lvOk||S.secl?'disabled':'')+' style="width:62px;flex:none;margin-top:0;font-size:12px">'
      +(qdone?'已领':'领')+'</button></div>';
  });
  s+='</div>';

  /* 宗门大比 */
  const dbOk=dabiOpen();
  s+='<div class="card"><div class="row"><div style="flex:1"><div class="tiny">宗门大比 · 五年一届</div>'
    +'<div class="name">'+(dbOk?'今日开擂':('下届 第 '+(Math.floor(S.year/5)+1)*5+' 年'))+'</div>'
    +'<div class="tiny">与七名同门较量，前三另有破境感悟 +2%；本届已比过则等下一届</div></div>'
    +'<button class="btn small" data-act="dabi" '+(dbOk&&!S.secl?'':'disabled')+' style="width:74px;flex:none;margin-top:0">'
    +(S.dabiY===S.year?'已比过':(dbOk?'登擂':'未开擂'))+'</button></div></div>';

  const canArena=S.arenaY!==S.year;
  s+='<div class="card"><div class="row"><div style="flex:1;min-width:0">'
    +'<div class="tiny">宗门演武台</div>'
    +'<div style="font-size:13px;font-weight:600">战绩 '+(S.arenaWin||0)+' 胜 · 连胜 '+(S.streak||0)+'</div>'
    +'<div class="tiny">胜得声望 +8、武力 +2、剑缘 +2，连胜越久对手越强，每年一场</div></div>'
    +'<button class="btn small" data-act="arena" '+(canArena&&!S.secl?'':'disabled')+' style="width:74px;flex:none;margin-top:0">'+(S.secl?'闭关中':(canArena?'登台':'今年已战'))+'</button></div></div>';

  /* 闭关 */
  if(S.secl){
    s+='<div class="card accent"><div class="row"><div style="flex:1;min-width:0">'
      +'<div class="tiny" style="color:var(--accent)">闭关静修</div>'
      +'<div style="font-size:13px;font-weight:600">入定中 · 尚余 '+S.secl+' 年</div>'
      +'<div class="tiny">家主修行 ×2.4、突破率 +6%；闭关期间不能云游、不能登台</div></div>'
      +'<button class="btn small ghost" data-act="seclout" style="width:74px;flex:none;margin-top:0">出关</button></div></div>';
  }else{
    s+='<div class="card"><div class="row"><div style="flex:1;min-width:0">'
      +'<div class="tiny">闭关静修</div>'
      +'<div style="font-size:13px;font-weight:600">择期闭关</div>'
      +'<div class="tiny">家主不问俗务，修行 ×2.4、突破率 +6%；族中年份照常推进</div></div>'
      +'<button class="btn small" data-act="secl" data-n="3" style="width:74px;flex:none;margin-top:0">三年</button></div>'
      +'<div class="row" style="margin-top:8px;gap:8px">'
      +'<button class="btn small ghost" style="flex:1;margin-top:0" data-act="secl" data-n="6">闭关六年</button>'
      +'<button class="btn small ghost" style="flex:1;margin-top:0" data-act="secl" data-n="12">闭关十二年</button>'
      +'</div></div>';
  }

  /* 修炼塔 */
  const tw=S.tower||0, canTw=S.towerY!==S.year;
  s+='<div class="card"><div class="row"><div style="flex:1;min-width:0">'
    +'<div class="tiny">家族修炼塔 · 层数无上限</div>'
    +'<div style="font-size:13px;font-weight:600">已通 '+tw+' 层</div>'
    +'<div class="tiny">第 '+(tw+1)+' 层守关者 '+realmName(towerFoeLv())+' · 敌方战力约合我族 '+Math.round(towerDiff()*100)+'% · 奖励 灵石 '+Math.round((80+(tw+1)*70)*(1+Math.max(0,(tw+1)-30)*0.05))+'</div>'
    +'<div class="tiny">每 5 层赠爆炎符，每 10 层赠固元丹；每年可闯一层，可派 1 至 5 人</div></div>'
    +'<button class="btn small" data-act="tower" '+(canTw?'':'disabled')+' style="width:74px;flex:none;margin-top:0">'+(canTw?'闯塔':'今年已闯')+'</button></div></div>';

  /* 天劫 · 飞升 */
  const tc=tribCands(), bestR=S.people.filter(function(p){return p.alive&&!p.isSpouse;})
    .reduce(function(a,p){return Math.max(a,p.realm);},1);
  s+='<div class="card accent"><div class="row"><div style="flex:1"><div class="tiny" style="color:var(--accent)">天劫 · 飞升</div>'
    +'<div class="name">已飞升 '+(S.ascendN||0)+' 人'+(S.ascendN?(' · 全族修炼 +'+(3*S.ascendN)+'%'):'')+'</div>'
    +'<div class="tiny">渡劫期族人可应三道雷：撑过则白日飞升（声望 +20、灵石 +2000、全族修炼 +3%），撑不过身死入祠</div></div>'
    +'<div class="tag '+(tc.length?'g':'n')+'">'+(tc.length?'可应劫':'最高 '+realmName(bestR))+'</div></div>';
  if(tc.length){
    tc.forEach(function(p){
      const b=bst(p), ch1=tribChance(p);
      s+='<div class="p" style="margin-top:8px"><div class="dot" style="background:#B4472E"></div>'
        +'<div class="info"><div class="nm">'+p.name+(p.isHead?' · 家主':'')+'</div>'
        +'<div class="dt">气血 '+b.hp+' · 防 '+b.def+' · 天劫 '+tribStorm()+'</div>'
        +'<div class="dt">每雷 '+Math.round(ch1*100)+'% · 三道全过 '+Math.round(Math.pow(ch1,3)*100)+'%</div></div>'
        +'<button class="btn small" data-act="trib" data-id="'+p.id+'" style="width:62px;flex:none;margin-top:0;font-size:12px">渡劫</button></div>';
    });
  }else{
    s+='<div class="tiny" style="margin-top:8px;line-height:1.6">须有族人修至渡劫期（境界三十一）方能应劫。渡劫前可备护身甲、金刚阵、聚气丹，皆能挡雷。</div>';
  }
  s+='</div>';

  /* 宗门功法 */
  const learned=GONGS.filter(function(g){return hasGong(g.k);}).length;
  s+='<div class="card"><div class="row"><div style="flex:1"><div class="tiny">宗门功法 · 藏经阁</div>'
    +'<div class="name">已得 '+learned+'/'+GONGS.length+' 部</div>'
    +'<div class="tiny">以贡献换取，学成永久对全族生效</div></div>'
    +'<div class="tag g">贡献 '+S.contrib+'</div></div>';
  GONGS.forEach(function(g){
    const own=hasGong(g.k), ok=!own&&S.sect>=0&&S.contrib>=g.cost;
    s+='<div class="p" style="margin-top:8px"><div class="dot" style="background:'+(own?'#B4472E':'#9A8A70')+'"></div>'
      +'<div class="info"><div class="nm">'+g.n+'</div><div class="dt">'+g.d+'</div></div>'
      +'<button class="btn small'+(own?' ghost':'')+'" data-act="gong" data-k="'+g.k+'" '
      +(ok?'':'disabled')+' style="width:74px;flex:none;margin-top:0;font-size:12px">'
      +(own?'已悟':(S.sect<0?'需入宗':g.cost+' 贡献'))+'</button></div>';
  });
  s+='</div>';

  /* 自创功法 */
  const ownN=OWN_GONG.filter(function(g){return hasOwn(g.k);}).length;
  s+='<div class="card"><div class="row"><div style="flex:1"><div class="tiny">自创功法 · 参悟残页</div>'
    +'<div class="name">已创 '+ownN+'/'+OWN_GONG.length+' 篇</div>'
    +'<div class="tiny">秘籍残页出自秘境、游学、拍卖会，凑齐可参悟本族独门功法</div></div>'
    +'<div class="tag '+(S.pages?'g':'n')+'">残页 '+(S.pages||0)+'</div></div>';
  OWN_GONG.forEach(function(g){
    const own=hasOwn(g.k), ok=!own&&(S.pages||0)>=g.page&&S.stones>=g.stone;
    s+='<div class="p" style="margin-top:8px"><div class="dot" style="background:'+(own?'#B4472E':'#9A8A70')+'"></div>'
      +'<div class="info"><div class="nm">'+g.n+'<span class="tiny" style="font-weight:400"> · '+g.d+'</span></div>'
      +'<div class="dt">残页 '+g.page+' 张 · 灵石 '+g.stone+'</div></div>'
      +'<button class="btn small'+(own?' ghost':'')+'" data-act="own" data-k="'+g.k+'" '
      +(ok?'':'disabled')+' style="width:74px;flex:none;margin-top:0;font-size:12px">'
      +(own?'已悟':(S.pages>=g.page?(g.stone+' 灵石'):'残页不足'))+'</button></div>';
  });
  s+='</div>';

  /* 器库 */
  const gs2=S.gear||[];
  const onBody=gs2.filter(function(g){return !!g.pid;}).length;
  const tierCnt=function(t){return gs2.filter(function(g){return g.t===t;}).length;};
  s+='<div class="card"><div class="row"><div style="flex:1"><div class="tiny">器库 · 随身法器</div>'
    +'<div class="name">共 '+gs2.length+' 件 · 在身 '+onBody+' 件</div>'
    +'<div class="tiny">凡 '+tierCnt(1)+' · 灵 '+tierCnt(2)+' · 宝 '+tierCnt(3)+' · 仙 '+tierCnt(4)+'　铸出自动付与战力最高者</div></div>'
    +'<button class="btn small ghost" data-act="regear" '+(gs2.length?'':'disabled')+' style="width:74px;flex:none;margin-top:0;font-size:12px">重新分配</button></div>';
  GEAR_T.forEach(function(T){
    const ok=S.mine>=T.mine&&S.stones>=T.stone;
    s+='<div class="row" style="margin-top:9px"><div style="flex:1;min-width:0">'
      +'<div style="font-size:13px;font-weight:600">铸'+T.n+' <span class="tiny" style="font-weight:400">攻 '+T.atk[0]+'-'+T.atk[1]+' · 血 '+T.hp[0]+'-'+T.hp[1]+' · 防 '+T.def[0]+'-'+T.def[1]+'</span></div>'
      +'<div class="tiny">矿料 '+T.mine+' · 灵石 '+T.stone+' · 成算 '+Math.round(forgeRate()*100)+'%</div></div>'
      +'<button class="btn small" data-act="gear" data-t="'+T.t+'" '+(ok?'':'disabled')+' style="width:74px;flex:none;margin-top:0;font-size:12px">铸造</button></div>';
  });
  /* 在身法器清单在族谱里看，这里不铺开 */
  const tg=bestGearOnBody();
  if(tg){
    const uc=gearUpCost(tg),maxed=(tg.up||0)>=9;
    const ok=!maxed&&S.stones>=uc.stone&&S.mine>=uc.mine;
    s+='<div class="row" style="margin-top:9px"><div style="flex:1;min-width:0">'
      +'<div style="font-size:13px;font-weight:600">淬炼「'+tg.n+'」'+(tg.up?(' +'+tg.up):'')+'</div>'
      +'<div class="tiny">'+(maxed?'已至 +9 巅峰':('矿料 '+uc.mine+' · 灵石 '+uc.stone+' · 攻血防再各 +'+(6*((tg.up||0)+1))+'%'))+'</div></div>'
      +'<button class="btn small'+(ok?'':' ghost')+'" data-act="upgear" '+(ok?'':'disabled')+' style="width:66px;flex:none;margin-top:0;font-size:12px">'+(maxed?'巅峰':'淬炼')+'</button></div>';
  }
  const idle=gs2.filter(function(g){return !g.pid;}).length;
  s+='<div class="tiny" style="margin-top:8px">'+(idle?('库中闲置 '+idle+' 件，可点「重新分配」给最强的人'):'法器都有主了；族人越多越要先铸器')+'</div></div>';

  /* 家族神通 */
  s+='<div class="card"><div class="row"><div style="flex:1"><div class="tiny">家族神通 · 族望解锁</div>'
    +'<div class="name">族望 '+sysLv()+' 级</div>'
    +'<div class="tiny">每门十年一用，族望每涨两级多开一门</div></div>'
    +'<div class="tag n">'+(S.godY&&S.year<S.godY?('祖灵尚在 '+Math.max(0,S.godY-S.year)+' 年'):'神通')+'</div></div>';
  SHENS.forEach(function(sh){
    const open=shenOpen(sh), cd=shenCd(sh), ok=open&&cd===0;
    s+='<div class="p" style="margin-top:8px"><div class="dot" style="background:'+(open?'#B4472E':'#B8AC96')+'"></div>'
      +'<div class="info"><div class="nm">'+sh.n+'<span class="tiny" style="font-weight:400"> · 族望 '+sh.lv+' 级</span></div>'
      +'<div class="dt">'+sh.d+(open?(cd?(' · 尚需 '+cd+' 年'):''):' · 未解锁')+'</div></div>'
      +'<button class="btn small'+(open?'':' ghost')+'" data-act="shen" data-k="'+sh.k+'" '
      +(ok?'':'disabled')+' style="width:66px;flex:none;margin-top:0;font-size:12px">'
      +(ok?'施展':(open?(cd+' 年'):'未开'))+'</button></div>';
  });
  s+='</div>';

  /* 护族阵法 */
  s+='<div class="card"><div class="row"><div style="flex:1"><div class="tiny">护族阵法</div>'
    +'<div class="name">共 '+formTotal()+' 级 · 年维护 '+formUpkeep()+' 灵石</div>'
    +'<div class="tiny">四阵可并存，各至 5 级；维护不起会降级</div></div></div>';
  FORMS.forEach(function(f){
    const l=formLv(f.k), c=formCost(f.k), max=l>=5;
    s+='<div class="p" style="margin-top:8px"><div class="dot" style="background:'+(l?'#B4472E':'#9A8A70')+'"></div>'
      +'<div class="info"><div class="nm">'+f.n+' <span class="tiny" style="font-weight:400">'+l+'/5</span></div>'
      +'<div class="dt">'+f.d+'</div></div>'
      +'<button class="btn small'+(l?'':' ghost')+'" data-act="form" data-k="'+f.k+'" '
      +(max||S.stones<c.stones||S.mine<c.mine?'disabled':'')+' style="width:74px;flex:none;margin-top:0;font-size:12px">'
      +(max?'圆满':(c.stones+'石/'+c.mine+'矿'))+'</button></div>';
  });
  s+='</div>';
  /* 族学 */
  const kids=S.people.filter(function(p){return p.alive&&ageOf(p)<16;}).length;
  s+='<div class="card"><div class="row"><div style="flex:1"><div class="tiny">族学</div>'
    +'<div class="name">'+xueLv()+' 级 · 蒙童 '+kids+' 人</div>'
    +'<div class="tiny">每级：蒙童每年 '+(10+6*xueLv())+'% 天资 +1（至多 12 点），'+(5*xueLv())+'% 智力 +1</div></div>'
    +'<button class="btn small'+(xueLv()?'':' ghost')+'" data-act="xue" '
    +(xueLv()>=5||S.stones<xueCost()?'disabled':'')+' style="width:74px;flex:none;margin-top:0">'
    +(xueLv()>=5?'已满':xueCost())+'</button></div>';
  if(S.xbCur)s+='<div class="tiny" style="margin-top:6px">本年受教学子天资共 +'+S.xbCur+'</div>';
  s+='<button class="btn small '+(S.xueY===S.year?'ghost':'')+'" data-act="xuebi" '
    +(xueLv()<1||S.xueY===S.year||S.stones<120||kids<3?'disabled':'')+' style="margin-top:10px">'
    +(xueLv()<1?'须先立族学':(S.xueY===S.year?'本年已开小比':(kids<3?'蒙童不足三人':'开族学小比 120')))+'</button>';
  s+='</div>';

  const totalPills=Object.keys(S.pills).reduce((a,k)=>a+S.pills[k],0);
  s+='<div class="card"><div class="row"><div style="flex:1"><div class="tiny">丹房 · 丹坊 '+indLv('dan')+' 级（每级 +1.5 枚）· 炼丹率 '+Math.round(alchemyRate()*100)+'%</div>'
    +'<div class="name">年产 '+pillRate()+' 枚 · 存 '+totalPills+' 枚</div></div>'
    +'<div class="tiny" style="text-align:right">本年服用 '+(S.pillUsedY||0)+' 枚<br>售出 '+(S.pillSoldY||0)+' 枚</div></div>';
  s+='<div class="tags" style="margin-top:10px">';
  PILLS.forEach(p=>{
    const on=S.auto[p.k];
    s+='<span class="tag'+(on?' g':' n')+'" data-act="autopill" data-k="'+p.k+'" style="cursor:pointer">'+(on?'✓ ':'')+p.n.replace('丹','')+'</span>';
  });
  s+='</div>';
  PILLS.forEach(p=>{
    const n=S.pills[p.k]||0;
    const ok=S.herb>=p.herb&&S.stones>=p.stone;
    s+='<div class="row" style="margin-top:10px"><div style="flex:1;min-width:0">'
      +'<div style="font-size:13px;font-weight:600">'+p.n+' <span class="tiny" style="font-weight:400">×'+n+'</span></div>'
      +'<div class="tiny">'+p.d+' · 料'+p.herb+'/石'+p.stone+'</div></div>'
      +'<button class="btn small ghost" data-act="pill" data-k="'+p.k+'" '+(ok?'':'disabled')+' style="width:62px;flex:none;margin-top:0">'+(ok?'手炼':'料不足')+'</button>'
      +'</div>';
  });
  let sellC=0,sellS=0,sellN=0;
  PILLS.forEach(p=>{const n=S.pills[p.k]||0;sellN+=n;sellC+=PILLSELL[p.k][0]*n;sellS+=PILLSELL[p.k][1]*n;});
  s+='<button class="btn small" data-act="sellall" '+(sellN?'':'disabled')+' style="margin-top:12px">'
    +(sellN?('全部上缴宗门　贡献 +'+sellC+' · 灵石 +'+sellS):'丹房无存货')+'</button>';
  s+='<button class="btn small ghost" data-act="sellherb" '+(S.herb>=50?'':'disabled')+' style="margin-top:8px">药材 50 上缴宗门　贡献 +10 · 灵石 +60</button>';
  s+='<button class="btn small ghost" data-act="sellmine" '+(S.mine>=20?'':'disabled')+' style="margin-top:8px">矿料 20 上缴宗门　贡献 +6 · 灵石 +60</button>';
  s+='<div class="tiny" style="margin-top:10px;line-height:1.7">点亮名字即为自动服用：固元丹在突破时自动吞服（突破率 +12%），续命丹在寿元将尽时续命二十年，聚气丹在修为卡七成时补一口。存丹可换贡献，贡献换阁职。</div></div>';

  const cs=S.contrib;
  s+='<div class="card"><div class="tiny" style="margin-bottom:2px">宗门阁职 · 贡献 '+cs+'</div>';
  POSTS.forEach(po=>{
    const lv=S.posts[po.k]||0, max=lv>=5, c=max?0:po.cost[lv];
    s+='<div class="row" style="margin-top:9px"><div style="flex:1;min-width:0">'
      +'<div style="font-size:13px;font-weight:600">'+po.n+' <span class="tiny" style="font-weight:400">'+lv+'/5 级</span></div>'
      +'<div class="tiny">'+po.d+'</div></div>'
      +'<button class="btn small" data-act="post" data-k="'+po.k+'" '+(max||cs<c?'disabled':'')+' style="width:82px;flex:none;margin-top:0;font-size:12px">'+(max?'已满':c+' 贡献')+'</button></div>';
  });
  s+='</div>';

  s+='<div class="card"><div class="tiny" style="margin-bottom:2px">宗门贡献坊 · 贡献 '+cs+'</div>';
  EXCH.forEach(e=>{
    const ok=cs>=e.c;
    s+='<div class="row" style="margin-top:9px"><div style="flex:1;min-width:0">'
      +'<div style="font-size:13px;font-weight:600">'+e.n+'</div>'
      +'<div class="tiny">'+e.d+'</div></div>'
      +'<button class="btn small ghost" data-act="exch" data-k="'+e.k+'" '+(ok?'':'disabled')+' style="width:82px;flex:none;margin-top:0;font-size:12px">'+e.c+' 贡献</button></div>';
  });
  s+='<div class="tiny" style="margin-top:10px;line-height:1.7">阁职已满时，剩余的贡献可在此处换成药材、矿料、灵石，或直接为家主换取修为、为全族换取仙缘。</div></div>';

  s+='<div class="card"><div class="tiny" style="margin-bottom:6px">炼器 · 成功率 '+Math.round(forgeRate()*100)+'%</div>';
  RELICS.forEach(r=>{
    const got=hasRelic(r.k), lock=r.need!==undefined&&S.sect<r.need;
    const ok=!got&&!lock&&S.mine>=r.mine&&S.stones>=r.stone;
    s+='<div class="row" style="margin-top:9px"><div style="flex:1;min-width:0"><div style="font-size:13px;font-weight:600">'+r.n+(got?' · 已成':'')+'</div>'
      +'<div class="tiny">'+r.d+' · 矿料'+r.mine+' 灵石'+r.stone+(lock?' · 需长老之位':'')+'</div></div>'
      +'<button class="btn small" data-act="forge" data-k="'+r.k+'" '+(ok?'':'disabled')+' style="width:68px;flex:none;margin-top:0">'+(got?'已成':lock?'未启':'开炉')+'</button></div>';
  });
  s+='</div>';

  /* 符箓 */
  const tl=S.talis||{po:0,jin:0,ju:0};
  s+='<div class="card"><div class="tiny" style="margin-bottom:4px">符箓 · 画符成功率 '+Math.round(clamp(forgeRate()+0.08,.15,.96)*100)+'%</div>';
  TALIS.forEach(t=>{
    const ok=S.herb>=t.herb&&S.mine>=t.mine&&S.stones>=t.stone;
    s+='<div class="row" style="margin-top:9px"><div style="flex:1;min-width:0">'
      +'<div style="font-size:13px;font-weight:600">'+t.n+' <span class="tiny" style="font-weight:400">×'+(tl[t.k]||0)+'</span></div>'
      +'<div class="tiny">'+t.d+' · 料'+t.herb+' 矿'+t.mine+' 石'+t.stone+'</div></div>'
      +'<button class="btn small ghost" data-act="tali" data-k="'+t.k+'" '+(ok?'':'disabled')+' style="width:62px;flex:none;margin-top:0">'+(ok?'画符':'料不足')+'</button></div>';
  });
  s+='<div class="row" style="margin-top:10px"><div style="flex:1;min-width:0"><div class="tiny">聚灵符悬于祠堂</div>'
    +'<div class="tiny">用一张，次年全族修炼 +12%</div></div>'
    +'<button class="btn small" data-act="taliuse" '+(tl.ju?'':'disabled')+' style="width:74px;flex:none;margin-top:0">悬符</button></div>';
  s+='<div class="tiny" style="margin-top:8px;line-height:1.7">爆炎符、金刚符在开战时自动烧掉一张，不用手动点；爆炎符先削敌阵三成气血，金刚符为全队抬二成气血。</div></div>';

  /* 灵兽 */
  const bs=S.beasts||[], ab=activeBeast();
  s+='<div class="card"><div class="row"><div style="flex:1;min-width:0"><div class="tiny">灵兽 · '+bs.length+'/'+beastCap()+'</div>'
    +'<div style="font-size:13px;font-weight:600">'+(ab?ab.n:'尚无灵兽')+'</div>'
    +'<div class="tiny">'+(ab?(''+ab.t+' 阶 · '+ab.lv+' 级 · 战力 '+beastPower(ab)+'　全族武力 +'+ab.t+'、修炼 +'+(ab.t*2)+'%'):'战后可收服妖兽；云游归途也常遇灵物')+'</div></div></div>';
  bs.forEach((b,i)=>{
    const on=(S.beastOn||0)===i;
    s+='<div class="row" style="margin-top:9px"><div style="flex:1;min-width:0">'
      +'<div style="font-size:13px;font-weight:600">'+b.n+' <span class="tiny" style="font-weight:400">'+b.t+' 阶 · '+b.lv+'/10 级'+(on?' · 随行':'')+'</span></div>'
      +'<div class="tiny">战力 '+beastPower(b)+' · 助战气血 +'+(b.t*22+b.lv*11)+' · 攻 +'+(b.t*3+Math.round(b.lv*1.5))+'</div></div>'
      +'<button class="btn small ghost" data-act="beastfeed" data-i="'+i+'" '+(b.lv>=10||S.herb<20?'disabled':'')+' style="width:66px;flex:none;margin-top:0">喂 20</button>'
      +'<button class="btn small'+(on?'':' ghost')+'" data-act="beaston" data-i="'+i+'" '+(on?'disabled':'')+' style="width:54px;flex:none;margin-top:0;margin-left:6px">'+(on?'随行':'换它')+'</button>'
      +'</div>';
  });
  const bmLv=bs.filter(function(b){return b.lv>=3;}).length;
  const canBreed=bmLv>=2&&bs.length<beastCap()&&S.breedY!==S.year&&S.stones>=300&&S.herb>=30;
  s+='<div class="row" style="margin-top:12px;border-top:1px solid #E5DDCB;padding-top:10px"><div style="flex:1;min-width:0">'
    +'<div style="font-size:13px;font-weight:600">灵兽配种</div>'
    +'<div class="tiny">两只三级以上灵兽可留后，耗灵石 300、药材 30；幼兽品阶随父母，偶有变异（战力 +10%）。每年一次，栏位随祠堂扩建</div></div>'
    +'<button class="btn small" data-act="breed" '+(canBreed?'':'disabled')+' style="width:66px;flex:none;margin-top:0">'
    +(S.breedY===S.year?'今年已配':(bs.length>=beastCap()?'栏位已满':(bmLv<2?'不够三阶':'配种')))+'</button></div>';
  s+='<div class="tiny" style="margin-top:10px;line-height:1.7">灵兽随行时全族武力 +阶级、修炼 +2%/阶；出战时为主家添气血与攻击。喂 20 份药材可升一级。</div></div>';

  /* 地牢 */
  const jl=S.jail||[];
  s+='<div class="card"><div class="row"><div style="flex:1;min-width:0"><div class="tiny">地牢 · '+jl.length+'/'+jailCap()+'</div>'
    +'<div style="font-size:13px;font-weight:600">年入 '+jailIncome()+' 灵石</div>'
    +'<div class="tiny">生擒之敌服苦役折灵石；执法堂越高看守越严，越狱越难</div></div></div>';
  jl.forEach((x,i)=>{
    s+='<div class="row" style="margin-top:9px"><div style="flex:1;min-width:0">'
      +'<div style="font-size:13px;font-weight:600">'+x.n+' <span class="tiny" style="font-weight:400">'+realmName(x.lv)+'</span></div>'
      +'<div class="tiny">服役年入 '+Math.round(x.lv*7)+' 灵石</div></div>'
      +'<button class="btn small ghost" data-act="jailask" data-i="'+i+'" style="width:54px;flex:none;margin-top:0">拷问</button>'
      +'<button class="btn small ghost" data-act="jailfree" data-i="'+i+'" style="width:54px;flex:none;margin-top:0;margin-left:6px">放走</button>'
      +'</div>';
  });
  if(!jl.length)s+='<div class="tiny" style="margin-top:8px">牢中无人。打赢敌族、魔修一类对手有机会生擒。</div>';
  s+='</div>';

  if(S.travel){
    const r=REGIONS[S.travel.i];
    s+='<div class="card accent"><div class="tiny" style="color:var(--accent)">云游在外</div><div class="name">'+r.n+'</div>'
      +'<div class="tiny" style="margin-top:4px">尚余 '+S.travel.left+' 年方归</div></div>';
  }else{
    s+='<div class="card"><div class="tiny" style="margin-bottom:6px">云游四海</div>';
    REGIONS.forEach((r,i)=>{
      s+='<div class="row" style="margin-top:9px"><div style="flex:1;min-width:0"><div style="font-size:13px;font-weight:600">'+r.n
        +'<span class="tiny" style="font-weight:400"> · '+r.y+'年 · 险 '+Math.round(r.dmg*100)+'%</span></div>'
        +'<div class="tiny">'+r.d+'</div></div>'
        +'<button class="btn small ghost" data-act="travel" data-i="'+i+'" '+(S.secl?'disabled':'')+' style="width:68px;flex:none;margin-top:0">'+(S.secl?'闭关':'出发')+'</button></div>';
    });
    s+='<div class="tip" style="padding:10px 0 0">云游期间族中照常生养，只是家主不在家。险地回来可能重伤，也可能回不来。</div></div>';
  }
  return s;
}
function viewLog(){
  let s='<div class="hd"><h1>大事记</h1><div class="sub">陈氏一族，起于微末</div></div><div class="log">';
  if(!S.log.length)s+='<div class="le">尚无记载。</div>';
  S.log.forEach(e=>{s+='<div class="le"><b>'+e.t+'</b>'+e.x+'</div>';});
  s+='</div>';
  return s;
}
/* ===== 地图 · 六方势力 ===== */
function mapSvg(){
  const sel=S.mapSel;
  let g='';
  FACTIONS.forEach(function(f){
    const on=f.k===sel;
    g+='<line x1="50" y1="48" x2="'+f.x+'" y2="'+f.y+'" stroke="#D9CBB4" stroke-width="0.5" stroke-dasharray="1.6 1.4"/>';
    g+='<g data-act="mapsel" data-k="'+f.k+'" style="cursor:pointer">'
      +'<circle cx="'+f.x+'" cy="'+f.y+'" r="'+(on?5.6:4.4)+'" fill="'+f.cl+'" opacity="'+(on?1:.86)+'"/>'
      +(on?'<circle cx="'+f.x+'" cy="'+f.y+'" r="8" fill="none" stroke="#B4472E" stroke-width="0.7"/>':'')
      +'<text x="'+f.x+'" y="'+(f.y+11)+'" font-size="3.6" text-anchor="middle" fill="#5A4A38" font-weight="'+(on?'700':'400')+'">'+f.n+'</text>'
      +'<text x="'+f.x+'" y="'+(f.y+15.4)+'" font-size="2.9" text-anchor="middle" fill="#9A8A70">'+f.t+'</text>'
      +'</g>';
  });
  g+='<g><circle cx="50" cy="48" r="5.2" fill="#B4472E"/>'
    +'<circle cx="50" cy="48" r="8.6" fill="none" stroke="#B4472E" stroke-width="0.4" opacity=".5"/>'
    +'<text x="50" y="59.4" font-size="4" text-anchor="middle" fill="#B4472E" font-weight="700">临溪·陈家</text></g>';
  return '<svg viewBox="0 0 100 100" style="width:100%;height:212px;display:block;margin:-2px 0 2px;background:#FAF4E7;border-radius:10px">'
    +'<rect x="0" y="0" width="100" height="100" fill="none"/>'+g+'</svg>';
}
function mapHasUnmarried(){
  return S.people.some(function(p){return p.alive&&!p.isSpouse&&canMarry(p)&&ageOf(p)>=16&&ageOf(p)<=fertMax(p);});
}
function viewMap(){  const k=S.mapSel||'wangjia', f=FACT[k]||FACTIONS[0];
  const v=favOf(k);
  let s='<div class="stats">'
    +'<div class="stat"><div class="l">灵石</div><div class="v">'+S.stones+'</div></div>'
    +'<div class="stat"><div class="l">声望</div><div class="v">'+Math.round(S.rep)+'</div></div>'
    +'<div class="stat"><div class="l">盟友进贡</div><div class="v">'+(S.tributeY||0)+'</div></div>'
    +'</div>';
  s+='<div class="card"><div class="tiny" style="margin-bottom:6px">临溪舆图 · 点一处势力查看</div>'+mapSvg()+'</div>';
  s+='<div class="card accent">'
    +'<div class="row"><div class="av" style="background:'+f.cl+'22;color:'+f.cl+'">'+f.n.slice(0,1)+'</div>'
    +'<div style="flex:1"><div class="name">'+f.n+'</div>'
    +'<div class="tiny">'+f.t+' · 实力 '+realmName(f.lv)+' · 特产'+f.res+'</div></div>'
    +'<div style="text-align:right"><div class="name" style="color:'+f.cl+'">'+favWord(v)+'</div>'
    +'<div class="tiny">好感 '+v+'/100</div></div></div>'
    +'<div class="bar"><i style="width:'+v+'%;background:'+f.cl+'"></i></div>'
    +'<div class="barlab"><span>敌视</span><span>盟友 90</span></div>'
    +'<div class="tiny" style="margin-top:8px;line-height:1.6">'+f.d+'</div>'
    +'<div class="tags">'
    +'<span class="tag">送礼 '+giftCost(f)+' → 好感+</span>'
    +'<span class="tag'+(v>=20?' g':' n')+'">通商 ← 好感20</span>'
    +'<span class="tag'+(v>=60?' g':' n')+'">联姻 ← 好感60</span>'
    +'<span class="tag'+(v>=90?' g':' n')+'">进贡 ← 好感90</span>'
    +'</div>'
    +'<div style="display:flex;gap:8px;margin-top:10px">'
    +'<button class="btn small'+(S.stones<giftCost(f)?' ghost':'')+'" data-act="gift" data-k="'+k+'" style="flex:1;margin-top:0">送礼 拜山</button>'
    +'<button class="btn small'+(v<20?' ghost':'')+'" data-act="trade" data-k="'+k+'" style="flex:1;margin-top:0">通商 换货</button>'
    +'</div>'
    +'<div style="display:flex;gap:8px;margin-top:8px">'
    +'<button class="btn small ghost" data-act="spar" data-k="'+k+'" style="flex:1;margin-top:0">切磋 讨教</button>'
    +'<button class="btn small ghost" data-act="fmarry" data-k="'+k+'" '
    +(v<60||S.stones<800||!mapHasUnmarried()?'disabled':'')+' style="flex:1;margin-top:0">'
    +(v<60?'联姻 需好感60':(!mapHasUnmarried()?'联姻 · 无未婚者':'联姻 800'))+'</button>'
    +'</div>'
    +'<div style="display:flex;gap:8px;margin-top:8px">'
    +'<button class="btn small ghost" data-act="bride" data-k="'+k+'" '
    +(v<40||!mapHasUnmarried()?'disabled':'')+' style="flex:1;margin-top:0">'
    +(v<40?'送亲 需好感40':(!mapHasUnmarried()?'送亲 · 无人可送':'送亲 换聘礼'))+'</button>'
    +'<button class="btn small ghost" data-act="war" data-k="'+k+'" style="flex:1;margin-top:0">破门 征伐</button>'
    +'</div>'
    +'<div class="tiny" style="margin-top:6px">破门抢灵石矿料但好感 -30；送亲得聘礼、好感 +12，送去的人不再入本谱。</div>'
    +'</div>';
  /* 灵脉据点 */
  const vc=veinCount(), vcap=veinCap(), vin=veinIncome();
  s+='<div class="card"><div class="row"><div style="flex:1"><div class="name">灵脉据点</div>'
    +'<div class="tiny">已占 '+vc+'/'+vcap+' · 每年 灵石 +'+vin.stones+' · 药材 +'+vin.herb+' · 矿料 +'+vin.mine+'</div></div>'
    +'<div class="tag'+(vc?' g':' n')+'">'+(vc?'有分红':'无主')+'</div></div>';
  VEINS.forEach(function(v){
    const own=veinOwn(v.k), full=!own&&vc>=vcap;
    s+='<div class="p" style="margin-top:8px"><div class="dot" style="background:'+(own?'#B4472E':'#9A8A70')+'"></div>'
      +'<div class="info"><div class="nm">'+v.n+'<span class="tiny" style="font-weight:400"> · 守军 '+realmName(v.lv)+'</span></div>'
      +'<div class="dt">'+v.d+' · 年 石+'+v.stones+' 药+'+v.herb+' 矿+'+v.mine+'</div></div>'
      +'<button class="btn small'+(own?' ghost':'')+'" data-act="vein" data-k="'+v.k+'" '
      +(own||full?'disabled':'')+' style="width:62px;flex:none;margin-top:0;font-size:12px">'
      +(own?'已占':(full?'名额满':'夺脉'))+'</button></div>';
  });
  s+='<div class="tiny" style="margin-top:8px;line-height:1.6">名额随声望增加（最多 5 处）。占下的据点每年上缴分红；声望低时会有人来抢，族中最高境界压得住就守得住。</div></div>';
  /* 拍卖会 */
  const auc=S.auc, open=aucOpen();
  s+='<div class="card">'
    +'<div class="row"><div style="flex:1"><div class="name">中州拍卖会</div>'
    +'<div class="tiny">每十年一届 · '+(open?('第 '+S.year+' 届 · 尚有余席'):('下届 第 '+(Math.floor(S.year/10)+1)*10+' 年'))+'</div></div>'
    +'<div class="tag'+(open?' g':' n')+'">'+(open?'开拍':'散场')+'</div></div>';
  if(open){
    s+=auc.items.map(function(it,i){
      return '<div class="p" style="margin-top:8px"><div class="info"><div class="nm">'+it.n+'</div>'
        +'<div class="dt">估价 '+it.price+' · 有人争 '+it.interest+'/100 · 举牌价 '+Math.round(it.price*1.2)+'</div></div>'
        +'<button class="btn small'+(it.sold||S.stones<Math.round(it.price*1.2)?' ghost':'')+'" data-act="bid" data-i="'+i+'" '
        +(it.sold||S.stones<Math.round(it.price*1.2)?'disabled':'')+' style="width:62px;flex:none;margin-top:0;font-size:12px">'
        +(it.sold?'已落槌':'竞拍')+'</button></div>';
    }).join('');
  }else{
    s+='<div class="tiny" style="margin-top:8px;line-height:1.6">十年一开，届时有丹药、族器残样、灵兽、仙缘玉简上拍。声望越高、争的人越少，越容易落槌。</div>';
  }
  s+='</div>';
  /* 秘境 */
  s+='<div class="card"><div class="row"><div style="flex:1"><div class="name">秘境</div>'
    +'<div class="tiny">三年可探一处，派族中最强的三人</div></div>'
    +'<div class="tag'+(S.year>=srReadyYear()?' g':' n')+'">'+(S.year>=srReadyYear()?'可探':'歇 '+Math.max(0,srReadyYear()-S.year)+' 年')+'</div></div>';
  SRS.forEach(function(r){
    s+='<div class="p" style="margin-top:8px"><div class="dot" style="background:#6E7F6A"></div>'
      +'<div class="info"><div class="nm">'+r.n+'<span class="tiny" style="font-weight:400"> · 需 '+realmName(r.lv)+'</span></div>'
      +'<div class="dt">'+r.d+' · 险 '+r.risk+'%</div></div>'
      +'<button class="btn small'+(S.year>=srReadyYear()?' ghost':' ghost')+'" data-act="sr" data-k="'+r.k+'" '
      +(S.year<srReadyYear()?'disabled':'')+' style="width:62px;flex:none;margin-top:0;font-size:12px">探</button></div>';
  });
  s+='</div>';
  s+='<div class="gen">六方势力</div><div class="plist">';
  FACTIONS.forEach(function(x){
    const xv=favOf(x.k);
    s+='<div class="p" data-act="mapsel" data-k="'+x.k+'" style="cursor:pointer'+(x.k===k?';box-shadow:0 0 0 1.5px '+x.cl:'')+'">'
      +'<div class="dot" style="background:'+x.cl+'"></div>'
      +'<div class="info"><div class="nm">'+x.n+'<span class="tiny" style="font-weight:400"> · '+x.t+'</span></div>'
      +'<div class="dt">'+realmName(x.lv)+' · 特产'+x.res+' · '+favWord(xv)+' '+xv+'</div></div>'
      +'<div class="tiny" style="color:'+x.cl+'">'+(xv>=90?'盟友':xv<=12?'敌视':'›')+'</div></div>';
  });
  s+='</div>';
  s+='<div class="tip">人情往来不必急着用兵：先与柳氏商行、白鹿书院送礼，好感过 20 通商换药材矿料；好感 60 可与青云宗、妖狐谷联姻，娶回体质更好的配偶；好感 90 对方每年进贡灵石。血刀门与王家是硬骨头，实力到了再破门。秘境三年可探一处，派最强三人；拍卖会十年一届，争不过就白付一成定金。</div>';
  return s;
}

function viewNav(){
  const t=[['home','家','◈'],['people','族','◉'],['map','图','◎'],['ind','产','▤'],['dao','道','✦']];
  return '<div class="nav">'+t.map(([k,l,i])=>'<a data-act="tab" data-tab="'+k+'" class="'+(S.tab===k?'on':'')+'"><span class="ic">'+i+'</span><span>'+l+'</span></a>').join('')+'</div>';
}
function render(){
  const app=document.getElementById('app');
  /* 家主已故（如事件中身死）而尚未传位时，立刻补一次继承，避免死人仍当家主 */
  if(!S.dead){
    const hc=byId(S.headId);
    if(!hc||!hc.alive) succession([]);
  }
  if(S.dead){
    app.innerHTML='<div class="hd"><h1>陈家 · 终</h1><div class="sub">第 '+S.year+' 年</div></div>'
      +'<div class="card"><p style="font-size:13px">香烟断绝。族谱共记 '+(S.gen)+' 代、'+S.people.length+' 人。</p>'
      +'<button class="btn" data-act="restart">重开一世</button></div>';
    return;
  }
  let body='';
  if(S.tab==='home')body=viewHome();
  else if(S.tab==='people')body=viewPeople();
  else if(S.tab==='map')body=viewMap();
  else if(S.tab==='ind')body=viewInd();
  else body=viewDao();
  let m='';
  if(M){
    m='<div class="mask"><div class="sheet"><h3>'+M.title+'</h3><p>'+M.text+'</p>'
      +M.opts.map((o,i)=>'<button class="btn '+(i?'ghost':'')+'" data-act="opt" data-i="'+i+'">'+o.l+'</button>').join('')
      +'</div></div>';
  }
  app.innerHTML=body+(S.tab==='home'?viewNav():viewNav())+m;
}
let toastQ=[],toastBusy=false;
function toast(msg){
  if(!msg)return;
  toastQ.push(msg);
  if(toastQ.length>6)toastQ.splice(0,toastQ.length-6);
  pumpToast();
}
/* 排队显示：以前后一条直接顶掉前一条，玩家常漏掉关键提示 */
function pumpToast(){
  if(toastBusy||!toastQ.length)return;
  toastBusy=true;
  const msg=toastQ.shift();
  document.querySelectorAll('.toast').forEach(n=>n.remove());
  const d=document.createElement('div');d.className='toast';d.textContent=msg;
  document.body.appendChild(d);
  setTimeout(function(){d.remove();toastBusy=false;pumpToast();},2700);
}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}}
/* 老存档补字段：新加的系统在旧存档里没有键，缺一个就会点不动 */
function ensureS(){
  if(!S)return;
  ['herb','mine','sect','travel','relics'].forEach(k=>{if(S[k]===undefined)S[k]=k==='sect'?-1:(k==='relics'?{}:(k==='travel'?null:0));});
  S.ind=S.ind||{yao:0,kuang:0,wu:0,shu:0,dan:0};
  S.deco=S.deco||{};
  S.fate=S.fate||{jian:0,dan:0,qi:0,yao:0,dao:0};
  S.arenaY=S.arenaY||0;S.arenaWin=S.arenaWin||0;S.streak=S.streak||0;
  S.pills=S.pills||{juqi:0,guyuan:0,xuming:0,ximai:0,ning:0};
  S.auto=S.auto||{guyuan:1,xuming:1,juqi:1,ximai:1,ning:1};
  S.posts=S.posts||{dan:0,qi:0,jing:0,fa:0};
  if(S.rank===undefined)S.rank=0;
  if(S.breedY===undefined)S.breedY=0;
  if(!S.guests)S.guests=[];
  if(S.policy===undefined)S.policy='';
  if(S.polY===undefined)S.polY=0;
  if(!S.trips)S.trips=[];
  if(S.plot===undefined)S.plot=null;
  if(S.pages===undefined)S.pages=0;
  if(!S.own)S.own={};
  if(S.ruleY===undefined)S.ruleY=0;
  if(S.tripFac===undefined)S.tripFac='qingyun';
  if(!S.gear)S.gear=[];
  if(S.heir===undefined)S.heir=0;
  if(!S.shen)S.shen={};
  if(!S.loans)S.loans=[];
  if(!S.invests)S.invests=[];
  if(S.office===undefined)S.office=0;
  if(S.yamen===undefined)S.yamen=50;
  if(S.godY===undefined)S.godY=0;
  if(S.boomY===undefined)S.boomY=0;
  if(S.raidY===undefined)S.raidY=0;
  if(S.spyY===undefined)S.spyY=0;
  S.contrib=S.contrib||0;S.pillYear=S.pillYear||0;
  S.secl=S.secl||0;S.beasts=S.beasts||[];S.beastOn=S.beastOn||0;S.jail=S.jail||[];S.jailY=S.jailY||0;
  S.autoMarry=S.autoMarry||{on:1,budget:0,prefer:'apt'};
  if(S.wedY===undefined)S.wedY=0;
  S.talis=S.talis||{po:0,jin:0,ju:0};
  if(S.taliBoost===undefined)S.taliBoost=0;
  S.puppets=S.puppets||[];
  if(S.tower===undefined)S.tower=0;
  if(S.towerY===undefined)S.towerY=0;
  if(S.pillUsedY===undefined)S.pillUsedY=0;
  if(S.pillSoldY===undefined)S.pillSoldY=0;
  if(S.pillSoldSt===undefined)S.pillSoldSt=0;
  if(S.splitN===undefined)S.splitN=0;
  S.fav=S.fav||{};
  if(!S.mapSel)S.mapSel='wangjia';
  if(S.srY===undefined)S.srY=0;
  if(S.auc===undefined)S.auc=null;
  S.veins=S.veins||{};
  S.forms=S.forms||{};
  if(S.xue===undefined)S.xue=0;
  S.gong=S.gong||{};
  S.ally=S.ally||{};
  if(S.questY===undefined)S.questY=0;
  if(S.dabiY===undefined)S.dabiY=0;
  if(S.ascendN===undefined)S.ascendN=0;
  S.chronicle=S.chronicle||[];
  if(S.peakPop===undefined)S.peakPop=0;
  if(S.totalBirths===undefined)S.totalBirths=0;
  if(S.branchP===undefined)S.branchP=0;
  if(S.xueY===undefined)S.xueY=0;
  S.world=S.world||[];
  S.fpow=S.fpow||{};
  S.fold=S.fold||{};
  if(!S.pSort)S.pSort='gen';
  if(S.pOnly===undefined)S.pOnly=0;
}
function load(){try{const r=localStorage.getItem(KEY);if(r){const o=JSON.parse(r);if(o&&o.people&&o.people.length){S=o;ensureS();
      if(S.tombs===undefined)S.tombs=S.people.filter(p=>!p.alive&&!p.split).length;
      PID=Math.max.apply(null,S.people.map(p=>p.id))+1;return true;}}}catch(e){}
  ensureS();return false;}

/* ================= 交互 ================= */
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-act]');
  if(!el)return;
  const act=el.dataset.act;
  try{
  if(act==='tab'){S.tab=el.dataset.tab;render();window.scrollTo(0,0);}
  else if(act==='tick'){tick();render();}
  else if(act==='tick5'){
    SILENT=1;SNOTES=[];
    let n=0;
    for(let i=0;i<5;i++){
      if(S.dead||M||BT)break;
      tick();n++;
    }
    SILENT=0;
    const uniq=[];SNOTES.forEach(function(x){if(uniq.indexOf(x)<0)uniq.push(x);});
    SNOTES=[];
    S.sel=0;render();
    toast(n+' 年已过 · 第 '+S.year+' 年'+(uniq.length?('；'+uniq.slice(0,2).join('；')):''));
  }
  else if(act==='govfold'){S.fold=S.fold||{};S.fold.gov=S.fold.gov?0:1;render();}
  else if(act==='psort'){S.pSort=el.dataset.k;render();}
  else if(act==='ponly'){S.pOnly=S.pOnly?0:1;render();}
  else if(act==='upgear'){
    const r=upGear();
    if(r==='none')toast('器库无在身法器，先铸一件');
    else if(r==='max')toast('此器已淬炼至 +9，无可再进');
    else if(r==='poor')toast('灵石不足');
    else if(r==='mine')toast('矿料不足');
    else toast('「'+r.n+'」淬炼至 +'+r.up);
    render();
  }
  else if(act==='saveexp'){
    SAVECODE=packSave();
    toast(SAVECODE?'存档码已生成，可整段复制保存':'生成失败');
    render();
  }
  else if(act==='savehide'){SAVECODE='';render();}
  else if(act==='savedl'){
    if(!SAVECODE)SAVECODE=packSave();
    try{
      const txt=decodeURIComponent(atob(SAVECODE));
      const blob=new Blob([txt],{type:'application/json'});
      const a=document.createElement('a');
      a.href=URL.createObjectURL(blob);
      a.download='血脉长歌-第'+S.year+'年.json';
      document.body.appendChild(a);a.click();
      setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},1500);
      toast('已请求下载存档文件');
    }catch(e){toast('下载被拦，请改用复制存档码');}
  }
  else if(act==='savecopy'){
    const box=document.getElementById('savebox');
    if(box){
      box.focus();box.select();
      let ok=false;
      try{ok=document.execCommand('copy');}catch(err){}
      toast(ok?'已复制到剪贴板':'复制失败，请长按全选后手动复制');
      render();
    }
  }
  else if(act==='saveimp'){
    const box=document.getElementById('loadbox');
    const code=box?box.value:'';
    if(!code.trim()){toast('先粘贴存档码');return;}
    if(importSave(code)){toast('存档已读取');render();}
    else toast('存档码无法识别，请检查是否复制完整');
  }
  else if(act==='opt'){
    const i=+el.dataset.i;const o=M.opts[i];M=null;
    o.fn();render();
  }
  else if(act==='sel'){const id=+el.dataset.id;S.sel=(S.sel===id?0:id);render();}
  else if(act==='marry'){
    const tid=+el.dataset.t, i=+el.dataset.i;
    const key=tid+'_'+S.year;
    const c=(S.candMap[key]||[])[i];
    const t=byId(tid);
    if(!c||!t||!canMarry(t)||S.stones<c.cost)return;
    /* 续弦：旧配偶作古，关系改记在 t.wasSpouse 里留个名分 */
    if(t.spouse){
      const oldSp=byId(t.spouse);
      if(oldSp&&oldSp.alive)return;
      t.wasSpouse=t.wasSpouse||[];
      if(t.spouse)t.wasSpouse.push(t.spouse);
      if(oldSp)oldSp.spouse=null;         /* 亡故者不再占着配偶位 */
    }
    S.stones-=c.cost;
    const sp=newPerson({name:c.name,gen:t.gen,birth:S.year-rnd(17,24),talent:c.talent,root:c.root,blood:c.blood,phys:c.phys,realm:rnd(1,4),isSpouse:true});
    sp.spouse=t.id;t.spouse=sp.id;
    S.people.push(sp);
    S.luck+=30;
    S.candMap={};
    log('',t.name+' 与 '+c.src.p+'之女 '+c.name+' 成亲，得'+c.phys+'血脉，福缘 +30');
    toast('成亲了。'+c.name+' 的 '+c.phys+' 血脉从此进入陈家');
    render();
  }
  else if(act==='tuomeng'){
    const k=pickTuomeng();
    if(!k||S.luck<200)return;
    S.luck-=200;k.talent=clamp(k.talent+8,1,100);
    log('','托梦于'+k.name+'，天资 +8');toast(k.name+' 天资 +8');render();
  }
  else if(act==='cigen'){
    const k=pickCigen();
    if(!k||S.luck<800)return;
    S.luck-=800;k.root='单灵根';
    log('','系统赐福，'+k.name+' 灵根改易为单灵根');toast(k.name+' 凝成单灵根');render();
  }
  else if(act==='ximai'){
    const k=pickXimai();
    if(!k||S.luck<1200)return;
    S.luck-=1200;
    S.ximaiN=(S.ximaiN||0)+1;
    const up=['凡体','灵体','道体','圣体','仙体'];
    const i=up.indexOf(k.phys);
    if(i>=0&&i<up.length-1)k.phys=up[i+1];
    else k.talent=clamp(k.talent+10,1,100);
    log('','洗髓伐骨，'+k.name+' 晋升'+k.phys);toast(k.name+' '+phOf(k).d);render();
  }
  else if(act==='secl'){
    if(S.secl||S.travel)return;
    const n=+el.dataset.n||3;
    S.secl=n;
    log('',(head()?head().name:'家主')+' 入静室闭关，预定 '+n+' 年');
    toast('闭关 '+n+' 年');render();
  }
  else if(act==='seclout'){
    if(!S.secl)return;
    S.secl=0;
    log('',(head()?head().name:'家主')+' 提前出关');
    toast('已出关');render();
  }
  else if(act==='beastfeed'){
    const i=+el.dataset.i;
    if(feedBeast(i)){const b=S.beasts[i];log('',b.n+' 吞下药材，养至 '+b.lv+' 级');toast(b.n+' '+b.lv+' 级');}
    render();
  }
  else if(act==='beaston'){
    S.beastOn=+el.dataset.i||0;render();
  }
  else if(act==='jailask'){
    const i=+el.dataset.i, x=(S.jail||[])[i];
    if(!x)return;
    const c=6+x.lv, st=20+x.lv*12;
    S.contrib+=c;S.stones+=st;
    S.jail.splice(i,1);
    log('','拷问 '+x.n+'，得口供与藏银，贡献 +'+c+'、灵石 +'+st);
    toast('贡献 +'+c+'　灵石 +'+st);render();
  }
  else if(act==='jailfree'){
    const i=+el.dataset.i, x=(S.jail||[])[i];
    if(!x)return;
    S.jail.splice(i,1);S.rep=Math.min(100,S.rep+2);
    log('','放走 '+x.n+'，江湖上多了一句陈家的好话，声望 +2');
    render();
  }
  else if(act==='ind'){
    const k=el.dataset.k, lv=indLv(k), ix=IND.find(x=>x.k===k);
    if(!ix)return;
    const max=ix.max;
    if(lv>=max)return;
    if(ix.need!==undefined&&S.temple<ix.need){toast('需祠堂 '+ix.need+' 级');return;}
    const c=indCost(k);
    if(S.stones<c)return;
    S.stones-=c;
    if(k==='shop')S.shop++; else S.ind[k]=lv+1;
    const nm=IND.find(x=>x.k===k).n;
    log('',nm+'扩至 '+(lv+1)+' 级');
    toast(nm+' '+(lv+1)+' 级');render();
  }
  else if(act==='deco'){
    const k=el.dataset.k, d=DECOS.find(x=>x.k===k);
    if(!d||hasDeco(k)||S.stones<d.cost)return;
    S.stones-=d.cost;S.deco[k]=1;
    log('','祠堂置'+d.n+'，'+d.d);toast(d.n+' 已置');render();
  }
  else if(act==='temple'){
    if(S.temple>=12)return;
    const c=800*(S.temple+1);
    if(S.stones<c)return;
    S.stones-=c;S.temple++;
    log('','重修祠堂至 '+S.temple+' 级，子女血脉 +'+(S.temple*2));toast('祠堂 '+S.temple+' 级');render();
  }
  else if(act==='promote'){promote();render();}
  else if(act==='awon'){
    if(!S.autoMarry)S.autoMarry={on:0,budget:0,prefer:'apt'};
    S.autoMarry.on=S.autoMarry.on?0:1;
    toast(S.autoMarry.on?'自动议亲 开':'自动议亲 关');render();
  }
  else if(act==='awbud'){
    if(!S.autoMarry)S.autoMarry={on:1,budget:0,prefer:'apt'};
    S.autoMarry.budget=+el.dataset.v||0;render();
  }
  else if(act==='awpref'){
    if(!S.autoMarry)S.autoMarry={on:1,budget:0,prefer:'apt'};
    S.autoMarry.prefer=el.dataset.v||'apt';render();
  }
  else if(act==='heirpick'){
    const r=pickHeir();
    if(r==='has')toast('已有世子');
    else if(r==='nobody')toast('族中无人可立');
    else toast('立'+r+'为世子');
    render();
  }
  else if(act==='heirdrop'){
    const r=dropHeir();
    if(r==='none')toast('尚未立世子');
    else toast('世子已废，声望 -3');
    render();
  }
  else if(act==='shen'){
    const r=useShen(el.dataset.k);
    if(r==='lock')toast('族望不足，未开此神通');
    else if(r==='cool')toast('此神通尚在冷却');
    else if(r!=='none')toast('神通用毕：'+r);
    render();
  }
  else if(act==='loan'){
    const r=loanTake(el.dataset.n);
    if(r==='full')toast('已借两笔，先还一笔');
    else if(r!=='none')toast('借得 '+r+' 灵石');
    render();
  }
  else if(act==='repay'){
    const r=loanRepay(+el.dataset.i);
    if(r==='poor')toast('灵石不够还本息');
    else if(r!=='none')toast('还清 '+r+' 灵石');
    render();
  }
  else if(act==='inv'){
    const r=invTake(el.dataset.n);
    if(r==='poor')toast('灵石不够放贷');
    else toast('放贷 '+r+' 灵石，三年为期');
    render();
  }
  else if(act==='tax'){
    const r=payTax();
    if(r==='poor')toast('灵石不够完税');
    else toast('完税 '+r+' 灵石，衙门观感见好');
    render();
  }
  else if(act==='office'){
    const r=buyOffice();
    if(r==='own')toast('已有官身');
    else if(r==='poor')toast('灵石不足 2000');
    else toast('捐得散官，终身免役');
    render();
  }
  else if(act==='gear'){
    const r=forgeGear(+el.dataset.t);
    if(r==='mine')toast('矿料不够');
    else if(r==='poor')toast('灵石不够');
    else if(r==='fail')toast('铸废了，矿料尽失');
    else if(r&&r.it)toast('铸成「'+r.it.n+'」'+(r.who?('，付与 '+r.who):'，存入器库'));
    render();
  }
  else if(act==='regear'){
    const n=rebalanceGear();
    toast(n?('已重新分给 '+n+' 人'):'无人可持器');
    render();
  }
  else if(act==='tripgo'){
    const r=sendTrip(el.dataset.kind);
    if(r==='full')toast('在外的人已够多，先等他们回来');
    else if(r==='cold')toast('该门好感不足 20，不肯收人');
    else if(r==='nobody')toast('族中无人可遣');
    else if(r&&r.name)toast('遣'+r.name+'往'+r.fac+r.kind);
    render();
  }
  else if(act==='tripsel'){S.tripFac=el.dataset.k;render();}
  else if(act==='plant'){
    const r=plantCrop(el.dataset.k);
    if(r==='busy')toast('灵田里还有一季没收');
    else if(r==='noind')toast('药圃需 2 级才能开灵田');
    else toast('下种：'+r);
    render();
  }
  else if(act==='own'){
    const r=craftOwn(el.dataset.k);
    if(r==='own')toast('此篇已悟');
    else if(r==='page')toast('残页不够');
    else if(r==='poor')toast('灵石不够参悟');
    else toast('自创《'+r+'》');
    render();
  }
  else if(act==='bride'){
    const r=sendBride(el.dataset.k);
    if(r==='cold')toast('好感不足 40，对方不肯纳');
    else if(r==='nobody')toast('族中无合适婚配之人');
    else toast('送'+r.name+'入'+r.fac+'，得聘礼 '+r.stone);
    render();
  }
  else if(act==='policy'){
    const r=setPolicy(el.dataset.k);
    if(r==='same')toast('已是此训');
    else if(r==='cool')toast('家训方定，十年内不得再改');
    else if(r==='poor')toast('灵石不够改换门风');
    else toast('立家训：'+r+'，祠堂上下称善');
    render();
  }
  else if(act==='guesthire'){
    const r=hireGuest();
    if(r==='full')toast('客舍已满，先扩建祠堂');
    else if(r==='poor')toast('灵石不够下聘');
    else if(r&&r.n)toast('客卿'+r.n+'入馆');
    render();
  }
  else if(act==='guestfire'){
    if(dismissGuest(+el.dataset.i))toast('客卿去矣');
    render();
  }
  else if(act==='tower'){challengeTower();render();}
  else if(act==='rank'){
    const r=upRank();
    if(r==='nosect')toast('先拜入宗门');
    else if(r==='max')toast('已至长老，宗门之内再无可升');
    else if(r==='realm')toast('境界不足，宗门不肯抬位');
    else if(r==='rep')toast('声望不足，宗门不认');
    else if(r==='poor')toast('贡献不足');
    else toast('升为 '+r);
    render();
  }
  else if(act==='breed'){
    const r=breedBeast();
    if(r==='done')toast('今年已配过种');
    else if(r==='full')toast('灵兽栏已满，先扩建祠堂');
    else if(r==='few')toast('需两只三级以上灵兽');
    else if(r==='poor')toast('灵石 300 或药材 30 不足');
    else if(r&&r.n)toast('得幼兽「'+r.n+'」'+r.t+' 阶'+(r.breed>1?'·血脉有异':''));
    render();
  }
  else if(act==='tali'){doTali(el.dataset.k);render();}
  else if(act==='taliuse'){useJuTali();render();}
  else if(act==='pupmake'){
    const r=makePuppet();
    if(r===true){log('','傀儡造毕，入驻产业做工');toast('傀儡 +1');}
    else if(r==='fail'){log('','傀儡铸废，矿料折损');toast('傀儡铸废');}
    else if(r==='full')toast('傀儡已满');
    else toast('矿料或灵石不足');
    render();
  }
  else if(act==='pupup'){
    if(upPuppet(+el.dataset.i)){toast('傀儡升一级');}
    render();
  }
  else if(act==='arena'){arena();render();}
  else if(act==='mapsel'){S.mapSel=el.dataset.k;render();}
  else if(act==='gift'){
    const r=giftFaction(el.dataset.k);
    if(r==='poor')toast('灵石不够备礼');
    else toast('拜山得礼，好感 +'+r);
    render();
  }
  else if(act==='trade'){
    const r=tradeFaction(el.dataset.k);
    if(r==='cold')toast('好感不足 20，对方不与你通商');
    else if(r==='poor')toast('灵石不够');
    else toast('换得'+r);
    render();
  }
  else if(act==='trib'){
    const r=tribulate(+el.dataset.id);
    if(r==='none')toast('此人已无法应劫');
    else if(r&&r.txt)toast(r.txt);
    render();
  }
  else if(act==='xuebi'){
    const r=xueMeet();
    if(r==='noxue')toast('先立族学才能开小比');
    else if(r==='done')toast('本年已开过小比');
    else if(r==='poor')toast('灵石不够');
    else if(r==='few')toast('蒙童不足三人');
    else if(r&&r.txt)toast(r.txt);
    render();
  }
  else if(act==='quest'){
    const r=doQuest(el.dataset.k);
    if(r==='nosect')toast('尚未入宗门，领不到差事');
    else if(r==='secl')toast('闭关中，走不开');
    else if(r==='done')toast('今年已领过差事');
    else if(r==='weak')toast('境界不够，宗门不放心把差事交给你');
    else if(r&&r.txt)toast(r.txt);
    render();
  }
  else if(act==='dabi'){
    const r=joinDabi();
    if(r==='nosect')toast('未入宗门，无擂可登');
    else if(r==='closed')toast('大比五年一届，未到年份');
    else if(r==='done')toast('本届已比过');
    else if(r&&r.txt)toast(r.txt);
    render();
  }
  else if(act==='gong'){
    const r=learnGong(el.dataset.k);
    if(r==='nosect')toast('须先拜入宗门，才能进藏经阁');
    else if(r==='own')toast('此功法已悟');
    else if(r==='poor')toast('贡献不足');
    else toast('悟得 '+r);
    render();
  }
  else if(act==='form'){
    const fk=el.dataset.k, fr=buildForm(fk);
    if(fr==='poor')toast('灵石或矿料不够');
    else if(fr==='max')toast('此阵已至 5 级');
    else toast((FORMS.find(function(x){return x.k===fk;})||{}).n+' 布成 '+fr+' 级');
    render();
  }
  else if(act==='xue'){
    const r=buildXue();
    if(r==='poor')toast('灵石不够');
    else if(r==='max')toast('族学已满级');
    else toast('族学扩至 '+r+' 级');
    render();
  }
  else if(act==='recall'){
    const r=recallBranch();
    if(r==='none')toast('没有分家可召');
    else if(r==='full')toast('本族人口已满，先腾人');
    else if(r==='poor')toast('灵石不够');
    else toast(r.name+' 归宗');
    render();
  }
  else if(act==='vein'){    const kk=el.dataset.k;
    if(veinOwn(kk))toast('此处已在陈家名下');
    else if(veinCount()>=veinCap())toast('据点名额已满，先涨声望');
    else veinTake(kk);
    render();
  }
  else if(act==='spar'){sparFaction(el.dataset.k);render();}
  else if(act==='sr'){
    const r=exploreRealm(el.dataset.k);
    if(r==='wait')toast('这处秘境才封上，歇几年再探');
    else if(r==='nobody')toast('族中无 16 岁以上可派之人');
    else if(r&&r.txt)toast(r.txt);
    render();
  }
  else if(act==='bid'){
    const r=bidAuction(+el.dataset.i);
    if(r==='closed')toast('本届已散场，等下个十年');
    else if(r==='sold')toast('此物已落槌');
    else if(r==='poor')toast('灵石不够举牌');
    else if(r&&r.ok)toast('落槌！花 '+r.cost+' 灵石'+(r.extra?('，'+r.extra):''));
    else toast('被人抢了，白付一成定金');
    render();
  }
  else if(act==='war'){
    if(favOf(el.dataset.k)>=70)toast('好感尚可，族人劝你先别动刀兵');
    else {warFaction(el.dataset.k);render();}
  }
  else if(act==='fmarry'){
    const r=marryFaction(el.dataset.k);
    if(r==='cold')toast('好感不足 60，对方不肯结亲');
    else if(r==='poor')toast('聘礼不足 800');
    else if(r==='nobody')toast('族中无合适婚配之人');
    else if(r==='married')toast('此人已有配偶');
    else toast('结亲：'+r.name+'（'+r.phys+(giftOf(r)?('·'+giftOf(r).n):'')+'）');
    render();
  }
  else if(act==='btpick'){
    if(!BT||BT.phase!=='pick')return;
    const id=+el.dataset.id, i=BT.pick.indexOf(id);
    if(i>=0)BT.pick.splice(i,1);
    else if(BT.pick.length<(BT.max||3))BT.pick.push(id);
    else {toast('最多 '+(BT.max||3)+' 人上阵');return;}
    paintBattle();
  }
  else if(act==='btgo'){btGo();}
  else if(act==='btspeed'){if(BT){BT.spd=BT.spd>1?1:3;paintBattle();}}
  else if(act==='btdrug'){
    const me=BT&&BT.phase==='fight'?curMe():null;
    if(BT&&BT.useDrug>0&&S.herb>=5&&me&&me.hp<me.maxhp){
      S.herb-=5;BT.useDrug--;const h=Math.round(me.maxhp*0.3);
      me.hp=Math.min(me.maxhp,me.hp+h);
      bpush('◇ 给 '+me.name+' 服下一枚丹药，气息回转 '+h);paintBattle();
    }
  }
  else if(act==='btclose'){
    const L=document.getElementById('btLayer');if(L)L.remove();BT=null;render();
  }
  else if(act==='pill'){doPill(el.dataset.k);render();}
  else if(act==='autopill'){
    const k=el.dataset.k;S.auto[k]=S.auto[k]?0:1;render();
  }
  else if(act==='sellall'){
    let c=0,st=0,n=0;
    Object.keys(S.pills).forEach(k=>{
      const v=PILLSELL[k]||[6,40], q=S.pills[k]||0;
      if(q){c+=v[0]*q;st+=v[1]*q;n+=q;S.pills[k]=0;}
    });
    if(!n)return;
    S.contrib+=c;S.stones+=st;
    log('',n+' 枚丹药上缴宗门，得贡献 '+c+'、灵石 '+st);
    toast('上缴 '+n+' 枚，贡献 +'+c);render();
  }
  else if(act==='sellherb'){
    if(S.herb<50)return;
    S.herb-=50;S.contrib+=10;S.stones+=60;
    log('','药材 50 上缴宗门药库，得贡献 10、灵石 60');toast('贡献 +8');render();
  }
  else if(act==='sellmine'){
    if(S.mine<20)return;
    S.mine-=20;S.contrib+=6;S.stones+=60;
    log('','矿料 20 上缴宗门器库，得贡献 6、灵石 60');toast('贡献 +6');render();
  }
  else if(act==='post'){
    const k=el.dataset.k, po=POSTS.find(x=>x.k===k), lv=S.posts[k]||0;
    if(!po||lv>=5)return;
    const c=po.cost[lv];
    if(S.contrib<c)return;
    S.contrib-=c;S.posts[k]=lv+1;
    log('','以贡献 '+c+' 换取'+po.n+' '+S.posts[k]+' 级');
    toast(po.n+' 升至 '+S.posts[k]+' 级');render();
  }
  else if(act==='exch'){
    const k=el.dataset.k, e=EXCH.find(x=>x.k===k);
    if(!e||S.contrib<e.c)return;
    S.contrib-=e.c;
    if(k==='herb'){S.herb+=40;toast('药材 +40');}
    else if(k==='mine'){S.mine+=6;toast('矿料 +6');}
    else if(k==='stone'){S.stones+=300;toast('灵石 +300');}
    else if(k==='exp'){const h=head();if(h)h.exp+=150;toast('家主修为 +150');}
    else{const f=FATES[rnd(0,FATES.length-1)];addFate(f.k,1);toast(f.n+' +1');}
    log('','以贡献 '+e.c+' 在贡献坊'+e.n);
    render();
  }
  else if(act==='forge'){doForge(el.dataset.k);render();}
  else if(act==='travel'){startTravel(+el.dataset.i);render();}
  else if(act==='restart'){
    localStorage.removeItem(KEY);fresh();S.tab='home';render();
  }
  }catch(err){console.error(err);toast('这一步出了岔子，已跳过');}
});

/* ================= 启动 ================= */
if(!load()){fresh();}
render();

