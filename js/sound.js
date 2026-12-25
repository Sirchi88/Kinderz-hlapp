// Stimme (Computer oder eigene Aufnahme), Geräusche und Spieluhr-Musik
import{state}from'./store.js';
export const PHRASES={
1:'eins',2:'zwei',3:'drei',4:'vier',5:'fünf',6:'sechs',7:'sieben',8:'acht',9:'neun',10:'zehn',
kid0:'',kid1:'',hi:'Hallo',was:'Was wollen wir spielen?',
blitz:'Würfel-Blitz!',feed:'Fütter Lumi!',hop:'Hüpfpfad!',trace:'Zahlen malen!',finger:'Fingerzahlen!',hear:'Hör mal!',
wuerfeln:'Tippe auf den Würfel!',wieviele:'Wie viele Punkte waren das?',zaehlen:'Schau, wir zählen zusammen.',
ja1:'Ja, genau!',ja2:'Super gemacht!',ja3:'Das stimmt!',
moechte:'Ich möchte',erdbeere1:'eine Erdbeere',erdbeere:'Erdbeeren',karotte1:'eine Karotte',karotte:'Karotten',apfel1:'einen Apfel',apfel:'Äpfel',
wiefinger:'Wie viele Finger siehst du?',sagfinger:'Wie viele Finger siehst du? Sag es laut!',sagzahl:'Welche Zahl ist das? Sag sie laut!',lauter:'Sag es noch einmal, ganz laut!',tippzahl:'Und jetzt tippe auf die Zahl!',sag:'Sag mal:',wo:'Wo ist die',male:'Und jetzt male die',
ichzaehle:'Ich zähle mal:',lecker:'Mmh, lecker!',
wieoft:'Wie oft soll ich hüpfen? Tippe für jeden Hüpfer und drücke dann auf den Haken!',zuviel:'Das waren zu viele Hüpfer.',zuwenig:'Da fehlen noch Hüpfer.',nochstern:'Ein Stern! Du darfst noch einmal würfeln.',bogen:'Hui, der Regenbogen trägt mich weiter!',wer:'Wer hüpft mit?',dran:'Jetzt bist du dran!',da:'Juhu, wir sind da!',
nachfahren:'Fahre die Zahl mit dem Finger nach.',sticker:'Du bekommst einen Sticker!',album:'Das sind deine Sticker.',muede:'Ich bin müde. Bis bald!'};
/* die Namen der Kinder sind eigene, aufnehmbare Bausteine */
export const syncNames=()=>state.kids.forEach((k,i)=>PHRASES['kid'+i]=k.name?k.name+'!':'');syncNames();
let ac,out,musicGain,mute=false;
export const audio=()=>{unlock();return ac};
/* solange Lumi zuhört, schweigt die Musik */
export const quiet=on=>{mute=on;if(musicGain)musicGain.gain.value=on?0:1};
export const unlock=()=>{try{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();out=ac.createGain();out.connect(ac.destination);musicGain=ac.createGain();musicGain.connect(ac.destination);setInterval(music,400)}if(ac.state!=='running')ac.resume()}catch{}};
/* ---- eigene Aufnahmen in IndexedDB ---- */
const db=new Promise(r=>{try{const q=indexedDB.open('lumi-stimme',1);q.onupgradeneeded=()=>q.result.createObjectStore('ton');q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)}catch{r(null)}});
const ask=async(mode,f)=>{const d=await db;if(!d)throw Error('Kein Speicher');return new Promise((r,j)=>{const t=d.transaction('ton',mode),q=f(t.objectStore('ton'));t.oncomplete=()=>r(q.result);t.onerror=t.onabort=()=>j(t.error)})};
export const recorded=new Set();
export const ready=ask('readonly',s=>s.getAllKeys()).then(k=>k.forEach(x=>recorded.add(String(x)))).catch(()=>{});
const cache={};
export const storeClip=async(id,blob)=>{const b=await blob.arrayBuffer();await ask('readwrite',s=>s.put({b,type:blob.type},String(id)));delete cache[id];recorded.add(String(id))};
export const dropClip=async id=>{await ask('readwrite',s=>s.delete(String(id)));delete cache[id];recorded.delete(String(id))};
const clip=async id=>cache[id]??=await ac.decodeAudioData((await ask('readonly',s=>s.get(String(id)))).b.slice(0));
/* ---- sprechen ---- */
let turn=0,node,keep;
const pause=ms=>new Promise(r=>setTimeout(r,ms));
export const hush=()=>{turn++;try{speechSynthesis.cancel()}catch{}try{node?.stop()}catch{}node=null};
const tts=text=>new Promise(r=>{const limit=setTimeout(r,900+text.length*95);const done=()=>{clearTimeout(limit);r()};try{const u=keep=new SpeechSynthesisUtterance(text);u.lang='de-DE';u.rate=.92;u.pitch=1.2;const v=speechSynthesis.getVoices().filter(v=>v.lang.replace('_','-').startsWith('de'));u.voice=v.find(x=>/premium|enhanced|erweitert/i.test(x.name))||v.find(x=>x.default)||v[0]||null;u.onend=done;u.onerror=()=>{};speechSynthesis.speak(u)}catch{}});
const playClip=async id=>{const b=await clip(id);await new Promise(r=>{node=ac.createBufferSource();node.buffer=b;node.connect(out);node.onended=r;node.start();setTimeout(r,b.duration*1000+300)})};
/* say('moechte',4,'apfel') – ohne Aufnahmen als ganzer Satz, sonst Stück für Stück */
export const say=async(...all)=>{const ids=all.filter(i=>PHRASES[i]);hush();const my=turn;await pause(40);if(my!==turn)return;const has=ids.some(i=>recorded.has(String(i)));if(!has||!ac)return tts(ids.map(i=>PHRASES[i]).join(' ')+(ids[0]==='wo'?'?':''));for(const i of ids){if(my!==turn)return;try{if(recorded.has(String(i)))await playClip(i);else await tts(PHRASES[i])}catch{await tts(PHRASES[i])}}};
/* ---- Geräusche ---- */
const tone=(f,t,d,v=.16,type='sine',to=f,dest=out)=>{const o=ac.createOscillator(),g=ac.createGain(),a=ac.currentTime+t;o.type=type;o.frequency.setValueAtTime(f,a);o.frequency.exponentialRampToValueAtTime(to,a+d);g.gain.setValueAtTime(.0001,a);g.gain.linearRampToValueAtTime(v,a+.012);g.gain.exponentialRampToValueAtTime(.0001,a+d);o.connect(g).connect(dest);o.start(a);o.stop(a+d+.05)};
const FX={tap:()=>tone(520,0,.09,.1,'triangle',700),hop:()=>tone(300,0,.22,.14,'sine',720),roll:()=>{for(let i=0;i<7;i++)tone(170+Math.random()*130,i*.11,.05,.18,'triangle',90)},good:()=>[523,659,784,1047].forEach((f,i)=>tone(f,i*.09,.4,.11,'triangle')),oops:()=>{tone(330,0,.2,.08,'sine',290);tone(290,.16,.26,.08,'sine',262)},munch:()=>[0,.09].forEach(t=>tone(210,t,.06,.16,'square',110)),puff:()=>tone(620,0,.3,.07,'sine',210),win:()=>[523,659,784,1047,1319,1047,1319].forEach((f,i)=>tone(f,i*.12,.5,.1,'triangle'))};
export const fx=n=>{if(ac&&state.sfx)try{FX[n]()}catch{}};
/* ---- Spieluhr: ruhige Pentatonik, spielt nur, wenn die Seite sichtbar ist ---- */
const SONG=[0,2,4,2,3,1,2,null,4,5,3,4,2,1,0,null,2,3,5,4,3,2,1,null,0,1,3,2,1,2,0,null],SCALE=[392,440,523,587,659,784],BASS=[131,110,147,98];let next=0,step=0;
function music(){if(!ac||ac.state!=='running'||document.hidden||!state.music){next=0;return}musicGain.gain.value=mute?0:1;if(!next||next<ac.currentTime)next=ac.currentTime+.1;while(next<ac.currentTime+.9){const t=next-ac.currentTime,n=SONG[step%32];if(n!=null)tone(SCALE[n],t,1.1,.022,'sine',SCALE[n],musicGain);if(step%8===0)tone(BASS[step/8%4],t,2.6,.03,'sine',BASS[step/8%4],musicGain);step++;next+=.42}}
