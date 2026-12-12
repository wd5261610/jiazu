const fs=require('fs');const code=fs.readFileSync('_extract.js','utf8');
const el=()=>({innerHTML:'',style:{},classList:{add(){},remove(){}},appendChild(){},addEventListener(){},querySelectorAll:()=>[]});
global.document={getElementById:()=>el(),addEventListener:()=>{},querySelectorAll:()=>[],createElement:()=>el(),body:{appendChild(){}}};
global.window={scrollTo:()=>{}};let st={};global.localStorage={getItem:k=>k in st?st[k]:null,setItem:(k,v)=>{st[k]=v},removeItem:k=>{delete st[k]}};
process.on('uncaughtException',e=>console.log('ERR',e.message));
new Function(code+`
fresh();
console.log('丹坊等级 -> 年产 / 丹方');
for(let lv=0;lv<=15;lv++){S.ind.dan=lv;const r=pillRate();console.log(lv+'级 '+r+'枚 ['+pillPool().map(x=>x[0]).join(',')+']');}
S.ind.dan=8;S.pills={juqi:0,guyuan:0,xuming:0,ximai:0,ning:0};
for(let i=0;i<200;i++){const k=rollPill();S.pills[k]++;}
console.log('8级 200 枚分布',JSON.stringify(S.pills));
console.log('== 议亲 ==');
fresh();for(let i=0;i<40;i++){tick();if(M){M=null;}}
console.log('人',S.people.filter(p=>p.alive).length,'本族',clanLive(),'上限',popCap(),'本年',S.wedY);
S.autoMarry={on:1,budget:800,prefer:'blood'};
const n=autoWed();console.log('血统优选撮合',n,'对');
console.log('已婚',S.people.filter(p=>p.alive&&p.spouse&&!p.isSpouse).length);
`)();
