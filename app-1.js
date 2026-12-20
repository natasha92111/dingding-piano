"use strict";
/* ===== data ===== */
const NOTES={
 C:{name:'Do',say:'多',color:'#ef5b5b',freq:261.63,step:0,fing:1,home:'坐在小板凳上（線的下面多一條短短的線）',key:'兩個黑鍵的左邊',fn:'大拇指 1'},
 D:{name:'Re',say:'瑞',color:'#ff9f43',freq:293.66,step:1,fing:2,home:'吊在第一條線的下面',key:'兩個黑鍵的中間',fn:'食指 2'},
 E:{name:'Mi',say:'咪',color:'#ffd43b',freq:329.63,step:2,fing:3,home:'站在第一條線上',key:'兩個黑鍵的右邊',fn:'中指 3'},
 F:{name:'Fa',say:'發',color:'#4cc36b',freq:349.23,step:3,fing:4,home:'住在第一個空格裡',key:'三個黑鍵的左邊',fn:'無名指 4'},
 G:{name:'Sol',say:'嗦',color:'#4aa3ff',freq:392.0,step:4,fing:5,home:'站在第二條線上',key:'三個黑鍵的前兩個中間',fn:'小指 5'}
};
const ORDER=['C','D','E','F','G'];
const SONGS=[
 {id:'stairs',name:'爬樓梯',emoji:'🪜',seq:'C D E E D C'},
 {id:'lamb',name:'小綿羊',emoji:'🐑',seq:'E D C D E E E D D D'},
 {id:'bun',name:'熱麵包',emoji:'🥖',seq:'E D C E D C C C C C D D D D E D C'},
 {id:'lamb2',name:'小綿羊（長）',emoji:'🐏',seq:'E D C D E E E D D D E G G'},
 {id:'five',name:'五指爬山',emoji:'⛰️',seq:'C D E F G G F E D C'}
];
const STICKERS=['🐶','🐱','🐰','🐻','🐼','🦊','🐸','🐥','🦄','🐙','🐳','🦋','🐞','🐢','🦁','🐯','🐷','🐮','🐵','🦒','🐘','🦉','🐠','🌈'];
const R={
 q:{b:1,hits:[0],say:'塔',zh:'四分音符'},
 ee:{b:1,hits:[0,.5],say:'ti ti',zh:'八分音符'},
 r:{b:1,hits:[],say:'嗯～',zh:'休止符'},
 h:{b:2,hits:[0],say:'塔啊',zh:'二分音符'}
};
/* ===== store ===== */
const DEF={range:3,hint:'full',labels:true,voice:true,bpm:72,half:true,hv:2,voiceName:'',stars:0,rounds:0,todayRounds:0,day:'',practiceDays:[],stickers:[],box:{C:0,D:0,E:0,F:0,G:0}};
let S=load();
function load(){try{const j=JSON.parse(localStorage.getItem('dingding_v1'));if(j&&j.hv!==2){j.half=true;j.hv=2;}return Object.assign({},DEF,j||{},{box:Object.assign({},DEF.box,(j&&j.box)||{})});}catch(e){return Object.assign({},DEF,{box:Object.assign({},DEF.box)});}}
function save(){try{localStorage.setItem('dingding_v1',JSON.stringify(S));}catch(e){}}
const todayStr=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();};
if(S.day!==todayStr()){S.day=todayStr();S.todayRounds=0;save();}
const avail=()=>ORDER.slice(0,S.range);
/* ===== utils ===== */
const $=(s,el=document)=>el.querySelector(s);
const $$=(s,el=document)=>[...el.querySelectorAll(s)];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const rnd=n=>Math.floor(Math.random()*n);
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
const pick1=a=>a[rnd(a.length)];
/* ===== audio ===== */
let AC=null,master=null,OUT=null;
function setAudioPlaybackMode(recover=false){
 try{
  if(navigator.audioSession){
   if(recover){
    navigator.audioSession.type='ambient';
    setTimeout(()=>{try{navigator.audioSession.type='playback';}catch(e){}},0);
   }else navigator.audioSession.type='playback';
  }
 }catch(e){}
}
function ac(recover=false){
 setAudioPlaybackMode(recover);
 if(!AC){
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;
  AC=new C();master=AC.createGain();master.gain.value=.9;
  const cp=AC.createDynamicsCompressor();master.connect(cp);cp.connect(AC.destination);
 }
 if(AC.state==='suspended'||AC.state==='interrupted'){
  try{const p=AC.resume();if(p&&p.catch)p.catch(()=>{});}catch(e){}
 }
 return AC;
}
function testPianoSound(){
 testMediaSound();
 return true;
}
function audioState(){
 const parts=[];
 parts.push(AC?'AudioContext: '+AC.state:'AudioContext: 尚未啟動');
 try{if(navigator.audioSession)parts.push('AudioSession: '+navigator.audioSession.type);}catch(e){}
 parts.push('MediaAudio: '+(window.__mediaAudioOK===true?'可播放':window.__mediaAudioOK===false?'被阻擋':'尚未測試'));
 return parts.join(' · ');
}

