const fs = require('fs');
const code = fs.readFileSync('I:/game/prototype/_extract.js', 'utf8');
const el = () => ({
  innerHTML: '', textContent: '', style: {}, dataset: {},
  classList: { add() {}, remove() {} }, appendChild() {}, addEventListener() {}, remove() {},
  querySelectorAll: () => [], setAttribute() {}
});
global.document = {
  getElementById: () => el(),
  addEventListener: (t, fn) => { if (t === 'click') globalThis.__handler = fn; },
  querySelectorAll: () => [], querySelector: () => el(), createElement: () => el(),
  body: { appendChild() {}, classList: { add() {}, remove() {} } }
};
global.window = { scrollTo: () => {} };
let store = {};
global.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = v; }, removeItem: k => { delete store[k]; } };
global.setTimeout = () => 0;
global.clearTimeout = () => {};

const harness = `
fresh();S.stones=5000;S.rep=60;
const h=head();
console.log('未至渡劫期应劫:', tribulate(h.id));
h.realm=31; h.phys='凡体'; h.talent=90;
console.log('每道雷存活率', tribChance(h).toFixed(2), '天劫强度', tribStorm(), '战力', tribPower(h), '气血', bst(h).hp, '防', bst(h).def);
/* 1. 弱势必死：低资质强渡 */
let died=0, flew=0;
for(let i=0;i<60;i++){
  S.people.forEach(function(p){p.alive=true;});
  const p=S.people[0]; p.realm=31; p.talent=30; p.blood=5; p.root='五灵根'; p.phys='凡体'; p.alive=true; p.ascended=false;
  S.headId=p.id;
  const r=tribulate(p.id);
  if(r.ok)flew++; else died++;
  if(S.dead)break;
}
console.log('低资质 60 次渡劫：飞升', flew, '身死', died, '家族仍存', !S.dead);

/* 2. 高资质/装备更易成功 */
fresh();S.rep=0;S.stones=0;
const q=S.people[0]; q.realm=31;q.talent=95;q.blood=95;q.root='单灵根';q.phys='仙灵体';
S.relics={jia:1};S.forms={jin:5};
let ok2=0;
for(let i=0;i<60;i++){ const p=S.people[0]; p.alive=true;p.ascended=false;p.realm=31;p.talent=95;p.blood=95;p.root='单灵根';p.phys='仙灵体'; S.headId=p.id; const r=tribulate(p.id); if(r.ok)ok2++; }
console.log('高资质+护甲+5级金刚阵 60 次：飞升', ok2);

/* 3. 飞升后：加成、族谱归类、家主传位 */
fresh();S.rep=50;S.stones=100;
const w=S.people[0]; w.realm=31;w.talent=99;w.blood=99;w.root='单灵根';w.phys='仙灵体';
S.relics={jia:1};S.forms={jin:5};
const before=kOf(S.people[1]);
let r3=null;
for(let i=0;i<40;i++){ w.alive=true;w.ascended=false;w.realm=31;S.headId=w.id; r3=tribulate(w.id); if(r3.ok)break; }
console.log('飞升结果:', r3.txt, '飞升数', S.ascendN, '全族修炼×', (1+0.03*S.ascendN).toFixed(2));
const after=kOf(S.people[1]);
console.log('kOf 变化', before.toFixed(3), '→', after.toFixed(3));
console.log('家主已换:', S.headId!==w.id, '新家主', head()&&head().name, '亡者占配偶位', S.people.filter(p=>!p.alive&&p.spouse&&byId(p.spouse)&&byId(p.spouse).alive).length);
S.tab='people'; let hh='';
try{ hh=viewPeople(); }catch(e){ hh='ERR '+e.message; }
console.log('族谱含飞升:', hh.indexOf('飞升于')>0 || hh.indexOf('飞升 '+S.ascendN)>0);
S.tab='dao';
let dh='';
try{ dh=viewDao(); }catch(e){ dh='ERR '+e.message; }
console.log('道页含天劫:', dh.indexOf('天劫 · 飞升')>0, '长度', dh.length);
/* 4. 存档 */
const s=JSON.stringify(S);S=JSON.parse(s);ensureS();
console.log('读档后 ascendN', S.ascendN, '地图/道页渲染', (function(){try{viewMap();viewDao();return true;}catch(e){return 'ERR '+e.message;}})());
delete S.ascendN; ensureS(); console.log('老档补 ascendN:', S.ascendN);
`;
new Function(code + harness)();
