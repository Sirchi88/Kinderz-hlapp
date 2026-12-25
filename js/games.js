// Die Spiele. "g" ist der Spielkontext aus main.js: nach dem Verlassen löst sich kein await mehr auf.
import{world as w,V}from'./world.js';
import{art,dots,food,icon,split}from'./art.js';
import{note,kidId}from'./store.js';
import{fx}from'./sound.js';
const pick=a=>a[Math.floor(Math.random()*a.length)];
const praise=()=>'ja'+(1+Math.floor(Math.random()*3));
/* gemischter Stapel: jede Zahl kommt dran, nie zweimal hintereinander */
const bag=max=>{let b=[],last;return()=>{if(!b.length)b=[...Array(max)].map((_,i)=>i+1).sort(()=>Math.random()-.5);if(b[0]===last&&b.length>1)b.push(b.shift());return last=b.shift()}};
const face=(n,k)=>k.show==='augen'?`<span class="dd${n>6?' two':''}">${dots(n)}</span>`:`<span class="zf">${n}</span>`;
const options=(n,max)=>{if(max<=3)return[1,2,3].slice(0,max);const lo=Math.max(1,Math.min(max-3,n-Math.floor(Math.random()*4)));return[0,1,2,3].map(i=>lo+i)};
const slow=(g,...ids)=>Promise.all([g.say(...ids),g.wait(.6)]);

export const blitz=async g=>{
 const k=g.k,next=bag(k.max);w.cut('blitz');w.lumi.size=1.12;w.lumi.home=V(-1.45,.04,.35);
 for(let round=0;round<5;round++){
  const n=next(),vs=split(n),two=vs.length>1,ds=w.dice.slice(0,vs.length);
  ds.forEach((d,i)=>{d.g.visible=true;const s=two?1.05:1.45;d.g.scale.setScalar(s);d.g.position.set(two?.72+i*1.55:1.35,two?.78:1,.4);d.hi(0)});if(!two)w.dice[1].g.visible=false;
  g.bottom('');g.repeat(['wuerfeln']);g.say('wuerfeln');
  await g.tap(ds.map(d=>d.g));fx('roll');g.hush();await Promise.all(ds.map((d,i)=>d.roll(vs[i])));
  const cover=on=>Promise.all(ds.map((d,i)=>{const c=w.covers[i],p=d.g.position,s=two?.86:1.12;c.visible=true;c.scale.set(s*1.5,s*2.1,s*1.4);fx('puff');return w.tween(.38,u=>{const v=on?1-w.ease(u):w.ease(u);c.position.set(p.x,p.y+.1+v*6.5,p.z+.75)}).then(()=>{if(!on)c.visible=false})}));
  await g.wait(k.flash);await cover(true);
  let open=false,first=true;const off=new Set();g.repeat(['wieviele']);g.say('wieviele');
  for(;;){
   const a=await g.choose(options(n,k.max).sort((a,b)=>a-b).map(v=>({v,html:face(v,k),label:String(v),off:off.has(v)})),open?null:{v:'eye',html:icon.eye,label:'Noch einmal zeigen'},round+'/'+n);
   if(a==='eye'){g.lock();await cover(false);await g.wait(k.flash);await cover(true);continue}
   if(first){note(k,'blitz',n,a===n);first=false}
   g.lock();if(!open){await cover(false);open=true}
   if(a===n){fx('good');g.num(n);w.joy(w.lumi);await slow(g,praise(),n);break}
   off.add(a);fx('oops');await g.say('zaehlen');let c=0;for(const d of ds){for(let i=1;i<=d.value;i++){d.hi(i);fx('tap');g.num(++c);await slow(g,c)}}await g.wait(.5);ds.forEach(d=>d.hi(0));g.num();
  }
  g.num();g.step()}
};

