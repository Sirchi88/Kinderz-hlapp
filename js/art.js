// Gefaltete Papierbilder als SVG. "m" = linke Hälfte, die rechte wird gespiegelt und etwas dunkler.
const W='#fffaf4',P='#ffb9c6',O='#ffc08f',Y='#ffe28c',G='#a9dcb4',B='#a5d6f0',L='#cbb6f0',I='#4a3b5c',R='#d9a68c',S='#e6dcef',H='#ffcfb0';
const shade=c=>'#'+[1,3,5].map(i=>Math.round(parseInt(c.slice(i,i+2),16)*.89).toString(16).padStart(2,'0')).join('');
const flip=p=>p.split(' ').map(q=>{const[x,y]=q.split(',');return 100-x+','+y}).join(' ');
const p=(c,q)=>`<polygon points="${q}" fill="${c}" stroke="#fff" stroke-width="1" stroke-linejoin="round"/>`;
const m=(c,q)=>p(c,q)+p(shade(c),flip(q));
const e=(x,y,r=4.5)=>[x,100-x].map(v=>`<circle cx="${v}" cy="${y}" r="${r}" fill="${I}"/><circle cx="${v+r*.3}" cy="${y-r*.35}" r="${r*.35}" fill="#fff"/>`).join('');
const e1=(x,y,r=4.5)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${I}"/><circle cx="${x+r*.3}" cy="${y-r*.35}" r="${r*.35}" fill="#fff"/>`;
const starPts=(r,q,cx=50,cy=52,n=5)=>[...Array(n*2)].map((_,i)=>{const a=i*Math.PI/n-Math.PI/2,k=i%2?r*q:r;return`${(cx+Math.cos(a)*k).toFixed(1)},${(cy+Math.sin(a)*k).toFixed(1)}`});
const star=(c,r,cx=50,cy=52)=>{const a=starPts(r,.45,cx,cy);return a.map((s,i)=>p(i%2?c:shade(c),`${cx},${cy} ${s} ${a[(i+1)%10]}`)).join('')};
const ART={
hase:['Hase',m(S,'28,6 44,16 46,48 34,44')+m(P,'33,15 41,21 43,42 37,40')+m(W,'50,38 32,42 22,60 32,82 50,92')+e(37,60)+m(P,'50,68 44,68 50,75')],
fuchs:['Fuchs',m(O,'14,10 42,34 18,54')+m(I,'14,10 25,20 16,26')+m(O,'50,30 18,46 24,66 50,92')+m(W,'18,50 42,64 50,92 28,72')+e(35,57)+m(I,'50,82 43,83 50,92')],
katze:['Katze',m(L,'18,12 44,32 20,50')+m(P,'23,20 36,31 24,39')+m(L,'50,30 22,38 16,62 32,84 50,88')+m(W,'50,64 36,70 40,84 50,88')+e(35,56)+m(P,'50,66 44,66 50,72')],
baer:['Bär',m(R,'16,18 34,14 40,32 22,42')+m(R,'50,24 24,32 14,58 28,84 50,90')+m(W,'50,60 36,64 36,80 50,86')+e(35,52)+m(I,'50,62 42,62 50,70')],
eule:['Eule',m(B,'20,10 50,26 50,90 26,82 16,48')+m(W,'50,34 28,30 24,50 38,62 50,52')+e(37,45,6)+m(O,'50,50 45,54 50,64')+m(L,'16,48 30,64 30,82 20,72')],
frosch:['Frosch',m(G,'20,22 34,14 44,26 42,42 22,42')+m(G,'50,32 18,42 12,62 30,84 50,88')+e(33,29,6)+m(P,'50,66 28,62 38,74 50,78')],
maus:['Maus',m(S,'10,20 30,12 42,32 30,48 14,42')+m(P,'17,24 29,19 35,33 28,40 19,37')+m(S,'50,34 26,46 32,72 50,90')+e(39,58)+m(P,'50,82 44,84 50,91')],
schildkroete:['Schildkröte',p(G,'74,52 92,42 96,56 82,68')+p(G,'20,66 34,66 30,84 18,84')+p(G,'62,66 76,66 78,84 66,84')+p(Y,'12,66 28,36 48,66')+p(shade(Y),'28,36 62,32 48,66')+p(O,'62,32 82,66 48,66')+e1(87,52,3.5)],
fisch:['Fisch',p(L,'10,28 34,50 10,74')+p(O,'30,50 58,22 58,50')+p(shade(O),'30,50 58,50 58,78')+p(Y,'58,22 92,50 58,50')+p(shade(Y),'58,50 92,50 58,78')+e1(74,44)],
wal:['Wal',p(B,'8,20 26,28 24,44 12,38')+p(shade(B),'26,28 40,18 38,34 24,44')+p(B,'24,40 60,34 90,52 88,70 22,66')+p(W,'22,66 88,70 70,84 38,82')+e1(74,58)+p(B,'66,28 58,12 66,16 72,10')],
vogel:['Vogel',p(P,'8,40 40,50 30,66')+p(P,'30,66 40,42 74,34 70,68 48,78')+p(shade(P),'36,50 62,48 44,24')+p(P,'74,34 60,28 72,18 84,28')+p(Y,'84,24 96,30 83,32')+e1(75,27,3)],
einhorn:['Einhorn',p(Y,'60,4 66,34 54,34')+p(L,'46,22 54,34 32,44')+p(B,'40,34 46,46 22,60')+p(G,'34,50 42,60 20,78')+p(W,'46,28 70,32 66,60 40,88 28,88 40,56')+p(W,'66,32 90,58 86,72 62,66')+p(P,'82,54 92,60 87,73 76,69')+e1(66,46)],
drache:['Drache',m(L,'6,24 36,44 30,66 22,52 12,54')+m(G,'50,20 34,28 30,50 40,60 32,82 50,90')+m(Y,'50,58 42,64 40,80 50,86')+m(O,'34,28 36,10 43,24')+e(42,38)+m(P,'50,46 44,46 50,51')],
schmetterling:['Schmetterling',m(P,'48,48 10,14 8,46')+m(L,'48,48 8,46 20,60')+m(Y,'48,50 20,60 24,86 40,78')+p(I,'50,26 54,50 50,84 46,50')],
schnecke:['Schnecke',p(O,'8,84 74,72 80,40 92,46 90,80 78,88')+p(L,'22,76 16,48 38,26 48,52')+p(shade(L),'38,26 64,34 48,52')+p(P,'64,34 70,62 48,52')+p(shade(P),'70,62 50,78 22,76 48,52')+e1(85,52,3.5)+p(O,'82,41 80,28 86,42')],
fee:['Fee',m(B,'48,48 14,20 8,48 30,58')+m(B,'48,54 20,64 28,82')+m(P,'50,46 42,50 30,88 50,92')+m(W,'50,20 40,24 40,40 50,46')+m(O,'50,12 38,18 36,36 42,28 50,24')+e(45.5,34,2.2)],
pilz:['Pilz',m(W,'50,50 38,52 34,84 50,90')+m(P,'50,12 24,26 10,54 50,60')+m(W,'32,30 40,34 36,44 27,40')],
blume:['Blume',p(G,'47,54 53,54 53,94 47,94')+p(G,'53,82 74,66 70,84')+[0,1,2,3,4,5].map(i=>`<g transform="rotate(${i*60} 50 36)">${p([P,L,P,L,P,L][i],'50,36 38,16 50,4 62,16')}</g>`).join('')+p(Y,'50,27 58,32 58,41 50,46 42,41 42,32')],
stern:['Stern',star(Y,44)],
herz:['Herz',m(P,'50,30 34,14 14,22 10,44 50,88')+m('#ffd3dc','50,30 34,14 28,38')],
regenbogen:['Regenbogen',[P,O,Y,G,B].map((c,i)=>{const r=44-i*7;return[...Array(8)].map((_,k)=>{const q=(j,s)=>`${(50-Math.cos(j*Math.PI/8)*s).toFixed(1)},${(72-Math.sin(j*Math.PI/8)*s).toFixed(1)}`;return p(k%2?c:shade(c),[q(k,r),q(k+1,r),q(k+1,r-7),q(k,r-7)].join(' '))}).join('')}).join('')+m(W,'4,74 18,62 34,72 28,84 8,84')],
krone:['Krone',m(Y,'50,18 38,48 16,24 22,80 50,84')+m(P,'50,60 43,67 50,75')+m(B,'30,62 35,67 30,73 25,67')],
zauberstab:['Zauberstab',p(L,'44,50 52,56 22,94 14,88')+star(Y,32,62,34)],
schloss:['Schloss',m(W,'50,44 38,44 38,88 50,88')+m(P,'50,12 32,46 50,46')+m(S,'12,52 34,52 34,88 12,88')+m(B,'23,28 8,54 38,54')+m(L,'50,66 43,70 43,88 50,88')]
};
export const ANIMALS=['hase','fuchs','katze','baer','eule','frosch'];
export const STICKERS=Object.keys(ART);
export const nameOf=k=>ART[k][0];
export const art=k=>`<svg viewBox="0 0 100 100" aria-hidden="true">${ART[k][1]}</svg>`;
/* Würfelbilder; über 6 stehen zwei Würfel nebeneinander */
const PIP={1:[[50,50]],2:[[26,74],[74,26]],3:[[26,74],[50,50],[74,26]],4:[[26,26],[26,74],[74,26],[74,74]],5:[[26,26],[26,74],[74,26],[74,74],[50,50]],6:[[26,24],[26,50],[26,76],[74,24],[74,50],[74,76]]};
export const pips=PIP;
export const split=n=>n<=6?[n]:n===7?[4,3]:n===8?[4,4]:n===9?[5,4]:[5,5];
export const dots=n=>split(n).map(v=>`<svg class="dice" viewBox="0 0 100 100" aria-hidden="true"><rect x="3" y="3" width="94" height="94" rx="12" fill="#fff" stroke="#e6d9ea" stroke-width="4"/>${PIP[v].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="10.5" fill="${I}"/>`).join('')}</svg>`).join('');
const FOOD={erdbeere:m('#f58fa0','50,28 22,34 26,62 50,92')+m(G,'50,28 26,24 40,40 50,34')+p(G,'47,14 53,14 53,28 47,28'),karotte:m(O,'50,34 34,36 42,70 50,94')+m(G,'50,36 34,8 44,14 50,10'),apfel:m('#f79a94','50,30 28,22 14,46 28,82 50,86')+p(R,'48,12 54,12 52,30 48,30')+p(G,'54,20 74,10 70,24')};
export const food=k=>`<svg viewBox="0 0 100 100" aria-hidden="true">${FOOD[k]}</svg>`;
const ln=d=>`<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const icon={
hop:'<svg class="ic" viewBox="0 0 48 48" fill="none" stroke="#4a3b5c" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M7 34C10 8 34 6 39 28M29 24l10 6 6-10"/><path d="M4 42h12M32 42h12" stroke="#ff9fb2"/></svg>',
home:ln('<path d="M3 11 12 4l9 7M6 9.5V20h12V9.5"/>'),ear:ln('<path d="M4 9v6h4l5 4V5L8 9zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/>'),
gear:ln('<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1"/>'),
check:ln('<path d="m4 13 5.5 5.5L20 7"/>'),close:ln('<path d="M5 5l14 14M19 5 5 19"/>'),eye:ln('<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.8"/>'),
mic:ln('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),play:ln('<path d="M7 5v14l11-7z"/>'),stop:ln('<rect x="6" y="6" width="12" height="12"/>'),bin:ln('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>')};
const cloud=(x,y,c)=>`<polygon points="${[[0,14],[6,4],[15,0],[25,3],[32,13],[27,20],[5,20]].map(([a,b])=>`${x+a},${y+b}`).join(' ')}" fill="${c}" stroke="#fff"/>`;
export const cards={
blitz:`<svg viewBox="0 0 100 100" aria-hidden="true">${p('#fffdf8','20,34 60,24 64,72 26,82')+p('#e9dfe9','60,24 82,40 82,82 64,72')+p(W,'20,34 60,24 82,40 40,46')}${[[33,48],[52,43],[43,57],[35,69],[54,64]].map(([x,y])=>`<circle cx="${x}" cy="${y+1}" r="4.2" fill="${I}"/>`).join('')}${p(Y,'78,4 62,26 72,26 66,42 90,18 78,18')}</svg>`,
feed:`<svg viewBox="0 0 100 100" aria-hidden="true"><g transform="translate(4 -2) scale(.56)">${FOOD.erdbeere}</g><g transform="translate(42 4) scale(.56)">${FOOD.erdbeere}</g><g transform="translate(22 24) scale(.56)">${FOOD.erdbeere}</g>${p(R,'12,60 88,60 76,92 24,92')+p(shade(R),'50,60 88,60 76,92 50,92')}</svg>`,
hop:`<svg viewBox="0 0 100 100" aria-hidden="true">${cloud(2,70,P)+cloud(34,54,Y)+cloud(66,34,B)}<path d="M18 62Q28 34 48 48M52 46Q62 12 80 28" fill="none" stroke="${I}" stroke-width="3.5" stroke-dasharray="1 8" stroke-linecap="round"/></svg>`,
finger:`<svg viewBox="0 0 100 100" aria-hidden="true">${p(H,'30,52 28,18 38,16 41,50')+p(shade(H),'42,50 42,8 53,8 53,50')+p(H,'54,50 58,14 68,16 64,54')+p(shade(H),'65,56 74,28 83,32 74,62')+p(H,'32,70 12,48 19,40 36,56')+p(H,'30,50 52,48 50,84 36,80')+p(shade(H),'52,48 75,56 68,82 50,84')+p(L,'34,80 70,80 73,95 31,95')}</svg>`,
hear:`<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M8 40H20L36 24V76L20 60H8Z" fill="${L}" stroke="#fff"/><path d="M36 24V76L20 60V40Z" fill="${shade(L)}"/><path d="M46 38Q54 50 46 62M55 29Q69 50 55 71" fill="none" stroke="${I}" stroke-width="4.5" stroke-linecap="round"/><g transform="translate(66 34) rotate(8) scale(.32)"><rect x="0" y="0" width="100" height="100" rx="12" fill="#fff" stroke="#e6d9ea" stroke-width="5"/>${PIP[4].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="11" fill="${I}"/>`).join('')}</g></svg>`,
trace:`<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M30 26C42 8 72 14 68 36 66 48 52 50 46 50 62 50 76 58 72 76 68 94 36 96 28 78" fill="none" stroke="#fff" stroke-width="17" stroke-linecap="round"/><path d="M30 26C42 8 72 14 68 36 66 48 52 50 46 50" fill="none" stroke="${L}" stroke-width="11" stroke-linecap="round"/>${star(Y,14,46,50)}</svg>`,
album:`<svg viewBox="0 0 100 100" aria-hidden="true">${m(L,'50,26 10,18 10,80 50,88')+m(W,'50,30 16,23 16,75 50,83')}<g transform="translate(17 36) scale(.28)">${ART.herz[1]}</g><g transform="translate(55 34) scale(.3)">${ART.stern[1]}</g></svg>`};
