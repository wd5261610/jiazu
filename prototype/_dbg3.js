const fs=require('fs');const code=fs.readFileSync('_extract.js','utf8');
const el=()=>({innerHTML:'',style:{},classList:{add(){},remove(){}},appendChild(){},addEventListener(){},querySelectorAll:()=>[]});
global.document={getElementById:()=>el(),addEventListener:()=>{},querySelectorAll:()=>[],createElement:()=>el(),body:{appendChild(){}}};
global.window={scrollTo:()=>{}};let store={};global.localStorage={getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=v},removeItem:k=>{delete store[k]}};
process.on('uncaughtException',e=>{});
new Function(code+`
fresh();
for(let i=0;i<400;i++){ if(S.dead)break; tick(); if(M){const o=M.opts[0];M=null;o.fn();} }
const gmap={};
S.people.filter(p=>/^陈/.test(p.name)).forEach(p=>{ gmap[p.gen]=gmap[p.gen]||{}; const m=p.name[1]; (gmap[p.gen][m]=gmap[p.gen][m]||[]).push(p.name+'(生'+p.birth+')'); });
Object.keys(gmap).forEach(g=>{ const ks=Object.keys(gmap[g]); if(ks.length>1){ console.log('第'+g+'代'); ks.forEach(k=>console.log('  '+k+': '+gmap[g][k].slice(0,6).join(' '))); } });
`)();
