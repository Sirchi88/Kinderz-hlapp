// 3D-Bühne: Wolkenreich, Kamera, Lumi, Würfel, Futter
import{T,PI,V,rnd,PASTEL,PAPER,canvasTex,hull,refold,mesh,put,grp,cyl,star,tree,rockIsland,puff,rainbow,crane,makeLumi}from'./paper.js';
import{pips}from'./art.js';
export{V};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
export const world={};
export const initWorld=()=>{
const R=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});R.setPixelRatio(Math.min(devicePixelRatio,2));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;document.body.prepend(R.domElement);
const S=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.1,120),tick=[];S.add(cam,new T.HemisphereLight('#ffffff','#ffd9cf',2.55));
const sun=new T.DirectionalLight('#fff4e4',1.9);sun.position.set(-5,10,8);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-9,right:9,top:7,bottom:-6,far:40});sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;S.add(sun);
/* Hintergrund, immer sichtbar */
S.add(put(rainbow(4.6,.4),1.1,-1.2,-6));S.add(put(puff(2,'#fff',{ns:1}),-3.4,-1.2,-5.6),put(puff(1.9,'#ffeef1',{ns:1}),5.8,-1.2,-5.6));
for(const[x,y,z,r]of[[-8.4,2.1,-8,1.2],[8.6,2.7,-9,1.3]]){const h=grp(rockIsland(r,'#cdeccf'),put(tree('#ffc3d0',1),-.3,0,0),put(tree('#fff0a6',.7),.5,0,.1));h.position.set(x,y,z);S.add(h);tick.push(t=>h.position.y=y+Math.sin(t*.6+x)*.12)}
for(const[x,y,z,s]of[[-10,-3,-6,2.2],[-5,-4.4,-4,1.9],[2,-4.8,-5,2.2],[7,-3.8,-5,2.1],[11,-2.8,-7,2.3],[-6,6.4,-11,1.7],[5,7.2,-12,2],[-8,-5.4,-1,1.8],[7.5,-5.6,-1,1.8]]){const c=puff(s,y<0?'#fff7f4':'#fff',{ns:1});c.position.set(x,y,z);S.add(c);tick.push(t=>c.position.x=x+Math.sin(t*.12+y)*.35)}
for(const[c,x,y,z,k]of[['#fff',-3.6,4,-4,.8],['#ffd3dc',-1.4,5,-5,.65],['#cfe6f7',5.2,4.7,-5,.75]]){const b=crane(c);b.scale.setScalar(k);b.rotation.y=-.3;S.add(b);tick.push(t=>{const w=Math.sin(t*3+x)*.45;b.userData.wings[0].rotation.x=-w-.15;b.userData.wings[1].rotation.x=w+.15;b.position.set(x+Math.sin(t*.25+x)*.8,y+Math.sin(t*.9+x)*.15,z)})}
/* Spielwiese */
const stage=grp(put(rockIsland(3.3,'#bfe8c4'),.3,0,0));S.add(stage);
for(const[c,x,z,k]of[['#ffc3d0',-2.1,-1.5,1.25],['#a9dfc4',-1.2,-2,.95],['#ffd3a8',2.6,-1.5,1.15],['#d3c3f0',1.8,-1.95,.85]])stage.add(put(tree(c,k),x,0,z));
for(let i=0;i<9;i++){const x=[-2.5,-2.1,-.9,.3,1.1,2.9,3.1,-.3,.8][i],z=[.7,1.3,1.9,2.15,2,.9,.2,-1.7,-1.4][i],f=grp(put(mesh(cyl(.02,.025,.2,4),'#9fd3a8',{line:.01}),0,.1),put(mesh(refold(new T.ConeGeometry(.11,.12,6)),PASTEL[i%6]),0,.24));f.children[1].rotation.x=PI;stage.add(put(f,x,.02,z,1.1))}
for(const[x,z,k]of[[2.95,-.35,1],[3.2,-.1,.7]])stage.add(put(grp(put(mesh(cyl(.09,.12,.26),'#fff6ee'),0,.13),put(mesh(refold(new T.ConeGeometry(.28,.26,7)),'#ffb0be'),0,.36)),x,.02,z,k));
/* Spielfeld: 30 Wolken in drei Reihen, die nach hinten ansteigen. Bewusst ohne Zahlen,
   weil Lumi beim Hüpfen die Hüpfer zählt und nicht die Felder. */
