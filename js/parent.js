// Elternbereich: Kinder, Lernstand, Ton, Sprachaufnahmen
import{state,save,level,tired,wake,esc}from'./store.js';
import{ANIMALS,art,nameOf,icon}from'./art.js';
import{PHRASES,recorded,storeClip,dropClip,say,hush,syncNames}from'./sound.js';
const TABS=[['kids','Kinder'],['stand','Lernstand'],['ton','Ton'],['voice','Eigene Stimme']];
const seg=(id,label,val,opts)=>`<div class="row"><span id="${id}-l">${label}</span><div class="seg" role="group" aria-labelledby="${id}-l">${opts.map(([v,t])=>`<button data-set="${id}" data-v="${v}" aria-pressed="${String(v)===String(val)}">${t}</button>`).join('')}</div></div>`;
let tab='kids',rec=null,msg='',wipe=-1;
const title=(k,i)=>esc(k.name)||'Kind '+(i+1);
const views={
kids:()=>state.kids.map((k,i)=>`<section><h3>${art(k.animal)}<span id="head${i}">${title(k,i)}</span></h3>
<div class="row"><label for="pname${i}">Name</label><input id="pname${i}" data-name="${i}" value="${esc(k.name)}" placeholder="Name" maxlength="14" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false"></div>
<div class="row"><span>Tier</span><div class="ani">${ANIMALS.map(a=>`<button data-set="${i}.animal" data-v="${a}" aria-label="${nameOf(a)}" aria-pressed="${a===k.animal}">${art(a)}</button>`).join('')}</div></div>
${seg(i+'.max','Zahlen',k.max,[[3,'1–3'],[4,'1–4'],[5,'1–5'],[6,'1–6'],[8,'1–8'],[10,'1–10']])}
${seg(i+'.show','Antworten',k.show,[['augen','Würfelbilder'],['ziffer','Ziffern']])}
${seg(i+'.flash','Würfel sichtbar',k.flash,[[3,'3 Sek.'],[2,'2 Sek.'],[1.5,'1,5 Sek.'],[.8,'0,8 Sek.']])}
${seg(i+'.draw','Nach „Hör mal!“ malen',k.draw,[[true,'Ja'],[false,'Nein']])}
${seg(i+'.limit','Spielzeit',k.limit,[[0,'Ohne'],[10,'10 Min.'],[15,'15 Min.'],[20,'20 Min.'],[30,'30 Min.']])}
${tired(k)?`<p class="hint">Lumi ist für dieses Kind müde. <button class="lk" data-do="wake" data-i="${i}">Jetzt wecken</button></p>`:''}</section>`).join('')+`<p class="hint">Bei „Würfelbilder“ zählt Lumi beim Füttern laut mit, und beim Hüpfpfad löst jeder Tipp einen Hüpfer aus. Bei „Ziffern“ zählt das Kind selbst und tippt zuerst die Zielwolke an. Ist die Spielzeit um, darf die Runde noch fertig werden. Nach einer Stunde Pause ist Lumi wieder wach.</p>`,
stand:()=>state.kids.map((k,i)=>`<section><h3>${art(k.animal)}${title(k,i)}<small>${k.stickers.length} Sticker</small></h3>${[['blitz','Würfel erkennen'],['finger','Finger erkennen'],['hear','Zahl hören'],['feed','Menge abzählen'],['hop','Weiterzählen'],['trace','Ziffer schreiben']].map(([s,t])=>`<div class="lv"><span>${t}</span><div>${[...Array(s==='hop'||s==='hear'?Math.min(6,k.max):k.max)].map((_,j)=>{const l=level(k,s,j+1);return`<i class="l${l}" title="${['noch nicht geübt','braucht Übung','wird besser','sitzt'][l]}">${j+1}</i>`}).join('')}</div></div>`).join('')}
<p class="hint">${wipe===i?`Lernstand und Sticker wirklich löschen? <button class="lk" data-do="wipe" data-i="${i}">Ja, löschen</button> <button class="lk" data-do="nowipe">Abbrechen</button>`:`<button class="lk" data-do="askwipe" data-i="${i}">Lernstand und Sticker löschen</button>`}</p></section>`).join('')+`<p class="key"><i class="l0"></i>noch nicht geübt <i class="l1"></i>braucht Übung <i class="l2"></i>wird besser <i class="l3"></i>sitzt</p><p class="hint">Gezählt wird immer der erste Versuch, jeweils die letzten sechs pro Zahl. Beim Schreiben zählt, ob die Ziffer mit wenigen Unterbrechungen gelang. Beim Hüpfpfad zählt nur die Einstellung „Ziffern“.</p>`,
ton:()=>`<section>${seg('music','Musik',state.music,[[true,'An'],[false,'Aus']])}${seg('sfx','Geräusche',state.sfx,[[true,'An'],[false,'Aus']])}</section><p class="hint">Kein Ton am iPhone oder iPad? Dann ist oft der Stummschalter an. Eine schönere Computerstimme lädst du in den Geräte-Einstellungen unter Bedienungshilfen, Gesprochene Inhalte, Stimmen, Deutsch.</p>`,
voice:()=>`<p>Nimm Lumis Sätze mit deiner eigenen Stimme auf. Was fehlt, spricht weiter die Computerstimme. Am besten beginnst du mit den Zahlen.</p><p class="warn" role="status">${msg}</p><ul class="rec">${Object.entries(PHRASES).filter(([,t])=>t).map(([id,t])=>[id,esc(t)]).map(([id,t])=>`<li class="${rec?.id===id?'on':''}"><span>${t}</span>${rec?.id===id?`<button data-do="stop" aria-label="Aufnahme beenden">${icon.stop}</button>`:`<button data-do="play" data-id="${id}" aria-label="${t} anhören">${icon.play}</button><button data-do="rec" data-id="${id}" class="${recorded.has(id)?'has':''}" aria-label="${t} aufnehmen">${icon.mic}</button>${recorded.has(id)?`<button data-do="drop" data-id="${id}" aria-label="Aufnahme ${t} löschen">${icon.bin}</button>`:''}`}</li>`).join('')}</ul>`};
const record=async(id,draw)=>{hush();msg='';let stream;try{if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw 0;stream=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){msg=e?.name==='NotFoundError'?'Es wurde kein Mikrofon gefunden.':'Das Mikrofon ist hier nicht verfügbar oder nicht erlaubt. In der Claude-App geht es nicht, im Browser schon.';draw();return}
 const parts=[],r=new MediaRecorder(stream);rec={id,r,timer:setTimeout(()=>r.state==='recording'&&r.stop(),8000)};r.ondataavailable=e=>parts.push(e.data);r.onstop=async()=>{clearTimeout(rec?.timer);rec=null;stream.getTracks().forEach(t=>t.stop());try{await storeClip(id,new Blob(parts,{type:r.mimeType}));msg='';say(id)}catch{msg='Die Aufnahme konnte nicht gespeichert werden.'}draw()};r.start();draw()};