/* iPhone fallback: real HTMLMediaElement audio, independent of Web Audio */
const MEDIA_TONES={};
function pcmWavURL(freq,dur=.85,kind='piano'){
 const sr=22050,n=Math.floor(sr*dur),buf=new ArrayBuffer(44+n*2),v=new DataView(buf);
 const put=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i));};
 put(0,'RIFF');v.setUint32(4,36+n*2,true);put(8,'WAVE');put(12,'fmt ');v.setUint32(16,16,true);
 v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);
 v.setUint16(32,2,true);v.setUint16(34,16,true);put(36,'data');v.setUint32(40,n*2,true);
 for(let i=0;i<n;i++){
  const t=i/sr;let s=0;
  if(kind==='piano'){
   const env=(1-Math.exp(-t/.005))*Math.exp(-5.2*t);
   s=(Math.sin(2*Math.PI*freq*t)+.38*Math.sin(4*Math.PI*freq*t)+.17*Math.sin(6*Math.PI*freq*t)+.08*Math.sin(8*Math.PI*freq*t))*.34*env;
  }else if(kind==='tick'){
   s=Math.sin(2*Math.PI*1400*t)*.45*Math.exp(-35*t);
  }else if(kind==='wood'){
   const ff=900*(1-.35*Math.min(t/.12,1));
   s=Math.sin(2*Math.PI*ff*t)*.45*Math.exp(-15*t);
  }else{
   const ff=220*Math.exp(-9*t);
   s=Math.sin(2*Math.PI*ff*t)*.7*Math.exp(-8*t);
  }
  s=Math.max(-1,Math.min(1,s));v.setInt16(44+i*2,s*32767,true);
 }
 return URL.createObjectURL(new Blob([buf],{type:'audio/wav'}));
}
function mediaAudio(key){
 if(MEDIA_TONES[key])return MEDIA_TONES[key];
 let url;
 if(NOTES[key])url=pcmWavURL(NOTES[key].freq,.58,'piano');
 else if(key==='tick')url=pcmWavURL(1400,.18,'tick');
 else if(key==='wood')url=pcmWavURL(900,.22,'wood');
 else url=pcmWavURL(220,.35,'drum');
 const a=new Audio(url);a.preload='auto';a.playsInline=true;
 MEDIA_TONES[key]=a;return a;
}
function playMedia(key,volume=1){
 try{
  setAudioPlaybackMode(true);
  const base=mediaAudio(key),a=base.cloneNode(true);
  a.volume=volume;a.currentTime=0;
  const p=a.play();
  if(p&&p.then)p.then(()=>{window.__mediaAudioOK=true;}).catch(()=>{window.__mediaAudioOK=false;});
  return true;
 }catch(e){window.__mediaAudioOK=false;return false;}
}
let MEDIA_PRIMED=false,SILENT_URL=null;
function silentWavURL(){
 if(SILENT_URL)return SILENT_URL;
 const sr=8000,n=480,buf=new ArrayBuffer(44+n*2),v=new DataView(buf);
 const put=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i));};
 put(0,'RIFF');v.setUint32(4,36+n*2,true);put(8,'WAVE');put(12,'fmt ');
 v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);
 v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);
 put(36,'data');v.setUint32(40,n*2,true);
 SILENT_URL=URL.createObjectURL(new Blob([buf],{type:'audio/wav'}));
 return SILENT_URL;
}
function primeMedia(){
 if(MEDIA_PRIMED)return;
 MEDIA_PRIMED=true;
 setAudioPlaybackMode(true);
 try{
  const a=new Audio(silentWavURL());a.preload='auto';a.playsInline=true;a.volume=1;
  const p=a.play();
  if(p&&p.catch)p.catch(()=>{MEDIA_PRIMED=false;});
  setTimeout(()=>{try{a.pause();}catch(e){}},90);
 }catch(e){MEDIA_PRIMED=false;}
 try{mediaAudio('C').load();}catch(e){}
 preloadRecorded();
}
function testMediaSound(){
 setAudioPlaybackMode(true);
 const seq=['C','E','G'];seq.forEach((k,i)=>setTimeout(()=>playMedia(k,.9),i*760));
 return true;
}