const path=grp(),steps=[],JUMP={5:11,14:19,22:26},STARS=[8,17,25],LAST=30;S.add(path);
for(let i=0;i<=LAST;i++){const r=Math.floor(Math.max(0,i-1)/10),c=(i-1)%10,p=i?V((r%2?-1:1)*(-6.75+c*1.5),r*1.05-1.1,2.5-r*2.7+Math.sin(c*1.1+r)*.38):V(-8.5,-1.1,2.3),g=grp();g.position.copy(p);
 if(i===0)path.add(put(rockIsland(1.25,'#bfe8c4'),p.x-.2,p.y,p.z),put(tree('#ffc3d0',.95),p.x-.9,p.y,p.z-.5));
 else if(i===LAST)path.add(put(rockIsland(1.5,'#bfe8c4'),p.x+.5,p.y,p.z),put(tree('#a9dfc4',1.15),p.x+1.4,p.y,p.z-.5),put(tree('#ffd3a8',.8),p.x+.8,p.y,p.z-.95));
 else{const cl=puff(.74,PASTEL[i%6]);cl.position.y=-.4;g.add(cl);
  const m=JUMP[i]?put(rainbow(4.6,.4),0,-.16,.5,.13):STARS.includes(i)?put(mesh(star(.3),'#ffd45e'),0,.12,.6):null;if(m){m.traverse(q=>{q.castShadow=false});g.add(m)}}
 path.add(g);steps.push({g,p})}
const trail=new T.InstancedMesh(new T.IcosahedronGeometry(.075,0),new T.MeshLambertMaterial({color:'#fffdf8',emissive:'#fff',emissiveIntensity:.35}),LAST*2),mat4=new T.Matrix4();for(let i=0;i<LAST;i++)for(const k of[0,1]){const q=steps[i].p.clone().lerp(steps[i+1].p,.43+k*.14);trail.setMatrixAt(i*2+k,mat4.makeTranslation(q.x,q.y+.05,q.z+.1))}path.add(trail);
/* Figuren */
const actor=c=>{const a=makeLumi(c);a.size=1;a.home=V(0,0,0);a.sleep=0;S.add(a.g);a.g.rotation.y=a.turn;return a};
const lumi=actor('lumi'),pal=actor('freundin');pal.g.visible=false;
/* Würfel */
const drawFace=(tex,n,hi,blank)=>{const c=tex.image,g=c.getContext('2d');g.drawImage(PAPER.plain.image,0,0,256,256);g.strokeStyle='#fff';g.lineWidth=12;g.strokeRect(0,0,256,256);if(!blank)pips[n].forEach(([x,y],i)=>{g.fillStyle=i<hi?'#f0708a':'#4a3b5c';g.beginPath();g.arc(x*2.56,y*2.56,i===hi-1?33:26,0,7);g.fill()});tex.needsUpdate=true};
const FACE={1:[0,0],6:[0,PI],2:[0,-PI/2],5:[0,PI/2],3:[PI/2,0],4:[-PI/2,0]};
const makeDie=()=>{const tex={},box=new T.Mesh(new T.BoxGeometry(1,1,1),[2,5,3,4,1,6].map(n=>{tex[n]=canvasTex(256,()=>{});drawFace(tex[n],n,0,n!==5);return new T.MeshLambertMaterial({map:tex[n],emissive:'#fff',emissiveIntensity:.04})}));box.castShadow=true;box.rotation.set(...FACE[5],0);const tilt=grp(box),g=grp(tilt);tilt.rotation.set(.3,-.34,0);S.add(g);g.visible=false;const paint=(k,all)=>{for(const n in tex)drawFace(tex[n],+n,+n===o.value?k:0,!all&&+n!==o.value)};
 /* liegt der Würfel still, hat nur die gewürfelte Seite Augen: sonst zählen Kinder die Nachbarseiten mit */
 const o={g,box,tilt,value:5,face:n=>{o.value=n;box.rotation.set(...FACE[n],0)},hi:k=>paint(k),
 roll:(n,h=.8)=>{const a=box.rotation.clone(),[x,y]=FACE[n],y0=g.position.y;paint(0,true);o.value=n;return tween(1.05,u=>{const e=1-(1-u)**3;box.rotation.set(a.x*(1-e)+(x+4*PI)*e,a.y*(1-e)+(y+2*PI)*e,0);if(h)g.position.y=y0+Math.sin(Math.min(1,u*1.2)*PI)*h}).then(()=>{g.position.y=y0;o.face(n);paint(0)})}};return o};