export const feed=async g=>{
 const k=g.k,next=bag(k.max),kinds=Object.keys(w.FOOD);w.cut('feed');w.lumi.size=1.12;w.lumi.home=V(-1.55,.04,.2);
 for(let round=0;round<5;round++){
  const n=next(),kind=kinds[round%3],wish=n===1?['moechte',kind+'1']:['moechte',n,kind],on=[],pile=[];let first=true,done=false;
  for(let i=0;i<6;i++){const m=w.FOOD[kind]();m.position.set([-.25,.12,.32,-.1,.22,-.32][i],[.12,.18,.1,.2,.02,.05][i],[.22,.3,.05,-.12,-.25,-.05][i]);m.rotation.set(.4,i*1.4,.3);w.basket.add(m);pile.push(m)}g.trash.push(...pile);
  g.bubble(face(n,k)+`<span class="fd">${food(kind)}</span>`,()=>w.screen(w.lumi.g.position.clone().add(V(1.45,2.3,0))));
  g.repeat(wish);g.say(...wish);
  const fly=(m,to,h=.8)=>{const a=m.position.clone();return w.tween(.38,u=>{m.position.lerpVectors(a,to,w.ease(u));m.position.y+=Math.sin(u*Math.PI)*h})};
  const talk=()=>{if(k.show==='augen'&&on.length)g.say(on.length)};
  const add=()=>{if(on.length>=10)return;const m=w.FOOD[kind]();m.scale.setScalar(1.08);m.position.copy(w.basket.position).add(V(0,.4,.2));m.userData.food=1;w.S.add(m);g.trash.push(m);on.push(m);fx('tap');fly(m,w.slot(on.length-1));talk()};
  const back=m=>{on.splice(on.indexOf(m),1);fx('puff');fly(m,w.basket.position.clone().add(V(0,.3,0))).then(()=>w.S.remove(m));on.forEach((o,i)=>fly(o,w.slot(i),.1));talk()};
  while(!done){
   const listen=()=>g.listen(()=>[w.basket,...on],o=>o===w.basket?add():back(o));listen();
   await g.button(icon.check,'Fertig');g.deaf();if(!on.length){g.say(...wish);continue}
   g.lock();const ok=on.length===n;if(first){note(k,'feed',n,ok);first=false}
   if(ok){fx('good');g.bubble();await g.wait(.45);const mouth=()=>w.lumi.g.position.clone().add(V(1.05,1.62,.5));let c=0;for(const m of[...on].reverse()){const a=m.position.clone(),to=mouth();await w.tween(.34,u=>{m.position.lerpVectors(a,to,u);m.position.y+=Math.sin(u*Math.PI)*.6;m.scale.setScalar(1.08*(1-u*.55))});w.S.remove(m);fx('munch');g.num(++c);await slow(g,c)}g.num();w.joy(w.lumi);await slow(g,'lecker',praise());done=true}
   else{fx('oops');await g.say('ichzaehle');let c=0;for(const m of on){fx('tap');g.num(++c);await Promise.all([slow(g,c),fly(m,m.position.clone(),.35)])}await g.wait(.3);g.num();await g.say(...wish)}
  }
  pile.forEach(m=>w.basket.remove(m));g.step()}
};

/* erst laut sagen: Lumi hört zu und vergleicht mit den vorgesprochenen Zahlen.
   Niemand bleibt hängen: nach zwei Versuchen oder ohne Mikrofon geht es einfach weiter. */
const speak=async(g,n,ask,count,head='')=>{
 if(!g.canSay(n))return false;let first=true;g.repeat([ask]);
 for(let turn=0,silent=0;turn<2;){
  g.bottom(head);await g.say(turn||silent?'lauter':ask);
  const r=await g.hear(n,head);if(r.off)return false;
  if(r.n===null&&!r.ok){if(++silent>1)return false;continue}
  if(first){note(g.k,'say',n,r.ok);first=false}
  if(r.ok){fx('good');g.num(n);w.joy(w.focus||w.lumi);await slow(g,praise(),n);g.num();return true}
  g.bottom(head);fx('oops');await g.say('zaehlen');await count();turn++;
 }
 return false;
};

