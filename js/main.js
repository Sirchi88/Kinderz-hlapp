// Ablauf: Start, Auswahl, Spiele, Sticker, Müdigkeit
import{initWorld,world as w,V}from'./world.js';
import*as games from'./games.js';
import{state,save,playTick,tired,esc,kidId}from'./store.js';
import{STICKERS,art,cards,icon,nameOf}from'./art.js';
import{say,hush,fx,unlock,ready,syncNames,audio,quiet}from'./sound.js';
import{listen,stopListening,features,judge,model,earReady}from'./ear.js';
import{openParent}from'./parent.js';
const $=q=>document.querySelector(q),ui=$('#ui'),NAMES={blitz:'Würfel-Blitz',finger:'Fingerzahlen',hear:'Hör mal!',feed:'Fütter Lumi',hop:'Hüpfpfad',trace:'Zahlen malen'};
let micOff=false,gen=0,kid=null,bubbleAt=null,touched=0;
const live=p=>{const my=gen;return new Promise((r,j)=>p.then(v=>my===gen&&r(v),e=>my===gen&&j(e)))};
const reset=()=>{gen++;hush();stopListening();quiet(false);w.clear();bubbleAt=null;w.pal.g.visible=false;w.lumi.sleep=0;w.lumi.g.visible=true;w.focus=null;ui.onclick=null;num()};
const num=n=>{const e=$('#num');e.textContent=n??'';e.classList.remove('go');if(n!=null){void e.offsetWidth;e.classList.add('go')}};
const on=(q,f)=>ui.querySelectorAll(q).forEach(b=>b.onclick=()=>{fx('tap');f(b.dataset)});
const gate=()=>`<button class="rb gate" aria-label="Elternbereich, zwei Sekunden gedrückt halten"><i></i>${icon.gear}<span>Eltern: halten</span></button>`;
const hold=(sel,f)=>{const b=ui.querySelector(sel);if(!b)return;let t;const stop=()=>{clearTimeout(t);b.classList.remove('on')},go=()=>{stop();void b.offsetWidth;b.classList.add('on');t=setTimeout(()=>{stop();f()},1800)};b.onpointerdown=go;b.onpointerup=b.onpointerleave=b.onpointercancel=stop;b.onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&!e.repeat)go()};b.onkeyup=stop;b.oncontextmenu=e=>e.preventDefault()};
const parents=back=>{reset();openParent(ui,back)};

/* erster Start: Namen eintragen, sie bleiben nur auf diesem Gerät */
const names=()=>{reset();kid=null;w.cut('start');w.lumi.size=1.12;w.lumi.home=V(0,.04,.5);
 ui.innerHTML=`<form class="names"><h1>Wer spielt mit?</h1><div>${state.kids.map((k,i)=>`<label>${art(k.animal)}<input id="name${i}" value="${esc(k.name)}" placeholder="Name" aria-label="Name von Kind ${i+1}" maxlength="14" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="${i?'done':'next'}"></label>`).join('')}</div><button class="go">Los geht’s</button><p>Die Namen bleiben nur auf diesem Gerät. Ändern kannst du sie im Elternbereich.</p></form>`;
 ui.querySelector('form').onsubmit=e=>{e.preventDefault();const a=$('#name0'),b=$('#name1');if(document.activeElement===a&&a.value.trim()&&!b.value.trim()&&!e.submitter?.matches(':active'))return b.focus();state.kids.forEach((k,i)=>k.name=$('#name'+i).value.trim());state.asked=true;save();syncNames();document.activeElement?.blur();scrollTo(0,0);fx('good');start()}};
const start=()=>{if(!state.asked)return names();reset();kid=null;w.cut('start');w.lumi.size=1.12;w.lumi.home=V(0,.04,.5);
 ui.innerHTML=`<div class="top"><span></span>${gate()}</div><div class="who"><h1>Lumis Wolkenreich</h1><div>${state.kids.map((k,i)=>`<button data-i="${i}" aria-label="${esc(k.name)||nameOf(k.animal)}">${art(k.animal)}${k.name?`<b>${esc(k.name)}</b>`:''}</button>`).join('')}</div></div>`;
 on('.who button',d=>{kid=state.kids[d.i];home(true)});hold('.gate',()=>parents(start))};