const dice=[1,2,3,4].map(makeDie);
/* Papierhand: Handfläche zum Kind, eingeklappte Finger liegen vor der Handfläche */
const SKIN='#ffd3b6',makeHand=side=>{const g=grp(),fs=[],seg=(w,h,t)=>mesh(hull([[-w,0,t],[w,0,t],[-w*.86,h,t*.86],[w*.86,h,t*.86]]),SKIN,{line:.8}),tip=(w,h,t)=>mesh(hull([[-w,0,t],[w,0,t],[-w*.86,h*.72,t*.8],[w*.86,h*.72,t*.8],[-w*.4,h,t*.45],[w*.4,h,t*.45]]),SKIN,{line:.8});
 g.add(mesh(hull([[-.46,0,.15],[.46,0,.15],[-.58,.55,.18],[.6,.5,.18],[-.54,1.02,.15],[.5,1.06,.15]]),SKIN,{line:.8}),put(mesh(cyl(.5,.58,.34,8),side>0?'#d3c3f0':'#b4def2'),0,-.14),put(puff(.62),0,-.42,.05));g.children[1].scale.z=.62;
 for(const[x,y,h,rz]of[[-.41,1,.36,.12],[-.14,1.04,.45,.04],[.13,1.05,.42,-.04],[.4,1.02,.33,-.13]].reverse()){const f=grp(seg(.125,h,.12)),j=grp(tip(.11,h*.98,.105));j.position.y=h;f.add(j);f.position.set(x,y,0);f.userData={set:u=>{f.rotation.set(1.62*(1-u),0,rz*u);j.rotation.x=1.5*(1-u);f.position.z=.04*(1-u)}};g.add(f);fs.push(f)}
 const t=grp(seg(.15,.42,.13)),tj=grp(tip(.13,.42,.115));tj.position.y=.42;t.add(tj);t.userData={set:u=>{t.position.set(.5-.12*(1-u),.32+.02*(1-u),.36*(1-u));t.rotation.z=-.72*u+1.05*(1-u);tj.rotation.z=.22*u+.25*(1-u)}};g.add(t);fs.unshift(t);
 const o=grp(g);g.scale.x=side;S.add(o);o.visible=false;const now=[0,0,0,0,0];fs.forEach(f=>f.userData.set(0));
 const api={g:o,fingers:fs,up:[],/* wie man hierzulande zählt: der Daumen ist die Eins, die Vier geht ohne Daumen */
 show:(n,d=.45)=>{const w=n===4?[0,1,1,1,1]:[0,1,2,3,4].map(i=>i<n?1:0),a=now.slice();api.up=[0,1,2,3,4].filter(i=>w[i]);return tween(d,u=>fs.forEach((f,i)=>f.userData.set(now[i]=a[i]+(w[i]-a[i])*ease(u))))},
 hi:i=>fs.forEach((f,k)=>f.traverse(m=>{if(m.isMesh){m.material.color.set(k===i?'#ff8fa6':SKIN);m.material.emissive.set(k===i?'#ff8fa6':SKIN)}}))};return api};
