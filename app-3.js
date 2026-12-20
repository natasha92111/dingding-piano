/* ----- rhythm ----- */
function rRhythmHub(el){
 const M=[['tap','🥁','跟著拍','聽一聽，換你拍','#ff7a8a'],['build','🧩','排節奏卡片','像拼圖一樣排節奏','#ffb142'],['listen','👂','聽節奏選圖','聽聲音，找對的圖','#35c7a5']];
 el.innerHTML=`<div class="hub">${M.map(m=>`<button class="mcard" style="--c:${m[4]}" data-act="go" data-to="${m[0]}"><span class="ico">${m[1]}</span><span><b>${m[2]}</b><small>${m[3]}</small></span></button>`).join('')}</div>
 <p class="muted" style="text-align:center">${['q','ee','r'].concat(S.half?['h']:[]).map(c=>R[c].say+' '+R[c].zh).join('　')}</p>`;
}
const untilT=async(t,tok)=>{while(AC.currentTime<t){if(tok!==RUN)return false;await sleep(25);}return tok===RUN;};
function hilite(sel,pat,T0,beat,tok,dotsSel){
 const starts=[];let b=0;pat.forEach(c=>{starts.push(b);b+=R[c].b;});
 (function f(){
  if(tok!==RUN)return;const c=$(sel);if(!c)return;const bp=(AC.currentTime-T0)/beat,on=bp>=0&&bp<4;
  [...c.children].forEach((e,i)=>e.classList.toggle('on',on&&bp>=starts[i]&&bp<starts[i]+R[pat[i]].b));
  if(dotsSel)$$(dotsSel+' span').forEach((d,i)=>d.classList.toggle('on',on&&Math.floor(bp)===i));
  if(bp<4.2)requestAnimationFrame(f);else [...c.children].forEach(e=>e.classList.remove('on'));
 })();
}
function newOut(){const c=ac();const o=c.createGain();o.connect(master);OUT=o;return o;}
const SYL={q:[[0,'塔']],ee:[[0,'踢'],[.5,'踢']],r:[[0,'嗯～']],h:[[0,'塔'],[1,'啊']]};
const voiceOK=()=>S.voice&&('speechSynthesis' in window);
function playBar(pat,T0,beat,out,v=.7){
 const c=ac(),tok=RUN;
 for(let b=0;b<4;b++)tick(T0+b*beat,out,b===0,.07);
 if(!voiceOK()){events(pat).forEach(e=>wood(T0+e.beat*beat,out,v));return;}
 try{speechSynthesis.cancel();}catch(e){}
 let b0=0;
 pat.forEach(k=>{SYL[k].forEach(([off,t])=>{const ms=Math.max(0,(T0+(b0+off)*beat-c.currentTime)*1000-120);setTimeout(()=>{if(tok===RUN)speakNow(t);},ms);});b0+=R[k].b;});
}
function speakNow(t){try{const u=new SpeechSynthesisUtterance(t);u.lang='zh-TW';const v=bestVoice();if(v)u.voice=v;u.rate=.96;u.pitch=1.00;u.volume=1;speechSynthesis.speak(u);}catch(e){}}
let TP=null;
function rTap(el){
 TP={i:0,n:4,stars:0};
 el.innerHTML=`<div class="tapwrap"><div class="qhead">${mascot('idle','m-sm')}<div class="bubble" id="qb">先聽，再拍！</div></div><div class="prog" id="prog"></div><div id="rp"></div><div class="status" id="status"></div><div class="dots" id="dots"><span>●</span><span>●</span><span>●</span><span>●</span></div><button class="drum" id="drum" aria-label="大鼓">🥁</button></div>`;
 const tok=RUN;tapLoop(tok);
}
const tprog=()=>$('#prog').innerHTML=Array.from({length:TP.n},(_,i)=>`<span class="${i<TP.i?'on':''}">★</span>`).join('');
async function tapLoop(tok){
 await sleep(500);
 for(TP.i=0;TP.i<TP.n;TP.i++){
  if(tok!==RUN)return;tprog();const pat=genPat();const ok=await tapQ(pat,tok);if(!ok)return;
 }
 if(tok!==RUN)return;TP.i=TP.n;tprog();const st=reward(TP.n);AGAIN=()=>go('tap');showResult({title:'節奏小高手！',stars:TP.n,sticker:st});
}
async function tapQ(pat,tok){
 const c=ac(),beat=60/S.bpm,out=newOut(),ev=events(pat);
 $('#rp').innerHTML=patHTML(pat,'rpat');
 const T0=c.currentTime+.6,T1=T0+4*beat,T2=T1+4*beat,TE=T2+4*beat;
 playBar(pat,T0,beat,out);for(let b=0;b<4;b++)tick(T1+b*beat,out,b===0,.25);for(let b=0;b<4;b++)tick(T2+b*beat,out,b===0,.09);
 PH={T2,TE,taps:[]};
 const st=$('#status');st.textContent='👂 聽聽看';hilite('#rpat',pat,T0,beat,tok);
 if(!await untilT(T1,tok))return false;
 for(let b=0;b<4;b++){const tb=T1+b*beat;setTimeout(()=>{if(tok===RUN)st.textContent='預備… '+(b+1);},Math.max(0,(tb-c.currentTime)*1000));}
 if(!await untilT(T2-.05,tok))return false;
 st.textContent='🥁 換你拍！';hilite('#rpat',pat,T2,beat,tok,'#dots');mood('sing',2000);
 if(!await untilT(TE+.3,tok))return false;
 const taps=PH.taps.slice();PH=null;
 const hasE=pat.includes('ee'),w=hasE?.2:.3,used=new Set();let hit=0;
 const cellHit={};
 ev.forEach(e=>{const t=T2+e.beat*beat;let bi=-1,bd=9;taps.forEach((x,i)=>{if(used.has(i))return;const d=Math.abs(x-t);if(d<=w&&d<bd){bd=d;bi=i;}});if(bi>=0){used.add(bi);hit++;cellHit[e.cell]=(cellHit[e.cell]||0)+1;}else cellHit[e.cell]=cellHit[e.cell]||0;});
 const extra=taps.length-used.size;
 const cells=[...$('#rpat').children];
 pat.forEach((cc,i)=>{const need=R[cc].hits.length;cells[i].classList.add(need===0?(extra===0?'ok':'miss'):(cellHit[i]===need?'ok':'miss'));});
 const ratio=hit/Math.max(1,ev.length);let stars=ratio>=.9&&extra<=1?3:ratio>=.6?2:1;
 if(stars===3){st.textContent='🌟 好棒！';sfxGood();mood('happy',1500);cheer();}
 else if(stars===2){st.textContent='👍 很好喔！';sfxGood();mood('happy',1500);}
 else{st.textContent='💪 有拍到喔，再來！';mood('happy',1500);}
 TP.stars+=stars;
 await sleep(2000);return tok===RUN;
}
function drumTap(d){
 const c=ac();if(!c)return;const t=c.currentTime;drumSnd(t);d.classList.add('hit');setTimeout(()=>d.classList.remove('hit'),90);
 if(PH&&t>=PH.T2-.2&&t<=PH.TE+.3)PH.taps.push(t);
}
/* builder */
let B=null;
function rBuild(el){
 B={built:[],target:genPat(),tmode:true,wins:0,busy:false};
 el.innerHTML=`<div class="bwrap"><div class="qhead">${mascot('idle','m-sm')}<div class="bubble" id="qb">照著上面排排看！</div></div>
 <div class="acts"><button class="pill on" id="m1" data-act="bmode" data-v="1">照著排</button><button class="pill" id="m0" data-act="bmode" data-v="0">自己玩</button></div>
 <div id="btarget"></div><div id="bslots"></div><div class="palette" id="bpal"></div>
 <div class="acts"><button class="pill big go" data-act="bplay">▶ 拍拍看</button><button class="pill big" data-act="bclear">🗑 清空</button></div></div>`;
 drawBuild();
}
const used=()=>B.built.reduce((a,c)=>a+R[c].b,0);
function drawBuild(){
 $('#btarget').innerHTML=B.tmode?`<div class="tbox"><div style="flex:1">${patHTML(B.target,'tgt')}</div><button class="ib" data-act="btplay" aria-label="聽目標">🔊</button></div>`:'';
 let h=B.built.map((c,i)=>cellHTML(c,'rm',`data-act="brm" data-i="${i}"`)).join('');
 for(let i=used();i<4;i++)h+=`<div class="rcell empty" style="--b:1">＋</div>`;
 $('#bslots').innerHTML=`<div class="rpat" id="bs">${h}</div>`;
 const rem=4-used();
 $('#bpal').innerHTML=['q','ee','r'].concat(S.half?['h']:[]).map(c=>`<button class="pcard" data-act="badd" data-c="${c}" ${R[c].b>rem?'disabled':''}>${sym(c)}<div class="sy">${R[c].say}</div></button>`).join('');
 $('#m1').classList.toggle('on',B.tmode);$('#m0').classList.toggle('on',!B.tmode);
}
async function playUI(pat,sel){
 const tok=RUN,c=ac(),beat=60/S.bpm,out=newOut(),T0=c.currentTime+.2;playBar(pat,T0,beat,out);hilite(sel,pat,T0,beat,tok);mood('sing',3000);await untilT(T0+4*beat,tok);return tok===RUN;
}
async function builderCheck(){
 if(B.busy)return;B.busy=true;const tok=RUN;
 if(!await playUI(B.built,'#bs')){return;}
 if(B.tmode){
  if(B.built.join()===B.target.join()){
   sfxGood();mood('happy',1500);cheer();B.wins++;$('#qb').textContent='排對了！'+'⭐'.repeat(B.wins);await sleep(1600);
   if(tok!==RUN)return;
   if(B.wins>=3){const st=reward(3);AGAIN=()=>go('build');showResult({title:'節奏設計師！',stars:3,sticker:st});B.busy=false;return;}
   B.built=[];B.target=genPat();B.busy=false;drawBuild();
  }else{
   sfxOops();$('#qb').textContent='再看看哪裡不一樣～';const cs=[...$('#bs').children];B.built.forEach((c,i)=>cs[i]&&cs[i].classList.add(c===B.target[i]?'ok':'miss'));await sleep(1500);B.busy=false;if(tok===RUN)drawBuild();
  }
 }else B.busy=false;
}
/* listen & pick */
let L=null;
function rListen(el){
 L={n:5,done:0,pat:null,opts:[],locked:true};
 el.innerHTML=`<div class="lwrap"><div class="qhead">${mascot('idle','m-sm')}<div class="bubble" id="qb">聽一聽，是哪一個？</div></div><div class="prog" id="prog"></div><div class="acts"><button class="speaker" style="width:100px;height:100px;font-size:46px" data-act="lhear">🔊</button></div><div class="opts" id="opts"></div></div>`;
 nextL();
}
function nextL(){
 if(L.done>=L.n){const st=reward(L.n);AGAIN=()=>go('listen');showResult({title:'耳朵好靈！',stars:L.n,sticker:st});return;}
 L.pat=genPat();const o=[L.pat];let g=0;while(o.length<3&&g++<100){const p=genPat();if(!o.some(x=>x.join()===p.join()))o.push(p);}
 L.opts=shuf(o);L.locked=false;
 $('#prog').innerHTML=Array.from({length:L.n},(_,i)=>`<span class="${i<L.done?'on':''}">★</span>`).join('');
 $('#opts').innerHTML=L.opts.map((p,i)=>`<button class="opt" data-act="lpick" data-i="${i}">${patHTML(p,'op'+i)}</button>`).join('');
 const tok=RUN;setTimeout(()=>{if(tok===RUN)lhear(L.pat);},500);
}
function lhear(p,sel){const c=ac(),beat=60/S.bpm,out=newOut(),T0=c.currentTime+.1;playBar(p,T0,beat,out);if(sel)hilite(sel,p,T0,beat,RUN);}
function lpick(i){
 if(L.locked)return;const p=L.opts[i],b=$(`.opt[data-i="${i}"]`);
 if(p.join()===L.pat.join()){L.locked=true;b.classList.add('ok');sfxGood();mood('happy',1400);cheer();L.done++;$('#prog').innerHTML=Array.from({length:L.n},(_,k)=>`<span class="${k<L.done?'on':''}">★</span>`).join('');setTimeout(nextL,2000);}
 else{b.classList.remove('no');void b.offsetWidth;b.classList.add('no');sfxOops();mood('oops',900);lhear(p,'#op'+i);
  setTimeout(()=>{if(L.locked)return;const k=L.opts.findIndex(x=>x.join()===L.pat.join());$(`.opt[data-i="${k}"]`).classList.add('glow');lhear(L.pat,'#op'+k);},2600);}
}
