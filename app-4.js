/* ===== overlay ===== */
function ov(h){const o=$('#ov');o.innerHTML=h;o.classList.remove('hide');}
function hideOv(){const o=$('#ov');o.classList.add('hide');o.innerHTML='';}
function showResult({title,stars,sticker}){
 const done=S.todayRounds>=3;
 ov(`<div class="modal">${mascot('happy','m-big')}<h2>${title}</h2><div class="bigstars">${'⭐'.repeat(stars)}</div>${sticker?`<div><div class="st-emoji">${sticker}</div><div class="muted">得到新貼紙！</div></div>`:''}${done?`<div class="muted">今天已經練 ${S.todayRounds} 回合囉，可以休息一下！</div>`:''}<div class="btns"><button class="pill big go" data-act="again">▶ 再玩一次</button><button class="pill big" data-act="menu">🏠 回首頁</button></div></div>`);
 confetti();
}
function confetti(){const f=$('#fx'),cols=['#ef5b5b','#ff9f43','#ffd43b','#4cc36b','#4aa3ff','#b085f5'];for(let i=0;i<40;i++){const e=document.createElement('i');e.style.left=Math.random()*100+'vw';e.style.background=cols[rnd(6)];e.style.setProperty('--dx',(Math.random()*160-80)+'px');e.style.animationDelay=Math.random()*.6+'s';f.appendChild(e);setTimeout(()=>e.remove(),3400);}}
function stickerBook(){ov(`<div class="modal"><h2>🏅 貼紙本</h2><div class="sgrid">${STICKERS.map((s,i)=>`<div class="${S.stickers.includes(i)?'':'lk'}">${s}</div>`).join('')}</div><button class="pill big" data-act="close">關閉</button></div>`);}
function storageOK(){try{const k='__dingding_test__';localStorage.setItem(k,'1');localStorage.removeItem(k);return true;}catch(e){return false;}}
function practiceLog(){
 const a=Array.isArray(S.practiceDays)?S.practiceDays.slice().reverse():[];
 const rows=a.length?a.slice(0,24).map((d,i)=>`<div class="pill" style="width:100%;justify-content:flex-start">${i===0?'🌟':'🎹'} ${d.replaceAll('-',' / ')}</div>`).join(''):'<div class="muted">完成一個練習回合後，日期就會記在這裡。</div>';
 ov(`<div class="modal"><h2>📅 練習紀錄</h2><div class="muted">共 ${a.length} 個練習日</div><div style="display:flex;flex-direction:column;gap:8px;width:100%">${rows}</div><div class="muted">這份紀錄目前儲存在這個瀏覽器／裝置中。</div><button class="pill big go" data-act="close">完成</button></div>`);
}
function parentPanel(){
 const seg=(k,opts)=>`<div class="seg">${opts.map(([v,l])=>`<button class="pill ${S[k]===v?'on':''}" data-act="set" data-k="${k}" data-v="${v}">${l}</button>`).join('')}</div>`;
 ov(`<div class="modal"><div class="panel"><h2 style="text-align:center">家長區</h2>
 <div class="row"><span>音符範圍（一次只加一個新音就好）</span>${seg('range',[[3,'Do Re Mi'],[4,'＋Fa'],[5,'＋Sol']])}</div>
 <div class="row"><span>色彩提示（熟了再慢慢淡掉）</span>${seg('hint',[['full','全彩'],['soft','淡色'],['none','黑白']])}</div>
 <div class="row"><span>琴鍵上顯示音名</span>${seg('labels',[[true,'顯示'],[false,'隱藏']])}</div>
 <div class="row"><span>真人老師錄音</span>${seg('voice',[[true,'開'],[false,'關']])}</div>
 <div class="row"><span>聲音測試</span><div class="seg">
   <button class="pill go" data-act="audiotest">🎹 測試鋼琴聲</button>
   <button class="pill" data-act="vpreview">🗣️ 測試真人回饋</button>
   <button class="pill" data-act="rpreview">🥁 測試節拍口訣</button>
 </div></div>
 <div class="row"><span>練習記憶</span><div class="muted">${storageOK()?'✅ 目前可使用本機記憶。':'⚠️ 目前瀏覽方式無法可靠寫入本機記憶。'} 完成練習後會記錄日期。</div></div>
 <div class="row"><span>節奏速度</span>${seg('bpm',[[60,'慢'],[72,'中'],[88,'快']])}</div>
 <div class="row"><span>「塔啊」長音（二分音符）</span>${seg('half',[[false,'先不要'],[true,'加入']])}</div>
 <ul><li>每次 3–5 分鐘就好，一天多次短練習比一次練很久有效。</li><li>先玩節拍暖身，再玩認音符。</li><li>老師教的說法和這裡不同時，以老師為準。</li></ul>
 <div class="btns"><button class="pill" data-act="reset">重設進度</button><button class="pill big go" data-act="close">完成</button></div>
 </div></div>`);
}
/* ===== events ===== */
document.addEventListener('pointerdown',e=>{
 primeMedia();ac();
 const k=e.target.closest('.wk');if(k){e.preventDefault();k.classList.add('down');setTimeout(()=>k.classList.remove('down'),160);if(KEYH)KEYH(k.dataset.n);else playNote(k.dataset.n);return;}
 const d=e.target.closest('#drum');if(d){e.preventDefault();drumTap(d);}
});
document.addEventListener('click',e=>{const a=e.target.closest('[data-act]');if(a)act(a.dataset.act,a);});
function act(x,a){
 const d=a.dataset;
 switch(x){
  case 'settings':parentPanel();break;
  case 'go':go(d.to);break;
  case 'back':go(PARENT[cur]||'home');break;
  case 'quiz':if(d.mode==='meet')go('meet');else go('quiz',{mode:d.mode});break;
  case 'sel':selNote(d.n);break;
  case 'climb':climb();break;
  case 'pick':quizAns(d.n);break;
  case 'hear':hear();break;
  case 'peek':{const ids=avail();$('#peek').innerHTML=kbHTML(ids);glow(Q.target);$('#qb').textContent='它是 '+NOTES[Q.target].name;KEYH=id=>playNote(id);break;}
  case 'realok':if(Q&&!Q.locked){Q.locked=true;Q.done++;mood('happy',1400);teacherCorrect();$('#prog').innerHTML=progHTML();setTimeout(nextQ,1800);}break;
  case 'song':go('song',{id:d.id});break;
  case 'locked':teacherRetry();break;
  case 'demo':demo();break;
  case 'hinttog':SG.hint=!SG.hint;a.textContent='💡 亮鍵：'+(SG.hint?'開':'關');a.classList.toggle('on',SG.hint);drawSong();break;
  case 'restart':if(SG){SG.idx=0;SG.busy=false;SG.wrong=0;drawSong();}break;
  case 'bmode':B.tmode=d.v==='1';B.built=[];$('#qb').textContent=B.tmode?'照著上面排排看！':'自己排排看！';drawBuild();break;
  case 'badd':if(B.busy)break;{const c=d.c;if(R[c].b<=4-used()){B.built.push(c);wood(ac().currentTime,null,.5);drawBuild();if(used()===4)builderCheck();}}break;
  case 'brm':if(B.busy)break;B.built.splice(+d.i,1);drawBuild();break;
  case 'bclear':if(!B.busy){B.built=[];drawBuild();}break;
  case 'bplay':if(B.built.length&&!B.busy){B.busy=true;playUI(B.built,'#bs').then(()=>{B.busy=false;});}break;
  case 'btplay':playUI(B.target,'#tgt');break;
  case 'lhear':lhear(L.pat);break;
  case 'lpick':lpick(+d.i);break;
  case 'again':if(AGAIN)AGAIN();break;
  case 'menu':go('home');break;
  case 'stickers':stickerBook();break;
  case 'practiceLog':practiceLog();break;
  case 'close':hideOv();render();break;
  case 'set':{let v=d.v;if(v==='true')v=true;else if(v==='false')v=false;else if(!isNaN(+v))v=+v;S[d.k]=v;save();parentPanel();document.body.className=`hint-${S.hint} ${S.labels?'':'nolabel'}`;break;}
  case 'audiotest':testPianoSound();break;
  case 'vpreview':teacherCorrect();break;
  case 'rpreview':{playRhythmWord('q');setTimeout(()=>playRhythmWord('ee'),850);setTimeout(()=>playRhythmWord('h'),1650);setTimeout(()=>playRhythmWord('r'),2700);break;}
  case 'reset':if(a.dataset.sure){const keep={range:S.range,hint:S.hint,labels:S.labels,voice:S.voice,bpm:S.bpm,half:S.half,hv:2};S=Object.assign({},DEF,keep,{stickers:[],box:Object.assign({},DEF.box)});S.day=todayStr();save();hideOv();go('home');}else{a.dataset.sure=1;a.textContent='再按一次確定重設';}break;
 }
}
go('home');
