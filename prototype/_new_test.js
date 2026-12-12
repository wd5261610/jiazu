const fs = require('fs');
const code = fs.readFileSync('I:/game/prototype/_extract.js', 'utf8');
const el = () => ({ innerHTML: '', textContent: '', style: {}, classList: { add() {}, remove() {} }, appendChild() {}, addEventListener() {}, remove() {}, querySelectorAll: () => [], setAttribute() {} });
global.document = { getElementById: () => el(), addEventListener: () => {}, querySelectorAll: () => [], querySelector: () => el(), createElement: () => el(), body: { appendChild() {}, classList: { add() {}, remove() {} } } };
global.window = { scrollTo: () => {} };
let store = {};
global.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = v; }, removeItem: k => { delete store[k]; } };
const harness = `
const out=[];
fresh();
for(let i=0;i<60;i++){ if(S.dead)break; tick(); if(M){const o=M.opts[0];M=null;o.fn();} }
// 1. 把族里天资最高的人弄死，看洗髓是否还会选他
const top=S.people.filter(p=>!p.isSpouse).sort((a,b)=>b.talent-a.talent)[0];
bury(top);
const xm=pickXimai();
out.push('洗髓目标: '+xm.name+' alive='+xm.alive+' (死者='+top.name+')');
// 2. 连续 50 次洗髓目标，检查是否出现死者
let bad=0;
for(let i=0;i<50;i++){const k=pickXimai();if(!k.alive)bad++;}
out.push('50 次洗髓取到死者次数: '+bad);
// 3. 闭关
S.secl=0;S.travel=null;
const h0=head(); const e0=h0.exp;
S.secl=3;
tick();
out.push('闭关中 secl='+S.secl+' 家主修为增 '+Math.round(head().exp-e0)+' 突破率加成='+((head().isHead&&S.secl)?0.06:0));
S.secl=1;tick();out.push('闭关结束 secl='+S.secl);
// 4. 灵兽
const b=addBeast();
out.push('获得灵兽: '+(b?b.n+' '+b.t+'阶':'无')+' 战力 '+beastPower(b));
S.herb=200;feedBeast(0);out.push('喂养后等级 '+S.beasts[0].lv);
out.push('随行灵兽助战: hp+'+Math.round(activeBeast().t*22+activeBeast().lv*11)+' atk+'+Math.round(activeBeast().t*3+activeBeast().lv*1.5));
// 5. 地牢
const ok=addJail({name:'王家子弟',lv:8});
out.push('入牢: '+ok+' 人数 '+S.jail.length+' 年入 '+jailIncome());
S.jail.push({n:'魔修',lv:12});
S.jail.push({n:'甲',lv:5});S.jail.push({n:'乙',lv:5});S.jail.push({n:'丙',lv:5});
out.push('容量 '+jailCap()+' 实际 '+S.jail.length);
// 6. 战斗上阵人数
S.rep=60;
const hh=head();
out.push('家主境界 '+hh.realm+' → 可上阵 '+clamp(2+Math.floor(hh.realm/5),3,5)+' 人');
// 7. 老死机制：造一个远超寿元的人
const old=newPerson({gen:1,birth:S.year-9999,alive:true,realm:1});
S.people.push(old);
tick();
out.push('超寿元者是否身故: '+(!old.alive)+' 牌位 '+S.tombs);
out.forEach(l=>console.log(l));
`;
new Function(code + harness)();
