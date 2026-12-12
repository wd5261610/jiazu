const fs=require('fs');const code=fs.readFileSync('_extract.js','utf8');
const el=()=>({innerHTML:'',style:{},classList:{add(){},remove(){}},appendChild(){},addEventListener(){},querySelectorAll:()=>[]});
global.document={getElementById:()=>el(),addEventListener:()=>{},querySelectorAll:()=>[],createElement:()=>el(),body:{appendChild(){}}};
global.window={scrollTo:()=>{}};let store={};global.localStorage={getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=v},removeItem:k=>{delete store[k]}};
new Function(code+`
fresh();
for(let i=0;i<120;i++){ if(S.dead)break; tick(); if(M){const o=M.opts[0];M=null;o.fn();} }
[2,3,4].forEach(g=>{
  const ps=S.people.filter(p=>p.gen===g&&/^陈/.test(p.name)).slice(0,8);
  console.log('第'+g+'代', ps.map(p=>p.name+'(生'+p.birth+'/'+p.gen+')').join(' '));
});
console.log('GENZI例 陈守拙 gen', S.people[0].gen);
`)();
