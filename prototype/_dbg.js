const fs=require('fs');const code=fs.readFileSync('_extract.js','utf8');
const el=()=>({innerHTML:'',style:{},classList:{add(){},remove(){}},appendChild(){},addEventListener(){},querySelectorAll:()=>[]});
global.document={getElementById:()=>el(),addEventListener:()=>{},querySelectorAll:()=>[],createElement:()=>el(),body:{appendChild(){}}};
global.window={scrollTo:()=>{}};let store={};global.localStorage={getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=v},removeItem:k=>{delete store[k]}};
new Function(code+`
fresh();
const t={id:1,name:'测',gen:1,birth:0,alive:true,talent:20,root:'五灵根',blood:5,phys:'凡体',realm:9,exp:0,str:20,int:20,children:[]};
console.log('capOf',capOf(t),'apt',aptOf(t),'gate',gateOf(10));
let w=0;for(let i=0;i<300;i++){t.realm=9;t.breakBuf=0;if(tryBreak(t,[]))w++;}
console.log('win',w);
const t2={id:2,name:'测2',gen:1,birth:0,alive:true,talent:20,root:'五灵根',blood:5,phys:'凡体',realm:9,exp:0,str:20,int:20,children:[]};
console.log('noGateCheat');
`)();