/* Recorded teacher voice: stable child-facing feedback, no system TTS */
const REC_URLS={};
async function recordedURL(name){
 if(REC_URLS[name])return REC_URLS[name];
 const res=await fetch('voice/'+name+'.b64?v=20261220-5',{cache:'force-cache'});
 if(!res.ok)throw new Error('voice '+name+' '+res.status);
 const b64=(await res.text()).trim();
 const bin=atob(b64),u8=new Uint8Array(bin.length);
 for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);
 const url=URL.createObjectURL(new Blob([u8],{type:'audio/mpeg'}));
 REC_URLS[name]=url;
 return url;
}
let ACTIVE_TEACHER=null,ACTIVE_TEACHER_TIMER=null;
function stopTeacherVoice(){
 if(ACTIVE_TEACHER_TIMER){clearTimeout(ACTIVE_TEACHER_TIMER);ACTIVE_TEACHER_TIMER=null;}
 if(ACTIVE_TEACHER){try{ACTIVE_TEACHER.pause();ACTIVE_TEACHER.currentTime=0;}catch(e){}ACTIVE_TEACHER=null;}
}
async function playRecorded(name,volume=1){
 if(!S.voice)return false;
 try{
  setAudioPlaybackMode(true);
  const url=await recordedURL(name);
  stopTeacherVoice();
  const a=new Audio(url);a.preload='auto';a.playsInline=true;a.volume=volume;
  ACTIVE_TEACHER=a;
  a.addEventListener('ended',()=>{if(ACTIVE_TEACHER===a)ACTIVE_TEACHER=null;},{once:true});
  const p=a.play();if(p&&p.then)await p;
  return true;
 }catch(e){return false;}
}
function preloadRecorded(){
 ['good','great','correct','try_again','rhythm'].forEach(n=>recordedURL(n).catch(()=>{}));
}
const RHYTHM_SEG={q:[.08,.745],h:[.845,1.72],ee:[1.82,2.365],r:[2.465,3.36]};
async function playRhythmWord(code){
 if(!S.voice)return false;
 const seg=RHYTHM_SEG[code];if(!seg)return false;
 try{
  const url=await recordedURL('rhythm');
  stopTeacherVoice();
  const a=new Audio(url);a.preload='auto';a.playsInline=true;a.volume=1;
  ACTIVE_TEACHER=a;
  await new Promise(resolve=>{
   if(a.readyState>=1)return resolve();
   a.addEventListener('loadedmetadata',resolve,{once:true});
   setTimeout(resolve,800);
  });
  a.currentTime=seg[0];
  const p=a.play();if(p&&p.then)await p;
  ACTIVE_TEACHER_TIMER=setTimeout(()=>{
   try{a.pause();}catch(e){}
   if(ACTIVE_TEACHER===a)ACTIVE_TEACHER=null;
   ACTIVE_TEACHER_TIMER=null;
  },Math.max(80,(seg[1]-seg[0])*1000));
  return true;
 }catch(e){return false;}
}
const teacherCorrect=()=>playRecorded(pick1(['correct','good','great']));
const teacherPraise=()=>playRecorded(pick1(['good','great']));
const teacherRetry=()=>playRecorded('try_again');

