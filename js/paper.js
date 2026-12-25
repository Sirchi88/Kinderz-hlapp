// Papier-Baukasten: gefaltete Formen, Lumi und Landschaft
import * as T from '../vendor/three-0.158.module.min.js';
const PI=Math.PI,V=(x,y,z)=>new T.Vector3(x,y,z);
const PASTEL=['#ffb9c6','#ffd3a8','#fff0a6','#bfe8c4','#b4def2','#d3c3f0'];
let seed=7;const rnd=(a=1,b=0)=>{seed=(seed*16807)%2147483647;return b+(a-b)*seed/2147483647};

/* ---------- Papier: Texturen und Material ---------- */
const canvasTex=(s,draw)=>{const c=document.createElement('canvas');c.width=c.height=s;draw(c.getContext('2d'),s);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t};
const grain=(g,s)=>{g.fillStyle='#fff';g.fillRect(0,0,s,s);for(let i=0;i<2600;i++){g.fillStyle=`rgba(90,70,110,${rnd(.055)})`;g.fillRect(rnd(s),rnd(s),rnd(3,1),rnd(3,1))}};
const PAPER={
 plain:canvasTex(256,grain),
 dots:canvasTex(256,(g,s)=>{grain(g,s);g.fillStyle='rgba(140,90,130,.2)';for(let y=0;y<4;y++)for(let x=0;x<4;x++){g.beginPath();g.arc(x*64+(y%2?48:16),y*64+32,9,0,7);g.fill()}}),
 lines:canvasTex(256,(g,s)=>{grain(g,s);g.fillStyle='rgba(140,90,130,.14)';for(let x=0;x<8;x++)g.fillRect(x*32,0,11,s)}),
 waves:canvasTex(256,(g,s)=>{grain(g,s);g.strokeStyle='rgba(140,90,130,.2)';g.lineWidth=4;for(let y=5;y>=-1;y--)for(let x=-1;x<5;x++)for(const r of[12,22,32]){g.beginPath();g.arc(x*64+(y&1?32:0),y*64+40,r,PI,2*PI);g.stroke()}})
};
const mat=(color,o={})=>{const c=new T.Color(color);return new T.MeshLambertMaterial({color:c,map:PAPER[o.p||'plain'],vertexColors:true,side:T.DoubleSide,emissive:c,emissiveIntensity:o.e||0})};
/* Dreiecke -> Geometrie; jede Faltfläche bekommt je nach Richtung einen eigenen Ton */
const fold=(tris,tone=.13)=>{const p=[],n=[],u=[],c=[];for(const t of tris){const N=t[1].clone().sub(t[0]).cross(t[2].clone().sub(t[0])).normalize(),a=[Math.abs(N.x),Math.abs(N.y),Math.abs(N.z)],k=1-tone*Math.abs(Math.sin(Math.round(N.x*50)*1.7+Math.round(N.y*50)*2.3+Math.round(N.z*50)*.9));for(const v of t){p.push(v.x,v.y,v.z);n.push(N.x,N.y,N.z);c.push(k,k,k);u.push(...(a[1]>a[0]&&a[1]>a[2]?[v.x,v.z]:a[0]>a[2]?[v.z,v.y]:[v.x,v.y]))}}
 const g=new T.BufferGeometry();for(const[k,d,s]of[['position',p,3],['normal',n,3],['color',c,3],['uv',u,2]])g.setAttribute(k,new T.Float32BufferAttribute(d,s));return g};