const hands=[makeHand(1),makeHand(-1)];
/* heller Papierkreis, damit sich die Finger vom Regenbogen abheben */
const disc=mesh(refold(new T.CylinderGeometry(1.5,1.5,.06,20).rotateX(PI/2),0),'#fffdf8',{line:.01,ns:1});disc.visible=false;S.add(disc);
/* Versteck-Wolken */
const covers=[0,1].map(()=>{const c=puff(1.25,'#fff');c.visible=false;S.add(c);return c});
/* Futter, Korb und Teller mit Fünferreihen */
const FOOD={erdbeere:()=>{const g=grp(mesh(hull([[0,-.24,0],[.17,.02,.1],[0,.02,.2],[-.17,.02,.1],[.1,.15,.08],[-.1,.15,.08]]),'#ff8fa0'));for(let i=0;i<5;i++){const l=mesh(hull([[0,.02,.03],[.17,-.03,0],[.05,.05,0]]),'#94d3a2',{line:.2});l.rotation.y=i*PI*.4;l.position.y=.15;g.add(l)}return g},
karotte:()=>grp(mesh(refold(new T.ConeGeometry(.13,.44,6).rotateX(PI)),'#ffad73'),...[-.35,0,.35].map(r=>{const l=mesh(refold(new T.ConeGeometry(.045,.22,4)),'#94d3a2',{line:.2});l.position.set(-r*.2,.3,0);l.rotation.z=r;return l})),
apfel:()=>grp(put(mesh(refold(new T.IcosahedronGeometry(.2,1),.16),'#ff9d97',{line:.3}),0,0),put(mesh(cyl(.02,.02,.14,4),'#c99a80',{line:.01}),0,.23),put(mesh(hull([[0,0,.03],[.17,.08,0],[.09,-.01,0]]),'#94d3a2'),.02,.23))};
const kitchen=grp();kitchen.visible=false;S.add(kitchen);
const plate=grp(put(mesh(refold(new T.BoxGeometry(2.3,.07,1.05)),'#fffdf8'),0,0));for(let i=0;i<10;i++){const c=new T.Mesh(new T.CircleGeometry(.17,20),new T.MeshBasicMaterial({color:'#ffe0e4'}));c.rotation.x=-PI/2;c.position.set(-.86+(i%5)*.43,.04,-.23+(i>4?.46:0));plate.add(c)}
plate.position.set(.6,.32,1.05);plate.rotation.x=.3;kitchen.add(plate);
const basket=grp(mesh(refold(new T.CylinderGeometry(.62,.44,.55,9,1,true)),'#e9bf9f'),put(mesh(cyl(.45,.42,.05,9),'#d9a98a'),0,-.25));basket.position.set(2.55,.4,.95);kitchen.add(basket);const bhit=new T.Mesh(new T.SphereGeometry(.95),new T.MeshBasicMaterial({visible:false}));bhit.userData.basket=1;basket.add(bhit);
const slot=i=>plate.localToWorld(V(-.86+(i%5)*.43,.27,-.23+(i>4?.46:0)));
/* ---- Bewegung ---- */
const tweens=new Set(),tween=(d,f)=>new Promise(r=>tweens.add({t:0,d,f,r}));
const ease=u=>u<.5?2*u*u:1-(2-2*u)**2/2;
const bits=[];const confetti=(at,n=44)=>{for(let i=0;i<n;i++){const m=new T.Mesh(i%3?new T.PlaneGeometry(.19,.19):star(.15),new T.MeshBasicMaterial({color:PASTEL[i%6],side:T.DoubleSide}));m.position.copy(at).add(V(0,1.3,0));m.userData.v=V(rnd(3,-3),rnd(7,3),rnd(3,-1));S.add(m);bits.push(m)}};
const squash=(a,q)=>a.g.scale.set(a.size/Math.sqrt(q),a.size*q,a.size/Math.sqrt(q));
const jump=(a,to,h=.95,d=.5)=>{const from=a.g.position.clone();a.busy=1;return tween(d,u=>{const b=typeof to==='function'?to():to;a.g.position.lerpVectors(from,b,u);a.g.position.y+=Math.sin(u*PI)*h;squash(a,u<.12?1-u*1.3:u>.88?1-(1-u)*1.3:1.06);a.legs.forEach((l,j)=>l.rotation.z=(j<2?1:-1)*Math.sin(u*PI)*.75)}).then(()=>{a.home=to;a.busy=0})};
const joy=async(a,spin)=>{const p=(typeof a.home==='function'?a.home():a.home).clone(),r=a.turn;a.g.position.copy(p);a.g.scale.setScalar(a.size);a.busy=1;await tween(spin?1.3:.8,u=>{a.g.position.y=p.y+Math.abs(Math.sin(u*PI*2))*.5;if(spin)a.g.rotation.y=r+ease(u)*2*PI});a.g.rotation.y=r;a.busy=0};
/* ---- Kamera: jede Szene nennt Mittelpunkt und benötigte Breite/Höhe ---- */
const SHOT={start:{l:[0,1.05,0,9.5,6.4],p:[0,.2,0,5,10]},home:{l:[1.55,.95,0,9.2,5.7],p:[-1,-.6,0,4.6,9.4]},blitz:{l:[.15,.55,0,7.6,5.5],p:[.15,.1,0,5.2,8.5]},feed:{l:[.5,.85,.3,7.8,5.6],p:[.55,0,.3,5.9,8.5]},board:{l:[0,-.2,0,19,10],p:[0,0,0,17,12]},hop:{l:[0,0,0,10.4,6.2],p:[0,0,0,6.4,9]},finger:{l:[.2,.6,0,7.6,5.5],p:[.2,.1,0,5.2,8.5]},hear:{l:[.35,.85,0,7.8,5],p:[.25,.6,0,5.3,8]},trace:{l:[2.2,.9,0,9.4,5.6],p:[-1.1,-.95,0,4.6,10]}};
let shot='start',look=V(0,1,0),dist=16;const goal=()=>{const tall=innerWidth<innerHeight*1.1,s=SHOT[shot][tall?'p':'l'],k=Math.tan(cam.fov*PI/360),d=Math.max(s[3]/2/(k*cam.aspect),s[4]/2/k),v=V(s[0],s[1],s[2]);if(shot==='hop'){const a=world.focus||lumi,q=a.home,f=a.fly?a.g.position:typeof q==='function'?q():q,m=tall?6.2:4.6;v.set(Math.max(-m,Math.min(m,f.x+.6)),f.y+(tall?-.6:.05),f.z)}return[v,d]};
const cut=n=>{shot=n;[look,dist]=goal();const h=n==='hop'||n==='board';path.visible=h;stage.visible=!h;kitchen.visible=n==='feed';sun.target.position.set(0,0,0);if(n!=='blitz'&&!h)dice.forEach(d=>d.g.visible=false);covers.forEach(c=>c.visible=false);disc.visible=false;hands.forEach(h=>h.g.visible=false)};
/* ---- Antippen ---- */
const ray=new T.Raycaster();let onTap=null;R.domElement.addEventListener('pointerdown',e=>{if(!onTap)return;ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam);const list=onTap.targets(),hit=ray.intersectObjects(list,true)[0];if(hit){let o=hit.object;while(o&&!list.includes(o))o=o.parent;onTap.fn(o,e)}else onTap.miss?.()});
const screen=v=>{const q=v.clone().project(cam);return[(q.x+1)/2*innerWidth,(1-q.y)/2*innerHeight]};
const size=()=>{R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();[look,dist]=goal()};addEventListener('resize',size);
let prev=0,clock=0,tiltNow=.2;const frame=now=>{requestAnimationFrame(frame);const dt=Math.min(.05,(now-prev)/1000);prev=now;clock+=dt;const t=calm?0:clock;
 for(const q of[...tweens]){q.t+=dt;const u=Math.min(1,q.t/q.d);q.f(u);if(u===1){tweens.delete(q);q.r()}}
 tick.forEach(f=>f(t));steps.forEach((s,i)=>s.g.position.y=s.p.y+(i&&i<LAST?Math.sin(t*1.2+i)*.045:0));
 for(const a of[lumi,pal]){if(!a.busy){a.g.position.copy(typeof a.home==='function'?a.home():a.home);a.g.scale.set(a.size,a.size*(1+Math.sin(t*2.4)*.012),a.size);a.legs.forEach(l=>l.rotation.z*=.8)}const z=a.sleep;a.H.rotation.z=(z?-.75:0)+Math.sin(t*(z?1:1.5))*.06;a.H.rotation.y=z?-.3:-.18+Math.sin(t*.7)*.16;a.tail.rotation.y=Math.sin(t*(z?.8:2.2))*.3;const b=z||(clock+(a===pal?1.3:0))%4.2<.13;a.eyes.forEach(e=>e.scale.y=b?.12:1)}
 for(let i=bits.length;i--;){const m=bits[i];m.userData.v.y-=dt*7;m.position.addScaledVector(m.userData.v,dt);m.rotation.x+=dt*5;m.rotation.y+=dt*4;if(m.position.y<-7){S.remove(m);m.geometry.dispose();m.material.dispose();bits.splice(i,1)}}
 const[g,d]=goal();look.lerp(g,.07);dist+=(d-dist)*.07;const want=shot==='feed'?.34:path.visible?.52:.2;tiltNow+=(want-tiltNow)*(path.visible?.07:1);const e=tiltNow;cam.position.set(look.x,look.y+Math.sin(e)*dist,look.z+Math.cos(e)*dist);cam.lookAt(look);cam.updateMatrixWorld();
 if(shot==='hop'&&dice[0].g.visible){const r=document.getElementById('roll')?.getBoundingClientRect();if(r){const px=2*5*Math.tan(cam.fov*PI/360)/innerHeight,s=Math.min(r.height*.62,92),q=dice[0];q.g.position.set((r.left+r.width/2-innerWidth/2)*px,(innerHeight/2-r.top-r.height/2)*px,-5).applyMatrix4(cam.matrixWorld);q.g.quaternion.copy(cam.quaternion);q.g.scale.setScalar(s*px)}}
 world.onFrame?.(dt);R.render(S,cam)};
size();requestAnimationFrame(frame);
Object.assign(world,{S,lumi,pal,dice,hands,disc,covers,steps,JUMP,STARS,LAST,basket,slot,FOOD,tween,ease,jump,joy,confetti,cut,screen,setTap:o=>onTap=o,clear:()=>{tweens.clear();onTap=null;for(const a of[lumi,pal]){a.busy=0;a.g.rotation.y=a.turn;a.legs.forEach(l=>l.rotation.z=0)}dice.forEach(d=>{d.g.visible=false;d.g.scale.setScalar(1);d.g.quaternion.identity();d.box.castShadow=true;d.face(d.value);d.hi(0)});disc.visible=false;hands.forEach(h=>{h.hi(-1);h.g.visible=false})},cam});
};