export const hop=async g=>{
 const two=await g.ask('wer',[{v:false,html:art(g.k.animal),label:'Allein'},{v:true,html:art(g.k.animal)+art(g.other.animal),label:'Zu zweit'}]);
 const P=[{k:g.k,a:w.lumi,at:0,z:two?.3:0}];if(two)P.push({k:g.other,a:w.pal,at:0,z:-.36});const me=g.k,die=w.dice[0],HEAD='<button id="roll" aria-label="Würfel" disabled></button>';
 const spot=(p,i)=>()=>w.steps[i].g.position.clone().add(V(two?p.z:0,0,two?p.z*.8:0));
 P.forEach(p=>{p.a.fly=false;p.a.size=two?.72:.82;p.a.home=spot(p,0);p.a.g.visible=true});
 /* erst das ganze Feld zeigen, dann heranfahren */
 w.focus=w.lumi;w.cut('board');die.g.visible=false;await g.wait(2.2);
 let stars=0,told=0;const land=async(p,to,h,d)=>{p.at=to;await w.jump(p.a,spot(p,to),h,d);for(;stars<2&&Math.max(...P.map(q=>q.at))>=(stars+1)*10;stars++)g.step(true)};
 for(let i=0;P.some(p=>p.at<w.LAST);){
  const p=P[i%P.length];if(p.at===w.LAST){i++;continue}const k=g.k=p.k;w.focus=p.a;w.cut('hop');
  if(two){g.turnOf(k);await g.say(kidId(k),'dran')}else g.say('wuerfeln');g.repeat(['wuerfeln']);
  die.hi(0);die.g.visible=true;die.box.castShadow=false;await g.roll();const n=1+Math.floor(Math.random()*Math.min(6,k.max));g.hush();fx('roll');await die.roll(n,0);
  const count=async()=>{for(let c=1;c<=n;c++){die.hi(c);fx('tap');g.num(c);await slow(g,c)}await g.wait(.4);die.hi(0);g.num()};
  await speak(g,n,'sagzahl',count,HEAD);
  /* so oft tippen, wie der Würfel zeigt, dann mit dem Haken bestätigen */
  let first=true;g.repeat(['wieoft']);if(told<P.length){told++;g.say('wieoft')}
  for(;;){
   const c=await g.taps(HEAD,c=>{fx('hop');if(k.show==='augen')g.say(c)}),ok=c===n;if(first){note(k,'hop',n,ok);first=false}
   if(ok)break;g.bottom(HEAD);fx('oops');await g.say(c>n?'zuviel':'zuwenig','zaehlen');await count();
  }
  g.bottom('');die.g.visible=false;fx('good');
  for(let c=1;c<=n&&p.at<w.LAST;c++){fx('hop');g.num(c);await Promise.all([land(p,p.at+1),slow(g,c)])}
  await g.wait(.4);g.num();
  if(w.JUMP[p.at]){fx('win');g.say('bogen');p.a.fly=true;await land(p,w.JUMP[p.at],2.2,2.2);p.a.fly=false;w.confetti(p.a.g.position,20);await g.wait(1)}
  else if(w.STARS.includes(p.at)){fx('good');w.confetti(p.a.g.position,24);w.joy(p.a);await g.say('nochstern');await g.wait(.3);continue}
  if(p.at===w.LAST){fx('win');w.confetti(p.a.g.position);w.joy(p.a,true);await slow(g,'da');await g.wait(1)}
  i++;
 }
 g.k=me;g.step();if(two){w.joy(w.lumi,true);w.joy(w.pal,true);await g.wait(1.3)}w.pal.g.visible=false;w.focus=null;
};

