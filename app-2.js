/* ===== app state / router ===== */
let cur='home',curArgs={},RUN=0,KEYH=null,AGAIN=null,PH=null;
const PARENT={notesHub:'home',meet:'notesHub',quiz:'notesHub',rhythmHub:'home',tap:'rhythmHub',build:'rhythmHub',listen:'rhythmHub',songs:'home',song:'songs'};
const TITLE={home:'',notesHub:'認音符',meet:'認識音符朋友',quiz:'認音符',rhythmHub:'打節拍',tap:'跟著拍',build:'排節奏卡片',listen:'聽節奏',songs:'彈小歌',song:'彈小歌'};
function go(name,args={}){
 RUN++;cur=name;curArgs=args;KEYH=null;PH=null;
 if(OUT){try{OUT.gain.value=0;const o=OUT;setTimeout(()=>o.disconnect(),20);}catch(e){}OUT=null;}
 try{speechSynthesis.cancel();}catch(e){}
 hideOv();render();window.scrollTo(0,0);
}
function render(){
 const f={home:rHome,notesHub:rNotesHub,meet:rMeet,quiz:rQuiz,rhythmHub:rRhythmHub,tap:rTap,build:rBuild,listen:rListen,songs:rSongs,song:rSong}[cur];
 const st=$('#stage');st.innerHTML='';document.body.className=`hint-${S.hint} ${S.labels?'':'nolabel'}`;f(st,curArgs);updateTop();
}
function updateTop(){
 const t=$('#top');
 t.innerHTML=`${cur==='home'?'':'<button class="ib" data-act="back" aria-label="返回">⬅️</button>'}<div class="ttl">${TITLE[cur]}</div><div class="starc">⭐ ${S.stars}</div><button class="ib sm" id="gear" data-act="settings" aria-label="家長區">⚙️</button>`;
}
/* ===== screens ===== */
function rHome(el){
 const goal=3,dots='●'.repeat(Math.min(S.todayRounds,goal))+'○'.repeat(Math.max(0,goal-S.todayRounds));
 el.innerHTML=`<section class="home">
  <div class="hero">${mascot('idle')}<h1>叮叮的小鋼琴</h1></div>
  <div class="menu">
   <button class="mcard" style="--c:#ff7a8a" data-act="go" data-to="notesHub"><span class="ico">🎹</span><span><b>認音符</b><small>Do Re Mi</small></span></button>
   <button class="mcard" style="--c:#ffb142" data-act="go" data-to="rhythmHub"><span class="ico">🥁</span><span><b>打節拍</b><small>塔・ti ti・嗯～</small></span></button>
   <button class="mcard" style="--c:#35c7a5" data-act="go" data-to="songs"><span class="ico">🎵</span><span><b>彈小歌</b><small>跟著亮亮彈</small></span></button>
  </div>
  <div class="acts"><button class="pill big" data-act="stickers">🏅 貼紙本 ${S.stickers.length}/${STICKERS.length}</button><button class="pill big" data-act="practiceLog">📅 練習紀錄 ${S.practiceDays.length} 天</button><span class="pill big">今天 ${dots}</span></div>
 </section>`;
}
function rNotesHub(el){
 const M=[['meet','👋','認識音符朋友','每個音有顏色、有家','#ff7a8a'],['ear','👂','聽一聽，是誰？','聽聲音找朋友','#ffb142'],['eye','👀','看一看，是誰？','看五線譜找朋友','#35c7a5'],['key','🎹','找琴鍵','看譜按對琴鍵','#4aa3ff'],['real','🎼','真鋼琴時間','到真的鋼琴上彈彈看','#b085f5']];
 el.innerHTML=`<div class="hub">${M.map((m,i)=>`<button class="mcard" style="--c:${m[4]}" data-act="${m[0]==='meet'?'go':'quiz'}" data-to="meet" data-mode="${m[0]}"><span class="ico">${m[1]}</span><span><b>${m[2]}</b><small>${m[3]}</small></span><span class="num">${i+1}</span></button>`).join('')}</div>`;
}
let SEL=null;
function rMeet(el){
 const ids=avail();SEL=null;
 el.innerHTML=`<div class="meet">
  <div class="staffbox" id="sbox"></div>
  <div class="buddies">${ids.map(id=>`<button class="bcard" data-act="sel" data-n="${id}" style="--c:${NOTES[id].color}">${buddy(id,70)}<span>${NOTES[id].name}</span></button>`).join('')}</div>
  <div class="tipbox" id="tip">👆 點點看，認識每個音符朋友！</div>
  <div class="acts"><button class="pill big" data-act="climb">🪜 爬樓梯</button></div>
  ${kbHTML(ids,{fingers:true})}</div>`;
 drawMeetStaff();KEYH=id=>selNote(id);
}
function drawMeetStaff(){const ids=avail();$('#sbox').innerHTML=staffSVG(ids,{act:'sel',labels:true,state:ids.map(i=>i===SEL?'sel':'')});}
function selNote(id,silent){
 SEL=id;const N=NOTES[id];if(!silent){playNote(id);setTimeout(()=>say(id),300);}
 drawMeetStaff();mood('sing',900);
 $$('.bcard').forEach(b=>b.classList.toggle('sel',b.dataset.n===id));
 const b=$(`.bcard[data-n="${id}"] .buddy`);if(b){b.classList.remove('bounce');void b.offsetWidth;b.classList.add('bounce');}
 $('#tip').innerHTML=`<div>🏠 ${N.name} ${N.home}</div><div>🎹 在鋼琴的${N.key}</div><div>✋ 右手${N.fn}</div>`;
 glow(id);
}
async function climb(){
 const tok=RUN,ids=avail(),seq=ids.concat(ids.slice(0,-1).reverse());
 for(const id of seq){if(tok!==RUN)return;selNote(id);await sleep(750);}
 if(tok===RUN){glow(null);}
}
/* ----- quiz ----- */
let Q=null;
function pickNote(ids,last){
 const w=ids.map(n=>n===last?.2:4-Math.min(3,S.box[n]||0));let tot=w.reduce((a,b)=>a+b,0),x=Math.random()*tot;
 for(let i=0;i<ids.length;i++){x-=w[i];if(x<=0)return ids[i];}return ids[0];
}
function rQuiz(el,{mode}){
 Q={mode,n:5,done:0,target:null,wrong:false,locked:true,last:null};
 el.innerHTML=`<div class="qwrap"><div class="qhead">${mascot('idle','m-sm')}<div class="bubble" id="qb"></div></div><div class="prog" id="prog"></div><div class="qbody" id="qbody"></div><div class="qfoot" id="qfoot"></div></div>`;
 nextQ();
}
const progHTML=()=>Array.from({length:Q.n},(_,i)=>`<span class="${i<Q.done?'on':''}">★</span>`).join('');
const choicesHTML=ids=>`<div class="choices">${shuf(ids).map(id=>`<button class="choice" data-act="pick" data-n="${id}" style="--c:${NOTES[id].color}">${buddy(id,84)}<span>${NOTES[id].name}</span></button>`).join('')}</div>`;
function nextQ(){
 if(Q.done>=Q.n)return endQuiz();
 Q.wrong=false;Q.locked=false;const ids=avail(),t=pickNote(ids,Q.last);Q.target=t;Q.last=t;
 $('#prog').innerHTML=progHTML();const body=$('#qbody'),foot=$('#qfoot'),qb=$('#qb'),m=Q.mode;
 KEYH=null;
 if(m==='ear'){qb.textContent='是誰在唱歌？';body.innerHTML=`<button class="speaker" data-act="hear">🔊</button>`;foot.innerHTML=choicesHTML(ids);const tok=RUN;setTimeout(()=>{if(tok===RUN)hear();},400);}
 else if(m==='eye'){qb.textContent='這是誰呢？';body.innerHTML=`<div class="bigstaff">${staffSVG([t],{dx:120})}</div>`;foot.innerHTML=choicesHTML(ids);}
 else if(m==='key'){qb.textContent='按下它的琴鍵！';body.innerHTML=`<div class="bigstaff">${staffSVG([t],{dx:120})}</div>`;foot.innerHTML=kbHTML(ids);KEYH=id=>quizAns(id);}
 else{qb.textContent='到鋼琴上彈彈看！';body.innerHTML=`<div class="bigstaff">${staffSVG([t],{dx:120})}</div><div id="peek" style="width:100%"></div>`;foot.innerHTML=`<div class="realbtns"><button class="pill big" data-act="hear">🔊 聽一聽</button><button class="pill big" data-act="peek">👀 偷看</button><button class="pill big go" data-act="realok">✔ 彈到了！</button></div>`;}
}
function hear(){if(Q&&Q.target){playNote(Q.target);mood('sing',800);}}
function quizAns(id){
 if(!Q||Q.locked)return;playNote(id);const sel=`[data-n="${id}"]`,el=$(`#qfoot ${sel}`);
 if(id===Q.target){
  Q.locked=true;S.box[id]=Q.wrong?0:Math.min(3,(S.box[id]||0)+1);Q.done++;save();
  if(el)el.classList.add('ok');glow(null);$$('#qfoot .choice').forEach(c=>c.classList.remove('glow'));
  setTimeout(()=>say(id),300);setTimeout(sfxGood,500);setTimeout(cheer,900);mood('happy',1400);
  $('#prog').innerHTML=progHTML();setTimeout(nextQ,2100);
 }else{
  Q.wrong=true;S.box[Q.target]=0;save();sfxOops();mood('oops',900);
  if(el){el.classList.remove('no');void el.offsetWidth;el.classList.add('no');}
  setTimeout(()=>{const t=$(`#qfoot [data-n="${Q.target}"]`);if(t){if(t.classList.contains('choice'))t.classList.add('glow');else glow(Q.target);}if(Q.mode==='ear')hear();},800);
 }
}
function endQuiz(){const st=reward(Q.n);const m=Q.mode;AGAIN=()=>go('quiz',{mode:m});showResult({title:'你好棒！',stars:Q.n,sticker:st});}
function reward(n){
 S.stars+=n;S.rounds++;S.todayRounds++;
 if(!Array.isArray(S.practiceDays))S.practiceDays=[];
 const pd=todayStr();if(!S.practiceDays.includes(pd)){S.practiceDays.push(pd);if(S.practiceDays.length>120)S.practiceDays=S.practiceDays.slice(-120);}
 let st=null;const nx=STICKERS.findIndex((_,i)=>!S.stickers.includes(i));
 if(nx>=0){S.stickers.push(nx);st=STICKERS[nx];}save();updateTop();return st;
}
/* ----- songs ----- */
function rSongs(el){
 const a=avail();
 el.innerHTML=`<div class="songs">${SONGS.map(s=>{const need=[...new Set(s.seq.split(' '))],ok=need.every(n=>a.includes(n));
  return `<button class="mcard ${ok?'':'lock'}" style="--c:#35c7a5" data-act="${ok?'song':'locked'}" data-id="${s.id}"><span class="ico">${ok?s.emoji:'🔒'}</span><span><b>${s.name}</b><small>${ok?s.seq.split(' ').length+' 個音':'還沒解鎖（家長區可開）'}</small></span></button>`;}).join('')}</div>`;
}
let SG=null;
function rSong(el,{id}){
 const song=SONGS.find(s=>s.id===id);SG={song,seq:song.seq.split(' '),idx:0,hint:true,busy:false,wrong:0};
 el.innerHTML=`<div class="songwrap"><div class="shead">${mascot('idle','m-sm')}<div class="stitle">${song.emoji} ${song.name}</div></div>
  <div class="songstaff" id="sstaff"></div>
  <div class="acts"><button class="pill" data-act="demo">👂 先聽一遍</button><button class="pill on" id="hbtn" data-act="hinttog">💡 亮鍵：開</button><button class="pill" data-act="restart">↻ 重來</button></div>
  ${kbHTML(avail())}</div>`;
 KEYH=songKey;drawSong();
}
function drawSong(force){
 const per=7,st=Math.floor(SG.idx/per)*per,seg=SG.seq.slice(st,st+per);
 $('#sstaff').innerHTML=staffSVG(seg,{dx:72,state:seg.map((_,i)=>st+i<SG.idx?'done':st+i===SG.idx?'cur':'')});
 glow(SG.idx<SG.seq.length&&(force||SG.hint||SG.wrong>=2)?SG.seq[SG.idx]:null);
}
function songKey(id){
 if(SG.busy||SG.idx>=SG.seq.length)return;playNote(id);
 if(id===SG.seq[SG.idx]){SG.idx++;SG.wrong=0;mood('sing',500);
  if(SG.idx>=SG.seq.length){drawSong();glow(null);SG.busy=true;const sid=SG.song.id;setTimeout(()=>{fanfare();const st=reward(3);AGAIN=()=>go('song',{id:sid});showResult({title:'彈完囉！',stars:3,sticker:st});},700);}
  else drawSong();
 }else{SG.wrong++;sfxOops();mood('oops',800);const k=$(`.wk[data-n="${id}"]`);if(k){k.classList.remove('no');void k.offsetWidth;k.classList.add('no');}if(SG.wrong>=2)drawSong();}
}
async function demo(){
 const tok=RUN;SG.busy=true;const keep=SG.idx;
 for(let i=0;i<SG.seq.length;i++){if(tok!==RUN)return;SG.idx=i;drawSong(true);playNote(SG.seq[i]);await sleep(620);}
 if(tok!==RUN)return;SG.idx=0;SG.busy=false;drawSong();
}
