// Lumis Ohr: erkennt gesprochene Zahlen durch Vergleich mit vorgesprochenen Mustern (MFCC + DTW).
// Läuft ganz auf dem Gerät. Gespeichert werden nur Klangmerkmale, keine Aufnahmen.
const RATE=16000,WIN=400,HOP=160,N=512,MEL=26,CEP=12;
const mel=f=>2595*Math.log10(1+f/700),hz=m=>700*(10**(m/2595)-1);
const BANK=(()=>{const lo=mel(120),hi=mel(7200),p=[...Array(MEL+2)].map((_,i)=>hz(lo+(hi-lo)*i/(MEL+1))*N/RATE);return[...Array(MEL)].map((_,m)=>{const w=[];for(let k=Math.ceil(p[m]);k<=Math.floor(p[m+2]);k++)w.push([k,k<p[m+1]?(k-p[m])/(p[m+1]-p[m]):(p[m+2]-k)/(p[m+2]-p[m+1])]);return w})})();
const HAM=[...Array(WIN)].map((_,i)=>.54-.46*Math.cos(2*Math.PI*i/(WIN-1)));
const power=x=>{const re=new Float64Array(N),im=new Float64Array(N);for(let i=0,j=0;i<N;i++){re[j]=x[i]||0;let b=N>>1;while(j&b){j^=b;b>>=1}j|=b}for(let s=2;s<=N;s<<=1){const a=-2*Math.PI/s;for(let i=0;i<N;i+=s)for(let k=0;k<s/2;k++){const c=Math.cos(a*k),d=Math.sin(a*k),q=i+k+s/2,r=re[q]*c-im[q]*d,t=re[q]*d+im[q]*c;re[q]=re[i+k]-r;im[q]=im[i+k]-t;re[i+k]+=r;im[i+k]+=t}}return re.map((r,i)=>r*r+im[i]*im[i])};
const resample=(x,rate)=>{const k=rate/RATE,n=Math.floor(x.length/k),y=new Float32Array(n);for(let i=0;i<n;i++){const a=Math.floor(i*k),b=Math.max(a+1,Math.floor((i+1)*k));let s=0;for(let j=a;j<b;j++)s+=x[j]||0;y[i]=s/(b-a)}return y};
/* Klangmerkmale: je 10 ms zwölf Werte plus ihre Veränderung; null, wenn nichts Brauchbares da ist */
export const features=(raw,rate)=>{const x=resample(raw,rate),E=[],F=[],L=[];
 for(let p=0;p+WIN<=x.length;p+=HOP){const f=new Float64Array(WIN);let e=0;for(let i=0;i<WIN;i++){const v=x[p+i]-.95*(x[p+i-1]||0);e+=x[p+i]**2;f[i]=v*HAM[i]}const s=power(f);E.push(10*Math.log10(e+1e-9));L.push(BANK.map(b=>b.reduce((a,[k,w])=>a+s[k]*w,0)))}
 const peak=L.length?Math.max(...L.map(l=>Math.max(...l))):0;for(const q of L){const l=q.map(v=>Math.log(1e-9+v+peak*1e-3));F.push([...Array(CEP)].map((_,c)=>l.reduce((a,v,m)=>a+v*Math.cos(Math.PI*(c+1)*(m+.5)/MEL),0)*(1+.35*(c+1)/2)/MEL))}
 if(!E.length)return null;const top=Math.max(...E),quiet=[...E].sort((p,q)=>p-q)[Math.floor(E.length*.1)],ok=E.map(e=>e>Math.max(top-30,Math.min(top-12,quiet+5)));const a=ok.indexOf(true),b=ok.lastIndexOf(true);if(b-a<7)return null;const S=F.slice(Math.max(0,a-3),b+4);
 const mean=S[0].map((_,c)=>S.reduce((q,f)=>q+f[c],0)/S.length),sd=S[0].map((_,c)=>Math.sqrt(S.reduce((q,f)=>q+(f[c]-mean[c])**2,0)/S.length)+.05);
 const Z=S.map(f=>f.map((v,c)=>(v-mean[c])/sd[c]));return Z.map((f,i)=>{const n=Z[Math.min(Z.length-1,i+2)],p=Z[Math.max(0,i-2)];return[...f,...f.map((_,c)=>(n[c]-p[c])*.6)].map(v=>+v.toFixed(2))})};