/* Ziffern als Schreibwege, Reihenfolge wie beim Schreiben */
const WAY={1:['M26 52L56 16L56 124'],2:['M24 44C24 8 78 8 76 44C75 70 40 92 22 124L80 124'],3:['M26 28C40 6 78 14 72 42C69 60 52 64 44 65C62 64 82 74 79 96C76 128 34 132 22 106'],4:['M56 14L20 88L84 88','M64 60L64 126'],5:['M34 18L30 64C50 50 82 62 80 92C78 126 36 132 22 110','M34 18L76 18'],6:['M68 16C40 30 22 62 24 94C26 132 78 132 78 94C78 62 34 62 25 92'],7:['M22 18L80 18L42 124'],8:['M72 36C66 6 26 10 28 38C30 64 78 70 76 98C74 132 24 132 24 98C24 70 70 64 72 36'],9:['M76 44C74 8 24 8 24 44C24 80 74 80 76 44C78 80 70 106 52 124'],10:['M14 50L42 16L42 124','M116 16C68 16 68 124 116 124C164 124 164 16 116 16']};
/* eine Ziffer nachfahren; "ask" ist die gesprochene Aufforderung */
const draw=async(g,n,ask)=>{
  const wide=n>9?166:100,el=g.panel(`<div class="pad"><svg id="pad" viewBox="0 0 ${wide} 140" role="img" aria-label="Die Zahl ${n} zum Nachfahren">${WAY[n].map(d=>`<path class="way" d="${d}"/>`).join('')}${WAY[n].map(d=>`<path class="ink" d="${d}"/>`).join('')}${WAY[n].map(d=>`<path class="mid" d="${d}"/>`).join('')}<g id="tip"><circle r="9"/><path d="M-3.5-4 3 0-3.5 4"/></g></svg><div class="cnt">${dots(n)}</div></div>`);
  const svg=el.querySelector('#pad'),tip=el.querySelector('#tip'),inks=[...el.querySelectorAll('.ink')];
  g.repeat(ask);g.say(...ask);let lifts=0;
  for(const ink of inks){const len=ink.getTotalLength(),N=Math.ceil(len/3),pt=[...Array(N+1)].map((_,i)=>ink.getPointAtLength(i/N*len));let at=0;ink.style.strokeDasharray=len+' '+(len+20);
   const draw=()=>{ink.style.strokeDashoffset=len*(1-at/N);ink.style.opacity=at?1:0;const a=pt[at],b=pt[Math.min(N,at+3)],c=pt[Math.max(0,Math.min(N,at+3)-3)];tip.setAttribute('transform',`translate(${a.x} ${a.y}) rotate(${Math.atan2(b.y-c.y,b.x-c.x)*180/Math.PI})`)};draw();
   await g.live(new Promise(done=>{let down=false;const move=e=>{if(!down)return;const q=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());let best=-1,bd=19;for(let i=at;i<=Math.min(N,at+9);i++){const d=Math.hypot(pt[i].x-q.x,pt[i].y-q.y);if(d<bd){bd=d;best=i}}if(best>at){at=best;if(at>=N-1){at=N;draw();svg.onpointerdown=svg.onpointermove=svg.onpointerup=svg.onpointercancel=null;done()}else draw()}};
    svg.onpointerdown=e=>{down=true;svg.setPointerCapture(e.pointerId);move(e)};svg.onpointermove=e=>(e.getCoalescedEvents?.()||[]).concat(e).forEach(move);svg.onpointerup=svg.onpointercancel=()=>{down=false;lifts++}}));fx('tap')}
  tip.remove();note(g.k,'trace',n,lifts<=inks.length+2);fx('good');w.joy(w.lumi);el.firstChild.classList.add('ok');await slow(g,praise(),n);await g.wait(.5);
};
export const trace=async g=>{
 const next=bag(g.k.max);w.cut('trace');w.lumi.size=1.12;w.lumi.home=V(-1.1,.04,.2);
 for(let round=0;round<3;round++){const n=next();await draw(g,n,round?['male',n]:['nachfahren']);g.step()}
};
/* Zwischenspiel in anderen Spielen: zur Malfläche und wieder zurück */
const paint=async(g,n)=>{g.bottom('');w.cut('trace');w.lumi.home=V(-1.1,.04,.2);await draw(g,n,['male',n]);g.panel('')};