const refold=(g,tone)=>{const q=g.index?g.toNonIndexed():g,p=q.attributes.position,t=[];for(let i=0;i<p.count;i+=3)t.push([0,1,2].map(j=>new T.Vector3().fromBufferAttribute(p,i+j)));return fold(t.filter(x=>x[0].distanceTo(x[1])>1e-5&&x[1].distanceTo(x[2])>1e-5&&x[0].distanceTo(x[2])>1e-5),tone)};
/* konvexe Faltform aus wenigen Punkten, z wird gespiegelt */
const hull=(pts,mirror=true)=>{const P=[];for(const[x,y,z]of pts){P.push(V(x,y,z));if(mirror&&z)P.push(V(x,y,-z))}
 const T3=[];for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++)for(let k=j+1;k<P.length;k++){const N=P[j].clone().sub(P[i]).cross(P[k].clone().sub(P[i]));if(N.length()<1e-6)continue;N.normalize();let a=0,b=0;for(const q of P){const d=N.dot(q.clone().sub(P[i]));if(d>1e-5)a++;if(d<-1e-5)b++}if(a&&b)continue;T3.push(a?[P[i],P[k],P[j]]:[P[i],P[j],P[k]])}return fold(T3)};
const mesh=(g,color,o={})=>{const m=new T.Mesh(g,mat(color,o));m.castShadow=!o.ns;m.receiveShadow=!o.ns;if(o.line!==0){const l=new T.LineSegments(new T.EdgesGeometry(g,o.ang||12),new T.LineBasicMaterial({color:'#fff',transparent:true,opacity:o.line||.55}));m.add(l)}return m};
const put=(o,x=0,y=0,z=0,s=1,ry=0)=>{o.position.set(x,y,z);o.scale.setScalar(s);o.rotation.y=ry;return o};
const grp=(...c)=>{const g=new T.Group();c.length&&g.add(...c);return g};
const ico=(r,d=0)=>new T.IcosahedronGeometry(r,d);
const cyl=(a,b,h,s=6)=>refold(new T.CylinderGeometry(a,b,h,s));
const sheet=(shape,d=.07)=>{const g=refold(new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false,curveSegments:10}),0);return g};
const poly=pts=>new T.Shape(pts.map(p=>new T.Vector2(...p)));
const star=(r,q=.42,h=.22)=>{const t=[],a=[];for(let i=0;i<10;i++){const k=i%2?r*q:r,w=i*PI/5+PI/2;a.push(V(Math.cos(w)*k,Math.sin(w)*k,0))}for(let i=0;i<10;i++){const b=a[(i+1)%10];t.push([V(0,0,r*h),a[i],b],[V(0,0,-r*h),b,a[i]])}return fold(t,.2)};
const cloudShape=(w,h)=>{const C=[[0,h*.45,h*.55],[-w*.27,h*.3,h*.38],[w*.27,h*.33,h*.42],[-w*.42,h*.18,h*.2],[w*.42,h*.18,h*.2]],p=[[w*.5,0]];for(let i=0;i<=60;i++){const x=w*(.6-1.2*i/60);let y=0;for(const[cx,cy,r]of C){const d=r*r-(x-cx)**2;if(d>0)y=Math.max(y,cy+Math.sqrt(d))}if(y)p.push([x,y])}p.push([-w*.5,0]);return poly(p)};
const digit=(n,size,bg,ink='#4a3b5c',round=true)=>{const t=canvasTex(256,(g,s)=>{g.clearRect(0,0,s,s);if(bg){g.fillStyle=bg;g.beginPath();if(round)g.arc(128,128,122,0,7);else g.rect(6,6,244,244);g.fill()}g.fillStyle=ink;g.font='800 190px "Baloo 2","Trebuchet MS",sans-serif';g.textAlign='center';g.textBaseline='alphabetic';if(n>9)g.font='800 158px "Baloo 2","Trebuchet MS",sans-serif';const m=g.measureText(n);g.fillText(n,128,128+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2)});
 return new T.Mesh(new T.PlaneGeometry(size,size),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}))};