function piano(f,t,dur,vol,out){
 const c=ac();if(!c)return;
 [[1,1,1],[2,.5,.7],[3,.26,.5],[4,.13,.35],[5,.06,.25]].forEach(([m,a,d])=>{
  const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=f*m;
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol*a,t+.008);
  g.gain.exponentialRampToValueAtTime(.0001,t+Math.max(.1,dur*d));
  o.connect(g);g.connect(out||master);o.start(t);o.stop(t+dur*d+.1);
 });
}
function playNote(id,out,t){
 if(!out&&!t){playMedia(id,.95);return;}
 const c=ac();if(!c)return;piano(NOTES[id].freq,t||c.currentTime,1.3,.5,out);
}
function wood(t,out,v=.6){const c=ac(),o=c.createOscillator(),g=c.createGain();o.type='triangle';o.frequency.setValueAtTime(900,t);o.frequency.exponentialRampToValueAtTime(600,t+.05);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.12);o.connect(g);g.connect(out||master);o.start(t);o.stop(t+.15);}
function drumSnd(t,out,v=.8){const c=ac(),o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(220,t);o.frequency.exponentialRampToValueAtTime(70,t+.15);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.25);o.connect(g);g.connect(out||master);o.start(t);o.stop(t+.3);}
function tick(t,out,strong,v=.15){const c=ac(),o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=strong?1500:1100;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.06);o.connect(g);g.connect(out||master);o.start(t);o.stop(t+.08);}
function sfxGood(){const c=ac();if(!c)return;const t=c.currentTime;piano(660,t,.5,.3);piano(880,t+.1,.7,.3);}
function sfxOops(){const c=ac();if(!c)return;const t=c.currentTime,o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(330,t);o.frequency.exponentialRampToValueAtTime(220,t+.25);g.gain.setValueAtTime(.18,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g);g.connect(master);o.start(t);o.stop(t+.35);}
function fanfare(){const c=ac();if(!c)return;const t=c.currentTime;[261.63,329.63,392,523.25].forEach((f,i)=>piano(f,t+i*.14,1,.35));}
/* Browser TTS intentionally removed: child-facing speech uses recorded teacher audio. */
/* ===== visuals ===== */
function mascot(mood='idle',cls=''){
 return `<div class="mascot m-${mood} ${cls}"><svg viewBox="0 0 120 124" aria-hidden="true">
 <ellipse cx="40" cy="34" rx="13" ry="29" fill="#fff" stroke="#6b5b7b" stroke-width="3" transform="rotate(-8 40 34)"/>
 <ellipse cx="40" cy="36" rx="6" ry="20" fill="#ffc2d4" transform="rotate(-8 40 34)"/>
 <ellipse cx="80" cy="34" rx="13" ry="29" fill="#fff" stroke="#6b5b7b" stroke-width="3" transform="rotate(8 80 34)"/>
 <ellipse cx="80" cy="36" rx="6" ry="20" fill="#ffc2d4" transform="rotate(8 80 34)"/>
 <ellipse cx="60" cy="80" rx="43" ry="36" fill="#fff" stroke="#6b5b7b" stroke-width="3"/>
 <circle cx="35" cy="90" r="8" fill="#ffb3c6" opacity=".8"/><circle cx="85" cy="90" r="8" fill="#ffb3c6" opacity=".8"/>
 <g class="eo"><circle cx="45" cy="76" r="5.5" fill="#3b2d4a"/><circle cx="75" cy="76" r="5.5" fill="#3b2d4a"/><circle cx="47" cy="74" r="1.8" fill="#fff"/><circle cx="77" cy="74" r="1.8" fill="#fff"/></g>
 <g class="eh"><path d="M38 78 Q45 68 52 78" fill="none" stroke="#3b2d4a" stroke-width="3.5" stroke-linecap="round"/><path d="M68 78 Q75 68 82 78" fill="none" stroke="#3b2d4a" stroke-width="3.5" stroke-linecap="round"/></g>
 <ellipse cx="60" cy="85" rx="3.6" ry="2.6" fill="#ff8fab"/>
 <path class="mm" d="M52 90 Q60 99 68 90" fill="none" stroke="#3b2d4a" stroke-width="3" stroke-linecap="round"/>
 <ellipse class="ms" cx="60" cy="95" rx="7" ry="8" fill="#e5546f"/>
 <path class="mo" d="M53 98 Q60 91 67 98" fill="none" stroke="#3b2d4a" stroke-width="3" stroke-linecap="round"/>
 </svg></div>`;
}
function mood(m,ms=1200){const e=$('#stage .mascot');if(!e)return;e.className=e.className.replace(/m-(idle|happy|sing|oops)/,'m-'+m);if(m!=='idle')setTimeout(()=>{if(e.isConnected)e.className=e.className.replace(/m-(happy|sing|oops)/,'m-idle');},ms);}
const buddy=(id,sz=80)=>`<span class="buddy" style="--c:${NOTES[id].color};--sz:${sz}px"><i class="eye l"></i><i class="eye r"></i><i class="smile"></i></span>`;
const CLEF='M-8 44 C-9 56 6 56 5 42 C4 20 6 -40 8 -72 C10 -95 12 -104 17 -104 C24 -104 24 -86 12 -60 C0 -36 -20 -20 -16 0 C-12 18 12 22 20 6 C26 -8 14 -24 0 -18 C-10 -12 -8 8 4 8 C12 8 12 -6 4 -6';
function staffSVG(ids,o={}){
 const s=20,B=115,x0=96,dx=o.dx||64,n=ids.length,W=x0+n*dx+10,H=o.labels?190:168;
 let g='';
 for(let i=0;i<5;i++){const y=B-i*s;g+=`<line class="sl" x1="8" x2="${W-6}" y1="${y}" y2="${y}"/>`;}
 g+=`<g class="clef" transform="translate(48,${B-s}) scale(.83)"><path d="${CLEF}"/></g>`;
 ids.forEach((id,i)=>{
  const N=NOTES[id],x=x0+i*dx+dx/2,y=B-(N.step-2)*(s/2),st=(o.state&&o.state[i])||'',c=N.color;
  const fill=S.hint==='full'?c:'#3b2d4a';
  g+=`<g class="n ${st}" ${o.act?`data-act="${o.act}"`:''} data-n="${id}">`;
  if(id==='C')g+=`<line class="ledger" x1="${x-19}" x2="${x+19}" y1="${y}" y2="${y}"/>`;
  if(S.hint==='soft')g+=`<circle cx="${x}" cy="${y}" r="19" fill="${c}" opacity=".4"/>`;
  g+=`<circle class="ring" cx="${x}" cy="${y}" r="23"/>`;
  g+=`<ellipse cx="${x}" cy="${y}" rx="12" ry="8.6" transform="rotate(-20 ${x} ${y})" fill="${fill}" stroke="#3b2d4a" stroke-width="2.4"/>`;
  g+=`<line x1="${x+11}" x2="${x+11}" y1="${y-2}" y2="${y-3.4*s}" stroke="#3b2d4a" stroke-width="3" stroke-linecap="round"/>`;
  if(o.labels)g+=`<text class="nl" x="${x}" y="${H-14}" text-anchor="middle">${N.name}</text>`;
  if(o.act)g+=`<circle cx="${x}" cy="${y-10}" r="32" fill="transparent"/>`;
  g+='</g>';
 });
 return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="五線譜">${g}</svg>`;
}
function kbHTML(ids,o={}){
 const n=ids.length;let h=`<div class="kb">`;
 ids.forEach(id=>{const N=NOTES[id];h+=`<button class="wk" data-n="${id}" style="--c:${N.color}" aria-label="${N.name}"><span class="pad"><span>${N.name}</span></span>${o.fingers?`<em class="fg">${N.fing}</em>`:''}</button>`;});
 [['C','D'],['D','E'],['F','G']].forEach(([a,b])=>{const i=ids.indexOf(a);if(i>=0&&ids[i+1]===b)h+=`<i class="bk" style="left:${(i+1)/n*100}%"></i>`;});
 return h+'</div>';
}
function glow(id){$$('.wk').forEach(k=>k.classList.toggle('glow',k.dataset.n===id));}
/* rhythm symbols */
const INK='#4a3b5c';
function sym(c){
 if(c==='q')return `<svg viewBox="0 0 120 90"><ellipse cx="52" cy="64" rx="16" ry="11.5" transform="rotate(-22 52 64)" fill="${INK}"/><line x1="66" y1="60" x2="66" y2="12" stroke="${INK}" stroke-width="5" stroke-linecap="round"/></svg>`;
 if(c==='ee')return `<svg viewBox="0 0 120 90"><ellipse cx="30" cy="64" rx="14" ry="10" transform="rotate(-22 30 64)" fill="${INK}"/><ellipse cx="80" cy="64" rx="14" ry="10" transform="rotate(-22 80 64)" fill="${INK}"/><line x1="42" y1="60" x2="42" y2="14" stroke="${INK}" stroke-width="5"/><line x1="92" y1="60" x2="92" y2="14" stroke="${INK}" stroke-width="5"/><polygon points="40,10 94,10 94,24 40,24" fill="${INK}"/></svg>`;
 if(c==='r')return `<svg viewBox="0 0 120 90"><path d="M52 12 L70 34 L52 52 L68 68 C56 64 48 72 54 80 C58 86 68 82 66 76" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
 return `<svg viewBox="0 0 120 90"><ellipse cx="52" cy="64" rx="16" ry="11.5" transform="rotate(-22 52 64)" fill="#fff" stroke="${INK}" stroke-width="6.5"/><line x1="66" y1="60" x2="66" y2="12" stroke="${INK}" stroke-width="5" stroke-linecap="round"/></svg>`;
}
const cellHTML=(c,cls='',extra='')=>`<div class="rcell ${cls}" style="--b:${R[c].b}" ${extra}>${sym(c)}<div class="sy">${R[c].say}</div><div class="zh">${R[c].zh}</div></div>`;
const patHTML=(p,id='')=>`<div class="rpat" ${id?`id="${id}"`:''}>${p.map(c=>cellHTML(c)).join('')}</div>`;
function genPat(){
 const allow=['q','ee','r'].concat(S.half?['h']:[]);const W={q:4,ee:3.5,r:1.5,h:2.2};
 for(let tries=0;tries<200;tries++){
  let rem=4,p=[];
  while(rem>0){const ok=allow.filter(c=>R[c].b<=rem);let tot=ok.reduce((a,c)=>a+W[c],0),x=Math.random()*tot,ch=ok[0];for(const c of ok){x-=W[c];if(x<=0){ch=c;break;}}p.push(ch);rem-=R[ch].b;}
  const hits=p.reduce((a,c)=>a+R[c].hits.length,0),rests=p.filter(c=>c==='r').length;
  if(hits>=2&&rests<=1)return p;
 }
 return ['q','q','q','q'];
}
const events=p=>{let b=0,ev=[];p.forEach((c,ci)=>{R[c].hits.forEach(h=>ev.push({beat:b+h,cell:ci}));b+=R[c].b;});return ev;};
