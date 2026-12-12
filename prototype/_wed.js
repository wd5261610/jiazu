const fs=require('fs');const code=fs.readFileSync('_extract.js','utf8');
const el=()=>({innerHTML:'',style:{},classList:{add(){},remove(){}},appendChild(){},addEventListener(){},querySelectorAll:()=>[]});
global.document={getElementById:()=>el(),addEventListener:()=>{},querySelectorAll:()=>[],createElement:()=>el(),body:{appendChild(){}}};
global.window={scrollTo:()=>{}};let st={};global.localStorage={getItem:k=>k in st?st[k]:null,setItem:(k,v)=>{st[k]=v},removeItem:k=>{delete st[k]}};
process.on('uncaughtException',e=>{});
new Function(code+`
fresh();for(let i=0;i<40;i++){tick();if(M){M=null;}}
S.stones=5000;S.autoMarry={on:1,budget:800,prefer:'apt'};
const cand=S.people.filter(p=>p.alive&&!p.isSpouse&&ageOf(p)>=18&&ageOf(p)<=fertMax(p));
console.log('符合年龄未婚', cand.length);
S.people.forEach(p=>{if(p.alive&&!p.isSpouse){const sp=p.spouse?byId(p.spouse):null;if(sp&&sp.alive){p.spouse=null;sp.spouse=null;}}});
console.log('清空配偶后 可议亲', S.people.filter(p=>p.alive&&!p.isSpouse&&canMarry(p)&&ageOf(p)>=18&&ageOf(p)<=fertMax(p)).length);
const before=S.stones, n=autoWed();
console.log('撮合', n, '对，花费', before-S.stones);
const cs=genCands();console.log('候选示例', cs.map(c=>c.src.p+'/'+c.cost).join(' '));
`)();