const glowTex=canvasTex(128,(g,s)=>{const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,255,255,.75)');r.addColorStop(.4,'rgba(255,255,255,.22)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,s,s)});
const glow=(color,s)=>{const m=new T.Sprite(new T.SpriteMaterial({map:glowTex,color,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:.6}));m.scale.setScalar(s);return m};
const eye=(r,z,flat)=>{const e=grp(),b=new T.Mesh(new T.SphereGeometry(r,16,12),new T.MeshBasicMaterial({color:'#43304f'})),w=new T.Mesh(new T.SphereGeometry(r*.36,10,8),new T.MeshBasicMaterial({color:'#fff'}));b.scale.set(.85,1.1,.4);w.position.set(r*.25,r*.45,Math.sign(z)*r*.35);e.add(b,w);return e};


/* ---------- Lumi ---------- */
export const COATS={lumi:{w:'#fffaf6',n:'#fff3f0',m:'#ffc3cd',h:'#d3c3f0',r:['#ffb9c6','#ffd3a8','#fff0a6','#bfe8c4','#b4def2','#d3c3f0']},freundin:{w:'#d9f1ee',n:'#cbe9e8',m:'#ffd3a8',h:'#ffb9c6',r:['#b4def2','#d3c3f0','#ffb9c6','#b4def2','#d3c3f0','#ffb9c6']}};
export const makeLumi=(coat='lumi')=>{const C=COATS[coat],w=C.w,L=grp(),legs=[],eyes=[];
 L.add(mesh(hull([[-.72,.98,.14],[-.82,.74,.1],[.5,1.02,.16],[.72,.72,.1],[-.58,.5,.24],[.52,.46,.24],[-.35,.8,.36],[.3,.78,.36],[0,.44,.2]]),w));
 L.add(mesh(hull([[.2,1,.15],[.7,.72,.16],[.42,1.6,.13],[.86,1.45,.14]]),C.n));
 const H=grp();H.position.set(.6,1.5,0);
 H.add(mesh(hull([[-.24,.05,.26],[-.16,.5,.17],[-.02,-.17,.16],[.3,.5,.19],[.42,.12,.33],[.34,-.16,.2],[.8,.02,.13],[.76,-.18,.12]]),w));
 H.add(mesh(hull([[.7,.09,.16],[.68,-.2,.15],[.96,-.01,.1],[.92,-.17,.09]]),C.m));
 const horn=mesh(refold(new T.ConeGeometry(.12,.72,5,3)),'#ffd98a');horn.position.set(.27,.82,0);horn.rotation.z=-.3;H.add(horn);
 for(const s of[1,-1]){const e=mesh(hull([[-.12,.4,.1*s],[.08,.42,.12*s],[0,.42,.25*s],[-.08,.78,.24*s]],false),'#ffd3dc');H.add(e);const y=eye(.1,s);y.position.set(.42,.17,.325*s);y.rotation.y=s*.18;H.add(y);eyes.push(y)}
 C.r.forEach((c,i)=>{const m=mesh(hull([[-.02,.13,.09],[-.02,-.13,.09],[.14,0,0],[-.42,-.12,0]]),c);m.position.set([.1,-.14,-.27,-.33,-.37,-.42][i],[.52,.44,.22,-.02,-.24,-.44][i],0);m.rotation.z=[-1.1,-.6,-.2,0,.1,.2][i];H.add(m)});
 L.add(H);const tail=grp();tail.position.set(-.74,.86,0);[5,4,3,1,0].map(i=>C.r[i]).forEach((c,i)=>{const m=mesh(hull([[0,0,.03],[-.4,.13,.1],[-.4,-.12,.1],[-.88,0,0]]),c);m.rotation.z=.85-i*.36;m.position.z=(i-2)*.025;tail.add(m)});L.add(tail);
 for(const[x,z]of[[.44,.2],[.44,-.2],[-.52,.2],[-.52,-.2]]){const g=grp(mesh(hull([[-.14,0,.1],[.14,0,.1],[-.09,-.42,.075],[.1,-.42,.075]]),w),mesh(hull([[-.1,-.4,.085],[.11,-.4,.085],[-.12,-.58,.1],[.14,-.58,.1]]),C.h));g.position.set(x,.58,z);legs.push(g);L.add(g)}
 return{g:L,H,tail,legs,eyes,turn:-.55}};

