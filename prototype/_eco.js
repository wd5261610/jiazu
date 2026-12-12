const fs=require('fs');const code=fs.readFileSync('_extract.js','utf8');
const el=()=>({innerHTML:'',style:{},classList:{add(){},remove(){}},appendChild(){},addEventListener(){},querySelectorAll:()=>[]});
global.document={getElementById:()=>el(),addEventListener:()=>{},querySelectorAll:()=>[],createElement:()=>el(),body:{appendChild(){}}};
global.window={scrollTo:()=>{}};let st={};global.localStorage={getItem:k=>k in st?st[k]:null,setItem:(k,v)=>{st[k]=v},removeItem:k=>{delete st[k]}};
process.on('uncaughtException',e=>console.log('ERR',e.message));
new Function(code+`
fresh();
for(let i=0;i<120;i++){
  tick();
  if(M){M=null;}
  if(i%10===9){const E=earnBreak();console.log('年'+(i+1)+' 石'+S.stones+' 净'+E.total+' (底'+E.base+' 米'+E.shop+' 声望'+E.rep+' 务工'+E.labor+' 养人-'+E.cost+' 维护-'+E.upkeep+') 人'+S.people.filter(p=>p.alive).length);}
}
`)();