const home=hello=>{if(tired(kid))return sleep();reset();w.cut('home');w.lumi.size=1.2;w.lumi.home=V(-1.35,.04,.4);
 ui.innerHTML=`<div class="top"><button class="rb me" aria-label="Anderes Kind">${art(kid.animal)}</button>${gate()}</div><div class="menu">${Object.entries(NAMES).map(([k,t])=>`<button data-g="${k}">${cards[k]}<span>${t}</span></button>`).join('')}<button class="alb" data-g="album">${cards.album}<span>${kid.stickers.length} Sticker</span></button></div>`;
 on('.me',start);on('.menu button',d=>d.g==='album'?album():play(d.g));hold('.gate',()=>parents(()=>kid&&home()));if(hello)w.joy(w.lumi);hello&&kid.name?say('hi',kidId(kid),'was'):say('was')};
const album=()=>{reset();say('album');ui.innerHTML=`<div class="album" role="dialog" aria-label="Stickeralbum"><button class="rb home" aria-label="Zurück">${icon.home}</button><div class="book">${STICKERS.map(s=>`<button data-s="${s}" ${kid.stickers.includes(s)?`aria-label="${nameOf(s)}"`:'disabled class="no" aria-label="Noch nicht gefunden"'}>${art(s)}</button>`).join('')}</div></div>`;on('.home',()=>home());ui.querySelectorAll('.book button').forEach(b=>b.addEventListener('click',()=>{fx('hop');b.classList.remove('hey');void b.offsetWidth;b.classList.add('hey')}))};
const sleep=()=>{reset();w.cut('home');w.lumi.size=1.2;w.lumi.home=V(-1.35,-.52,.4);w.lumi.sleep=1;say('muede');
 ui.innerHTML=`<div class="night"></div><div class="top"><button class="rb me" aria-label="Anderes Kind">${art(kid.animal)}</button>${gate()}</div><div class="zzz"><div>${art('stern')}</div><p>Lumi schläft</p></div>`;on('.me',start);hold('.gate',()=>parents(()=>kid&&home()))};

const play=async name=>{reset();const my=gen,total=games.ROUNDS[name];let done=0,rep=[name],told;
 ui.innerHTML=`<div class="top"><button class="rb home" aria-label="Zurück">${icon.home}</button><div class="prog" aria-label="Fortschritt"></div><button class="rb ear" aria-label="Noch einmal vorlesen">${icon.ear}</button></div><div id="bubble" hidden></div><div id="panel"></div><div id="bot"></div>`;
 const bot=$('#bot'),panel=$('#panel'),bub=$('#bubble'),prog=()=>$('.prog').innerHTML=[...Array(total)].map((_,i)=>`<i class="${i<done?'y':''}">${art('stern')}</i>`).join('');prog();
 on('.home',()=>{g.trash.forEach(m=>m.removeFromParent());home()});on('.ear',()=>say(...rep));
 const g={k:kid,other:state.kids.find(k=>k!==kid),trash:[],live,hush,num,
  say:(...a)=>live(say(...a)),wait:s=>live(new Promise(r=>setTimeout(r,s*1000))),repeat:r=>rep=r,
  bottom:h=>bot.innerHTML=h,lock:()=>bot.querySelectorAll('button').forEach(b=>b.disabled=true),
  step:keep=>{done++;prog();if(!keep)bot.innerHTML=''},panel:h=>{panel.innerHTML=h;return panel},
  tap:(list,any)=>live(new Promise(r=>{const ok=o=>{w.setTap(null);r(o)};w.setTap({targets:()=>list,fn:ok,miss:any?ok:null})})),
  listen:(targets,fn)=>w.setTap({targets,fn}),deaf:()=>w.setTap(null),
  choose:(opts,extra)=>live(new Promise(r=>{const all=[...opts,...(extra?[extra]:[])];bot.innerHTML=all.map((o,i)=>`<button class="${o===extra?'rb':'ans'}" data-i="${i}" aria-label="${o.label}" ${o.off?'disabled':''}>${o.html}</button>`).join('');on('#bot button',d=>r(all[d.i].v))})),
  button:(html,label)=>live(new Promise(r=>{bot.innerHTML=`<button class="ok" aria-label="${label}">${html}</button>`;on('#bot button',()=>r())})),
  roll:()=>live(new Promise(r=>{bot.innerHTML='<button id="roll" aria-label="Würfeln"></button>';$('#roll').onclick=()=>{$('#roll').disabled=true;r()}})),
  ask:(id,opts)=>{w.cut('home');w.lumi.size=1.2;w.lumi.home=V(-1.35,.04,.4);rep=[id];say(id);panel.innerHTML=`<div class="pick">${opts.map((o,i)=>`<button data-i="${i}" aria-label="${o.label}">${o.html}</button>`).join('')}</div>`;return live(new Promise(r=>on('.pick button',d=>{panel.innerHTML='';r(opts[d.i].v)})))},
  /* hört das Kind g.k eine Zahl sagen? Nur, wenn sie vorher vorgesprochen wurde */
  canSay:n=>{const m=model(state.kids.indexOf(g.k));return!micOff&&g.k.say&&m[n]?.length>0&&Object.keys(m).filter(i=>+i<=g.k.max).length>1},
  hear:async(n,head='')=>{const k=g.k,m=model(state.kids.indexOf(k));bot.innerHTML=head+`<div class="mic" role="status" aria-label="Lumi hört zu"><i></i>${icon.mic}</div>`;const ring=bot.querySelector('.mic i');quiet(true);
   const x=await live(listen(audio(),v=>ring.style.transform=`scale(${1+v*.55})`).catch(e=>{console.warn('Mikrofon:',e?.name);micOff=true;return false}));quiet(false);if(x===false)return{off:true};bot.querySelector('.mic')?.classList.add('done');return x?judge(m,features(x,audio().sampleRate),n,k.max):{ok:false,n:null}},
  taps:(head,fn)=>live(new Promise(r=>{let c=0;bot.innerHTML=head+`<button class="ok hopb" aria-label="Hüpfer">${icon.hop}</button><div class="taps" aria-live="polite"></div><button class="ok" id="log" aria-label="Fertig" disabled>${icon.check}</button>`;const t=bot.querySelector('.taps');bot.querySelector('.hopb').onclick=()=>{if(c>=10)return;c++;t.innerHTML='<i></i>'.repeat(c);$('#log').disabled=false;fn(c)};$('#log').onclick=()=>{fx('tap');g.lock();r(c)}})),
  turnOf:k=>{panel.innerHTML=`<div class="turn">${art(k.animal)}${k.name?`<b>${esc(k.name)}</b>`:''}</div>`},
  bubble:(h,at)=>{bub.hidden=!h;bub.innerHTML=h||'';bubbleAt=h?at:null}};
 if(name!=='hop')await g.say(name);if(my!==gen)return;
 try{await games[name](g)}catch(e){console.error(e);if(my===gen)return home()}
 if(my!==gen)return;g.trash.forEach(m=>m.removeFromParent());reward(name)};