export const openParent=(root,close)=>{
 const draw=()=>{const s=root.querySelector('.pbody')?.scrollTop||0;root.innerHTML=`<div class="parent" role="dialog" aria-modal="true" aria-label="Elternbereich"><header><h2>Elternbereich</h2><button class="rb" data-do="close" aria-label="Schließen">${icon.close}</button></header><nav>${TABS.map(([k,t])=>`<button data-tab="${k}" aria-pressed="${k===tab}">${t}</button>`).join('')}</nav><div class="pbody">${views[tab]()}</div></div>`;root.querySelector('.pbody').scrollTop=s};
 root.oninput=e=>{const i=e.target.dataset.name;if(i==null)return;const k=state.kids[i],v=e.target.value.trim();if(v===k.name)return;k.name=v;state.asked=true;save();syncNames();root.querySelector('#head'+i).textContent=v||'Kind '+(+i+1);if(recorded.has('kid'+i))dropClip('kid'+i)};
 root.onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.tab){tab=d.tab;msg='';wipe=-1;root.innerHTML='';draw()}
  else if(d.set){let v=d.v;v=v==='true'?true:v==='false'?false:isNaN(v)?v:+v;const[i,f]=d.set.split('.');if(f){if(f==='animal'&&state.kids[1-i].animal===v)state.kids[1-i].animal=state.kids[i].animal;state.kids[i][f]=v}else state[i]=v;save();draw()}
  else if(d.do==='close'){if(rec)rec.r.stop();hush();root.onclick=root.oninput=null;root.innerHTML='';close()}
  else if(d.do==='wake'){wake(state.kids[d.i]);draw()}
  else if(d.do==='askwipe'){wipe=+d.i;draw()}else if(d.do==='nowipe'){wipe=-1;draw()}
  else if(d.do==='wipe'){const k=state.kids[d.i];k.log={};k.stickers=[];wipe=-1;save();draw()}
  else if(d.do==='play')say(d.id);else if(d.do==='rec'&&!rec)record(d.id,draw);else if(d.do==='stop')rec?.r.stop();
  else if(d.do==='drop')dropClip(d.id).then(draw)};draw()};