export const finger=async g=>{
 const k=g.k,next=bag(k.max);
 for(let round=0;round<4;round++){
  w.cut('finger');w.lumi.size=1.12;w.lumi.home=V(-1.55,.04,.2);
  const n=next(),two=n>5,hs=w.hands.slice(0,two?2:1),part=two?[5,n-5]:[n];
  hs.forEach((h,i)=>{h.hi(-1);h.g.visible=true;h.show(0,.01);h.g.scale.setScalar(two?.86:1.12);h.g.position.set(two?.5+i*1.72:1.4,two?.52:.6,.7)});w.disc.visible=true;w.disc.scale.set(two?1.42:1,two?.9:1,1);w.disc.position.set(two?1.36:1.4,two?1.2:1.42,-.35);
  g.bottom('');g.repeat(['wiefinger']);await g.wait(.5);fx('hop');await Promise.all(hs.map((h,i)=>h.show(part[i])));const count=async()=>{let c=0;for(const h of hs){for(const i of h.up){h.hi(i);fx('tap');g.num(++c);await slow(g,c)}h.hi(-1)}await g.wait(.4);g.num()};
  const said=await speak(g,n,'sagfinger',count);g.repeat([said?'tippzahl':'wiefinger']);g.say(said?'tippzahl':'wiefinger');
  const off=new Set();let first=true;
  for(;;){
   const a=await g.choose(options(n,k.max).map(v=>({v,html:`<span class="zf">${v}</span>`,label:String(v),off:off.has(v)})));g.lock();
   if(first){note(k,'finger',n,a===n);first=false}
   if(a===n){fx('good');g.num(n);w.joy(w.lumi);await slow(g,praise(),n);await g.wait(.3);g.num();break}
   off.add(a);fx('oops');await g.say('zaehlen');await count();
  }
  await paint(g,n);g.step()}
};

export const hear=async g=>{
 const k=g.k,max=Math.min(6,k.max),next=bag(max),SPOT=[[.7,1.95],[2.1,1.95],[.7,.62],[2.1,.62]];
 for(let round=0;round<5;round++){
  w.cut('hear');w.lumi.size=1.12;w.lumi.home=V(-1.55,.04,.2);
  const n=next(),vals=options(n,max),ds=w.dice.slice(0,vals.length);
  ds.forEach((d,i)=>{const[x,y]=SPOT[i];d.g.visible=true;d.g.scale.setScalar(.92);d.g.position.set(vals.length===3&&i===2?1.4:x,y,.4);d.face(vals[i]);d.hi(0)});
  g.bottom('');g.repeat(['wo',n]);g.say('wo',n);let first=true,left=[...ds];
  for(;;){
   const o=await g.tap(left.map(d=>d.g)),d=left.find(d=>d.g===o),ok=d.value===n,y=d.g.position.y;
   if(first){note(k,'hear',n,ok);first=false}
   if(ok){fx('good');g.num(n);w.joy(w.lumi);w.tween(.6,u=>{d.g.position.y=y+Math.sin(u*Math.PI)*.35;d.g.scale.setScalar(.92+Math.sin(u*Math.PI)*.15)});await slow(g,praise(),n);await g.wait(.3);g.num();break}
   fx('oops');await g.say('zaehlen');for(let i=1;i<=d.value;i++){d.hi(i);fx('tap');g.num(i);await slow(g,i)}await g.wait(.4);g.num();fx('puff');
   await w.tween(.35,u=>d.g.scale.setScalar(.92*(1-u)+.001));d.g.visible=false;left=left.filter(q=>q!==d);await g.say('wo',n);
  }
  if(k.draw)await paint(g,n);g.step()}
};
export const ROUNDS={blitz:5,feed:5,hop:3,trace:3,finger:4,hear:5};