/* Abstand zweier Wörter, unabhängig vom Sprechtempo */
export const dtw=(A,B)=>{const n=A.length,m=B.length,band=Math.max(12,Math.abs(n-m)+8,Math.round(Math.max(n,m)*.3));let P=new Float64Array(m+1).fill(Infinity);P[0]=0;for(let i=1;i<=n;i++){const Q=new Float64Array(m+1).fill(Infinity),c=i*m/n;for(let j=Math.max(1,Math.floor(c-band));j<=Math.min(m,Math.ceil(c+band));j++){let d=0;const a=A[i-1],b=B[j-1];for(let k=0;k<a.length;k++)d+=(a[k]-b[k])**2;d=Math.sqrt(d);Q[j]=Math.min(P[j]+d,Q[j-1]+d,P[j-1]+2*d)}P=Q}return P[m]/(n+m)};
export const rank=(models,f,max)=>Object.entries(models).filter(([n])=>+n<=max).map(([n,t])=>{const d=t.map(x=>dtw(x,f)).sort((a,b)=>a-b);return{n:+n,d:d.length>1?d[0]*.7+d[1]*.3:d[0]}}).sort((a,b)=>a.d-b.d);
export const FAR=3.2;
/* im Zweifel für das Kind: knapp daneben gilt als richtig */
export const judge=(models,f,n,max)=>{if(!f)return{ok:false,n:null};const r=rank(models,f,max),w=r.find(x=>x.n===n);if(!r.length||r[0].d>FAR)return{ok:false,n:null};return w&&w.d<=r[0].d*1.05?{ok:true,n}:{ok:false,n:r[0].n}};

/* ---- Speicher ---- */
const MODELS=[{},{}];
const db=()=>new Promise((r,j)=>{const q=indexedDB.open('lumi-ohr',1);q.onupgradeneeded=()=>q.result.createObjectStore('m');q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)});
export const earReady=(async()=>{if(typeof indexedDB==='undefined')return;try{const d=await db();await Promise.all([0,1].map(i=>new Promise(r=>{const q=d.transaction('m').objectStore('m').get(i);q.onsuccess=()=>{if(q.result)MODELS[i]=q.result;r()};q.onerror=r})))}catch{}})();
export const teach=async(i,m)=>{MODELS[i]=m;const d=await db();return new Promise((r,j)=>{const t=d.transaction('m','readwrite');t.objectStore('m').put(m,i);t.oncomplete=r;t.onerror=()=>j(t.error)})};
export const model=i=>MODELS[i];
export const known=(i,max)=>[...Array(max)].filter((_,j)=>MODELS[i][j+1]?.length).length;

/* ---- Mikrofon: hört auf ein Wort und endet nach kurzer Stille ---- */
let stopNow=null;export const stopListening=()=>stopNow?.();
export const listen=async(ac,onLevel=()=>{},limit=6)=>{stopListening();if(!navigator.mediaDevices?.getUserMedia)throw Error('Kein Mikrofon');
 let cancelled=false;stopNow=()=>{cancelled=true};
 const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
 if(!cancelled&&ac.state!=='running')await Promise.race([ac.resume().catch(()=>{}),new Promise(r=>setTimeout(r,800))]);
 if(cancelled){stream.getTracks().forEach(t=>t.stop());return null}
 return new Promise(done=>{const src=ac.createMediaStreamSource(stream),proc=ac.createScriptProcessor(2048,1,1),sec=2048/ac.sampleRate,buf=[];let t=0,floor=.02,on=0,talk=0,still=0,over=false;
  const end=ok=>{if(over)return;over=true;stopNow=null;clearTimeout(guard);proc.onaudioprocess=null;try{src.disconnect();proc.disconnect()}catch{}stream.getTracks().forEach(q=>q.stop());onLevel(0);if(!ok)return done(null);const x=new Float32Array(buf.length*2048);buf.forEach((b,i)=>x.set(b,i*2048));done(x)};
  const guard=setTimeout(()=>end(talk>.15),(limit+3)*1000);stopNow=()=>end(false);
  proc.onaudioprocess=e=>{const b=new Float32Array(e.inputBuffer.getChannelData(0));let s=0;for(const v of b)s+=v*v;const r=Math.sqrt(s/b.length);t+=sec;if(t<.15)return;const loud=r>Math.max(.01,floor*3);if(!loud)floor=floor*.9+r*.1;onLevel(Math.min(1,r*9));buf.push(b);
   if(!talk){on=loud?on+1:0;if(on>=2)talk=2*sec;else if(buf.length>7)buf.shift();if(!talk&&t>limit)end(false)}else{talk+=sec;still=loud?0:still+sec;if(still>.45||talk>2.4)end(talk-still>.12)}};
  src.connect(proc);proc.connect(ac.destination)})};