/* ---------- Landschaft ---------- */
const tree=(c,h=1)=>{const g=grp(put(mesh(cyl(.08,.12,.5,5),'#d9b8a4'),0,.25));for(let i=0;i<3;i++){const k=mesh(refold(new T.ConeGeometry(.52-.12*i,.62,6)),c);k.position.y=.65+i*.36;k.rotation.y=i*.5;g.add(k)}g.scale.setScalar(h);return g};
const rockIsland=(r,c)=>{const g=grp(),n=Math.round(6+r*3),top=[],mid=[],t=[],u=[];for(let i=0;i<n;i++){const a=i/n*2*PI,k=r*rnd(1.1,.88);top.push(V(Math.cos(a)*k,0,Math.sin(a)*k*.8));mid.push(V(Math.cos(a+.2)*k*.62,-r*rnd(.75,.45),Math.sin(a+.2)*k*.5))}const C=V(0,.08,0),D=V(.1,-r*1.35,0);for(let i=0;i<n;i++){const j=(i+1)%n;t.push([C,top[j],top[i]]);const lo=v=>v.clone().add(V(0,-.16,0));t.push([top[i],top[j],lo(top[j])],[top[i],lo(top[j]),lo(top[i])]);u.push([lo(top[i]),lo(top[j]),mid[i]],[lo(top[j]),mid[j],mid[i]],[mid[i],mid[j],D])}g.add(mesh(fold(t,.1),c),mesh(fold(u,.24),'#ffdccb'));return g};
const puff=(s,c='#fff',o={})=>{const g=grp();for(const[x,y,z,r]of[[0,0,0,.62],[-.6,-.12,.05,.42],[.6,-.1,0,.46],[.25,-.14,.32,.4],[-.28,-.16,.3,.38]]){const m=mesh(refold(ico(r,1),.1),c,{line:.3,...o});m.position.set(x,y,z);m.rotation.set(x*3,r*9,z*2);m.scale.y=.72;g.add(m)}g.scale.setScalar(s);return g};
const rainbow=(r,w)=>{const g=grp();PASTEL.forEach((c,i)=>{const t=[],n=16,a=r-i*w,b=a-w;for(let k=0;k<n;k++){const p=(j,q)=>V(Math.cos(j/n*PI)*q,Math.sin(j/n*PI)*q,j%2?.14:-.14);t.push([p(k,a),p(k+1,a),p(k+1,b)],[p(k,a),p(k+1,b),p(k,b)])}g.add(mesh(fold(t,.12),c,{line:.6}))});return g};
const crane=c=>{const g=grp(mesh(hull([[.3,0,0],[-.3,0,0],[0,.12,.1],[0,-.14,.07]]),c),mesh(hull([[.2,.02,.04],[.6,.42,0],[.3,-.05,0]]),c),mesh(hull([[.56,.44,.02],[.84,.3,0],[.6,.36,0]]),'#ffc3cd'),mesh(hull([[-.2,.02,.04],[-.78,.38,0],[-.3,-.05,0]]),c)),wings=[1,-1].map(s=>{const w=grp(mesh(fold([[V(.22,0,0),V(-.02,.06,s*.45),V(-.24,0,0)],[V(.22,0,0),V(.02,0,s*1),V(-.02,.06,s*.45)],[V(-.02,.06,s*.45),V(.02,0,s*1),V(-.24,0,0)]],.2),c));w.position.y=.06;g.add(w);return w});g.userData.wings=wings;return g};


export{T,PI,V,rnd,PASTEL,PAPER,canvasTex,fold,refold,hull,mesh,put,grp,ico,cyl,star,digit,tree,rockIsland,puff,rainbow,crane};
