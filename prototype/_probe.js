const fs=require('fs');let src=fs.readFileSync('_extract.js','utf8');
global.window={};global.document={getElementById:()=>null,addEventListener:()=>{},createElement:()=>({style:{},classList:{add(){}}}) ,querySelectorAll:()=>[],body:{appendChild(){}}};
src=src.replace(/let S=|const S=/,'var S=');
try{eval(src)}catch(e){console.log('EVAL ERR',e.message)}
// 强制初始化
try{S=newGame&&newGame()}catch(e){}
