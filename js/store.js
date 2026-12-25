// Spielstand: bleibt nur auf diesem Gerät (localStorage)
const KEY='lumi.v1';
const kid=(animal,max,show,flash,draw)=>({name:'',animal,max,show,flash,draw,say:true,limit:15,used:0,last:0,stickers:[],log:{}});
const fresh=()=>({asked:false,music:true,sfx:true,kids:[kid('hase',3,'augen',3,false),kid('fuchs',6,'ziffer',1.5,true)]});
let data=fresh();
try{const d=JSON.parse(localStorage.getItem(KEY));if(d?.kids?.length===2){const f=fresh();data={...f,...d,kids:d.kids.map((k,i)=>({...f.kids[i],...k}))}}}catch{}
export const state=data;
export const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(state))}catch{}};
/* Namen sind freie Eingaben: vor dem Einsetzen in HTML immer durch esc() */
export const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
export const kidId=k=>'kid'+state.kids.indexOf(k);
/* Lernstand: pro Fähigkeit und Zahl die letzten sechs ersten Versuche */
export const note=(k,skill,n,ok)=>{const l=((k.log[skill]??={})[n]??=[]);l.push(ok?1:0);if(l.length>6)l.shift();save()};
export const level=(k,skill,n)=>{const l=k.log[skill]?.[n]||[];if(!l.length)return 0;const r=l.reduce((a,b)=>a+b,0)/l.length;return l.length>=3&&r>=.8?3:r>=.5?2:1};
/* Spielzeit je Kind; nach einer Stunde Pause ist Lumi wieder ausgeschlafen */
const PAUSE=36e5;
export const playTick=(k,sec)=>{const now=Date.now();if(now-k.last>PAUSE)k.used=0;k.used+=sec;k.last=now;save()};
export const tired=k=>k.limit>0&&Date.now()-k.last<PAUSE&&k.used>=k.limit*60;
export const wake=k=>{k.used=0;save()};