const reward=name=>{reset();w.cut('start');w.lumi.size=1.12;w.lumi.home=V(-2,.04,.4);const free=STICKERS.filter(s=>!kid.stickers.includes(s)),s=free.length?free[Math.floor(Math.random()*free.length)]:STICKERS[Math.floor(Math.random()*STICKERS.length)];if(free.length){kid.stickers.push(s);save()}
 fx('win');w.joy(w.lumi,true);w.confetti(w.lumi.home,60);say('sticker');
 ui.innerHTML=`<div class="win"><div class="stick" role="img" aria-label="${nameOf(s)}">${art(s)}</div><div><button data-a="album" aria-label="Stickeralbum">${cards.album}</button><button data-a="again" aria-label="Noch einmal spielen">${cards[name]}</button><button data-a="home" aria-label="Zur Auswahl">${icon.home}</button></div></div>`;
 on('.win button',d=>d.a==='home'||tired(kid)?home():d.a==='album'?album():play(name))};

addEventListener('pointerdown',()=>{unlock();touched=Date.now()},true);addEventListener('touchend',unlock,true);addEventListener('keydown',()=>{unlock();touched=Date.now()},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden){hush();stopListening()}});document.addEventListener('gesturestart',e=>e.preventDefault());
setInterval(()=>{if(kid&&!document.hidden&&Date.now()-touched<6e4&&!tired(kid)&&!$('.parent'))playTick(kid,5)},5000);
try{
 await Promise.race([Promise.all([document.fonts.load('800 60px "Baloo 2"','1'),ready,earReady]),new Promise(r=>setTimeout(r,2500))]).catch(()=>{});
 initWorld();w.onFrame=()=>{if(bubbleAt){const b=$('#bubble'),[x,y]=bubbleAt();if(b)b.style.transform=`translate(${Math.max(8,Math.min(innerWidth-b.offsetWidth-8,x))}px,${Math.max(72,y-b.offsetHeight/2)}px)`}};
 $('#load').remove();start();window.lumiApp={w,state,home:()=>home()};
}catch(e){console.error(e);$('#load').textContent='Lumi konnte nicht starten. Bitte einmal neu laden.'}
