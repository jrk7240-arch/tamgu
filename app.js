/* 궁금해 친구 공통 동작 (2026-12-03). window.__KID 는 yuju 또는 son */
(function(){
"use strict";
const API=window.__API||"https://script.google.com/macros/s/AKfycbx3XwmBzfeoQ2-A8O3oIuXxnTnYoHr1VAACExsUpEHf-8zSel50qpp-RhIbPZo41wu5/exec";
const KID=window.__KID==="son"?"son":"yuju", SON=KID==="son", LK="guri_"+KID;
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const svg=p=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>';
const IC={mic:svg('<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4"/>'),
 up:svg('<path d="M12 19V5M5 12l7-7 7 7"/>'),plus:svg('<path d="M12 5v14M5 12h14"/>'),
 list:svg('<path d="M4 6h16M4 12h16M4 18h10"/>'),gear:svg('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1"/>'),
 on:svg('<path d="M4 9v6h4l5 4V5L8 9zM17 9a4 4 0 0 1 0 6M19.5 6.5a8 8 0 0 1 0 11"/>'),
 off:svg('<path d="M4 9v6h4l5 4V5L8 9zM17 10l4 4M21 10l-4 4"/>')};

/* ---------- 저장 ---------- */
let S={};try{S=JSON.parse(localStorage.getItem(LK)||"{}")||{}}catch(e){}
const topics=S.topics||{};
// 의준 AI는 조용하게 시작(🔊를 누르면 켜짐), 유주는 읽어 주기가 기본
let sound=SON?S.sound2===true:S.sound!==false, aiName=S.name||"", dark=S.dark;
try{localStorage.removeItem("guri-app-"+KID)}catch(e){}
function save(){
 // 오래된 대화 본문은 최근 40개만 남겨 저장 공간을 아낀다(질문 목록은 모두 남음)
 Object.values(topics).sort((a,b)=>b.t-a.t).slice(40).forEach(t=>{delete t.log;delete t.hist});
 const o={topics,name:aiName};if(dark!=null)o.dark=dark;o[SON?"sound2":"sound"]=sound;
 try{localStorage.setItem(LK,JSON.stringify(o))}catch(e){}
}
async function call(fn,a,tries,ms){
 for(let i=1;;i++){
  const c=new AbortController(),tm=setTimeout(()=>c.abort(),ms||20000);
  try{
   const r=await fetch(API,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({fn,a}),signal:c.signal});
   const j=await r.json();if(j.err)throw new Error(j.err);return j.r;
  }catch(e){if(i>=(tries||3))throw e;await new Promise(z=>setTimeout(z,900*i))}
  finally{clearTimeout(tm)}
 }
}

/* ---------- 부모용 기록 (주소 끝에 #report) ---------- */
async function report(){
 document.body.className="rep";
 document.body.innerHTML='<div class="rep-wrap"><h1>궁금해 친구 · 질문 기록</h1><div id="r">불러오는 중…</div></div>';
 const got=await Promise.all(["yuju","son"].map(k=>call("listTopics",[k]).catch(()=>null)));
 let html="";
 ["유주","의준"].forEach((nm,i)=>{
  const arr=Object.values(got[i]||{}).sort((a,b)=>b.t-a.t), wk=arr.filter(t=>t.t>Date.now()-7*864e5).length;
  html+='<h2>'+nm+' · 모두 '+arr.length+'개, 최근 7일 '+wk+'개</h2>';
  if(!got[i]){html+='<div class="item">기록을 불러오지 못했어요. 새로고침해 주세요.</div>';return}
  let day="";
  for(const t of arr){const d=new Date(t.t).toLocaleDateString("ko-KR",{month:"long",day:"numeric",weekday:"short"});
   if(d!==day){day=d;html+='<div class="day">'+d+'</div>'}
   html+='<div class="item">'+esc(t.q)+(t.path&&t.path.length?'<div class="path">→ '+t.path.map(esc).join(" → ")+'</div>':'')+'</div>'}
  if(!arr.length)html+='<div class="item">아직 질문이 없어요</div>';
 });
 $("r").innerHTML=html;
}
if(location.hash.indexOf("report")>=0){report();return}

/* ---------- 아이별 내용 ---------- */
const T=SON?{title:"의준 AI",ph:"무엇이든 물어봐",ph2:"이어서 물어봐",hello:"뭐가 궁금해?",pick:"주제",wait:"생각하는 중",
  err:"연결이 잠깐 끊겼어.",gt:"지난 대화",why:"더 깊이",link:"이어지는 질문",try:"직접 해 보기",
  acts:[["easy","더 쉽게"],["deep","더 자세히"],["quiz","퀴즈"]],shuf:"다른 질문 보기",heard:"이렇게 들었어. 맞으면 보내고, 틀리면 고쳐도 돼."}
 :{title:"유주의 꽃밭",ph:"궁금한 걸 써 봐",ph2:"또 궁금한 거 있어?",hello:"유주야, 안녕! 나는 나비 팔랑이야.\n오늘은 뭐가 궁금해?",pick:"이런 거 궁금하지 않아? 눌러 봐!",wait:"생각하고 있어",
  err:"앗, 지금 생각이 잘 안 나.",gt:"유주의 꽃밭",why:"🤔 왜 그럴까?",link:"🔗 비슷한 거",try:"🖐️ 직접 해 보기",
  acts:[["easy","🐣 더 쉽게"],["quiz","🎯 퀴즈 내 줘"]],shuf:"🎲 다른 질문 보기",heard:"이렇게 들었어! 맞으면 보내기를 눌러 줘"};
const FLOWER=["🌷","🌻","🌼","🌸","🌹","🪻","💐"];
const IDEAS=SON?{
  "총기·사격":["총알은 왜 빙글빙글 돌면서 날아가?","소염기는 무슨 일을 해?","가스총이랑 진짜 총은 뭐가 달라?","사격 선수는 왜 숨을 멈추고 쏴?","스코프는 어떻게 멀리 있는 걸 크게 보여 줘?","총은 언제 처음 만들어졌어?","반동은 왜 생기는 거야?","올림픽 사격은 어떤 종목이 있어?","총소리는 왜 그렇게 커?","양궁 화살은 왜 휘면서 날아가?"],
  "과학":["번개는 왜 지그재그로 쳐?","블랙홀에 빠지면 어떻게 돼?","얼음은 왜 물에 떠?","자석은 왜 쇠에 붙어?","현미경으로 보면 모기는 어떻게 생겼어?","소리는 우주에서 들려?","불은 왜 위로 타올라?","빛보다 빠른 게 있어?","공룡은 왜 사라졌어?"],
  "AI·게임":["너 같은 AI는 어떻게 말을 해?","AI도 틀릴 때가 있어?","AI는 꿈을 꿔?","3D 게임은 어떻게 입체로 보여?","게임 속 자동차는 어떻게 움직여?","드리프트는 진짜로 어떻게 되는 거야?","로봇은 어떻게 안 넘어지고 걸어?","게임은 왜 계속 하고 싶어져?"],
  "자전거":["로드 자전거는 왜 산악자전거보다 빨라?","기어를 바꾸면 왜 페달이 가벼워져?","자전거는 왜 달리면 안 넘어져?","투르 드 프랑스는 얼마나 달려?","로드 자전거 바퀴는 왜 얇아?","자전거는 누가 처음 만들었어?","선수들은 왜 바짝 붙어서 달려?"],
  "축구":["공은 어떻게 휘어서 날아가?","슛을 세게 차려면 발 어디로 차?","드리블은 어떻게 연습하면 늘어?","선수들은 90분을 어떻게 뛰어?","헤딩은 왜 이마로 해?","오프사이드는 왜 있는 거야?","무회전 슛은 왜 흔들려?"],
  "세계여행":["세계에서 제일 더운 나라는 어디야?","비행기는 왜 안 떨어져?","시차는 왜 생겨?","사막에도 사람이 살아?","나라마다 왜 말이 달라?","세계에서 제일 높은 건물은 어디 있어?","남극에도 나라가 있어?"],
  "요리":["고기는 왜 구우면 맛있어져?","매운맛은 왜 아프게 느껴져?","치즈는 어떻게 쭉 늘어나?","달걀은 왜 익으면 하얘져?","라면 면발은 왜 꼬불꼬불해?","빵은 왜 부풀어?"],
  "웹툰":["웹툰은 어떻게 만들어져?","그림을 이어 붙이면 왜 움직여 보여?","만화 말풍선은 누가 처음 썼어?","웹툰 작가는 하루에 얼마나 그려?","만화 주인공은 왜 눈이 커?"]
 }:{
  "🐱 동물":["고양이는 왜 골골 소리를 내?","판다는 왜 대나무를 먹어?","토끼 귀는 왜 길어?","강아지는 왜 꼬리를 흔들어?","펭귄은 안 추워?","햄스터는 왜 볼에 먹이를 넣어?","아기 고양이는 왜 눈을 감고 태어나?","돌고래는 물고기야?"],
  "🎨 그림·만들기":["물감을 섞으면 왜 새 색이 돼?","무지개 색은 왜 일곱 개야?","크레파스는 어떻게 만들어?","종이는 뭘로 만들어?","점토는 왜 말랑말랑해?","풀은 어떻게 종이를 붙여?","그림자 그림은 어떻게 그려?"],
  "🍰 디저트":["초콜릿은 뭘로 만들어?","아이스크림은 왜 금방 녹아?","솜사탕은 어떻게 부풀어?","케이크는 왜 폭신폭신해?","마카롱은 왜 알록달록해?","사탕은 왜 달아?","젤리는 왜 말랑해?"],
  "🏕️ 1박 2일":["캠핑하면 별이 왜 더 많이 보여?","모닥불은 왜 따뜻해?","까나리액젓은 왜 그렇게 짜?","텐트는 어떻게 안 무너져?","기차는 왜 그렇게 길어?","바다는 왜 짜?","산에 올라가면 왜 귀가 먹먹해?"],
  "🌸 자연":["꽃은 왜 좋은 냄새가 나?","나비는 어떻게 태어나?","비는 왜 와?","나뭇잎은 가을에 왜 빨개져?","개미는 왜 줄을 서서 가?","눈은 왜 하얘?","달은 왜 모양이 바뀌어?"],
  "🙋 내 몸":["왜 잠을 자야 해?","이는 왜 빠져?","코딱지는 왜 생겨?","배에서 왜 꼬르륵 소리가 나?","하품은 왜 따라 하게 돼?","왜 키가 커?"]
 };

/* ---------- 틀 ---------- */
document.body.className=KID;
document.body.innerHTML='<div id="app"><aside id="side"><h2>지난 대화</h2><div class="rows"></div></aside><div id="col">'+
 '<header><h1>'+(SON?'<span class="mark"></span>':'')+'<span id="ttl"></span></h1>'+
 '<button id="new" aria-label="새 질문">'+(SON?IC.plus:"🏠")+'</button><button id="snd"></button>'+
 (SON?'<button id="set" aria-label="설정">'+IC.gear+'</button>':'')+
 '<button id="hist" aria-label="'+T.gt+'">'+(SON?IC.list:"🌷 0")+'</button></header>'+
 '<main id="main"><div id="in" aria-live="polite"></div></main>'+
 '<footer><div id="heard" hidden>'+T.heard+'</div><div id="box"><button id="mic" aria-label="말로 물어보기">'+IC.mic+'</button>'+
 '<input id="q" maxlength="200" enterkeyhint="send" autocomplete="off" aria-label="질문 쓰기"><button id="go" aria-label="보내기">'+(SON?IC.up:"보내기")+'</button></div></footer></div></div>'+
 '<div id="sheet"><div class="pan" id="pan"></div></div><div id="toast" role="status"></div>';
const main=$("in"), box=$("main");
const mq=window.matchMedia("(prefers-color-scheme: dark)");
function theme(){
 if(!SON)return;const d=dark==null?mq.matches:dark;
 document.documentElement.classList.toggle("dark",d);
 const m=document.querySelector('meta[name=theme-color]');if(m)m.content=d?"#111316":"#fafafa";
}
theme();if(mq.addEventListener)mq.addEventListener("change",theme);
function title(){$("ttl").textContent=SON&&aiName?aiName:T.title;document.title=$("ttl").textContent}
title();
function toast(t){const e=$("toast");e.textContent=t;e.style.display="block";clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display="none",2600)}

/* ---------- 소리 ---------- */
const TTS=window.speechSynthesis;let voice=null;
function pickVoice(){const v=(TTS.getVoices()||[]).filter(v=>/ko/i.test(v.lang));voice=v.find(v=>/Google|Yuna|SunHi|Heami/i.test(v.name))||v[0]||null}
if(TTS){pickVoice();TTS.onvoiceschanged=pickVoice}
function hush(){if(TTS)TTS.cancel()}
function speak(t){
 if(!TTS)return;hush();
 const u=new SpeechSynthesisUtterance(t.replace(/[\u{1F300}-\u{1FAFF}☀-➿]/gu,""));u.lang="ko-KR";if(voice)u.voice=voice;u.rate=SON?1:0.92;TTS.speak(u);
}
function setSnd(){$("snd").innerHTML=SON?(sound?IC.on:IC.off):(sound?"🔊":"🔇");$("snd").setAttribute("aria-label",sound?"읽어 주기 끄기":"읽어 주기 켜기")}
setSnd();
$("snd").onclick=()=>{sound=!sound;setSnd();save();if(!sound)hush();toast(sound?"답을 소리로 읽어 줄게":"소리를 껐어")};
document.addEventListener("visibilitychange",()=>{if(document.hidden)hush()});

/* ---------- 화면 ---------- */
let cur=null,busy=false,turn=0,curTopic=null;
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
function btn(text,fn,cls){const b=el("button",cls,text);b.type="button";b.onclick=fn;return b}
function put(e,scroll){main.appendChild(e);if(scroll)e.scrollIntoView({behavior:"smooth",block:"start"});return e}
function me(t,scroll){const d=el("div","me");d.appendChild(el("div","",t));return put(d,scroll)}
function ai(t){const d=el("div","ai");if(!SON)d.appendChild(el("div","face","🦋"));d.appendChild(el("div","bub",t));return put(d)}
function waiting(){
 const d=ai("");const b=d.lastChild;b.classList.add("wait");
 b.innerHTML=(SON?'<span class="mark run"></span>':'<i></i><i></i><i></i> ')+'<span>'+T.wait+'</span>';return d;
}
const clean=s=>String(s||"").replace(/\*\*|^#+\s*/gm,"").trim();
function list(){return Object.values(topics).sort((a,b)=>b.t-a.t)}
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a}

function home(){
 turn++;cur=null;busy=false;hush();main.innerHTML="";$("q").placeholder=T.ph;
 const h=el("div");h.id="home";
 if(!SON)h.appendChild(el("div","big","🦋"));
 h.appendChild(el("h2","",T.hello));
 const last=list().find(t=>t.log&&t.log.length&&t.more&&t.more.length);
 if(last){
  h.appendChild(el("div","lab","지난번 이야기 이어 하기"));
  const w=el("div","qs"),b=btn(last.more[0],()=>{open(last);ask(last.more[0],"why")});
  b.prepend(el("small","",last.q));w.appendChild(b);h.appendChild(w);
 }
 h.appendChild(el("div","lab",T.pick));
 const ch=el("div","chips");
 for(const t of Object.keys(IDEAS)){const b=btn(t,()=>ideas(curTopic===t?null:t));b.dataset.t=t;ch.appendChild(b)}
 h.appendChild(ch);const qs=el("div","qs");qs.id="qs";h.appendChild(qs);
 h.appendChild(btn(T.shuf,()=>ideas(curTopic),"shuf"));
 put(h);box.scrollTop=0;ideas(null);side();instBtn();
}
function ideas(topic){
 curTopic=topic;
 document.querySelectorAll(".chips button").forEach(b=>{const on=b.dataset.t===topic;b.classList.toggle("on",on);b.setAttribute("aria-pressed",on)});
 const all=topic?IDEAS[topic]:[].concat(...Object.values(IDEAS));
 const seen=new Set(Object.values(topics).map(t=>t.q)), shown=new Set([...document.querySelectorAll("#qs button")].map(b=>b.textContent));
 // 이미 물어본 것과 방금 보인 것은 뒤로
 const rank=q=>(seen.has(q)?2:0)+(shown.has(q)?1:0);
 const qs=$("qs"),pick=shuffle(all).sort((a,b)=>rank(a)-rank(b)).slice(0,SON?4:3);
 qs.innerHTML="";for(const q of pick)qs.appendChild(btn(q,()=>start(q)));
}

/* ---------- 묻고 답하기 ---------- */
function start(q){
 const id="t"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
 cur={id,t:Date.now(),q,path:[],done:false,hist:[],log:[]};
 main.innerHTML="";ask(q,null);
}
function say(text){if(busy){toast("답을 만드는 중이야. 잠깐만!");return false}hush();if(cur)ask(text,"");else start(text);return true}
const LABEL={easy:"더 쉽게 알려 줘",deep:"더 자세히 알려 줘",quiz:"퀴즈 내 줘"};
async function ask(text,kind){
 if(busy||!cur)return;busy=true;hush();
 const my=++turn,t=cur;
 main.querySelectorAll(".next,.acts,.fail").forEach(e=>e.remove());
 $("q").placeholder=T.ph2;
 const mine=me(text,true),wait=waiting();
 const hist=(t.hist||[]).concat([{role:"user",content:(kind&&kind!=="again"?"["+kind+"] ":"")+text}]);
 const slow=setTimeout(()=>{const s=wait.querySelector(".bub span:last-child");if(s)s.textContent="조금만 기다려 줘"},9000);
 let r=null;
 try{r=await call("ask",[KID,hist,SON?{name:aiName}:{}],2,50000)}catch(e){}
 clearTimeout(slow);
 const here=my===turn; // 기다리는 동안 다른 화면으로 갔으면 저장만 한다
 if(!r||!r.answer){
  if(!here)return;
  wait.remove();busy=false;
  const f=ai(T.err);f.classList.add("fail");
  const a=el("div","acts");a.appendChild(btn("다시 해 보기",()=>{mine.remove();ask(text,kind)}));put(a);
  return;
 }
 const ans=clean(r.answer);
 if(r.limit){if(here){wait.remove();busy=false;ai(ans)}return}
 const isNew=!topics[t.id];topics[t.id]=t;
 t.hist=hist.concat([{role:"assistant",content:ans+(kind==="quiz"?"\n보기: 1) "+r.why+" 2) "+r.link+" 3) "+r.try:"")}]).slice(-12);
 t.log=(t.log||[]).concat([{q:text,a:ans}]).slice(-30);
 if(!isNew&&kind!=="again")t.path.push(text);
 const quiz=kind==="quiz"&&r.why&&r.link&&r.try;
 t.more=quiz||r.none?[]:[r.why,r.link,r.try].filter(Boolean);
 const bloom=!t.done&&t.path.length>=2;if(bloom)t.done=true;
 save();side();call("saveTopic",[KID,{id:t.id,t:t.t,q:t.q,path:t.path,done:t.done}]).catch(()=>{});
 if(!here)return;
 wait.remove();busy=false;ai(ans);
 if(sound)speak(quiz?ans+" 일 번, "+r.why+". 이 번, "+r.link+". 삼 번, "+r.try:ans);
 if(bloom&&!SON)put(el("div","bloom",flower(t)+" 꽃이 피었어! 꽃밭에 심어 둘게"));
 if(quiz)options([["1번",r.why,"pick"],["2번",r.link,"pick"],["3번",r.try,"pick"]]);
 else tail(ans,r);
 mine.scrollIntoView({behavior:"smooth",block:"start"});
}
function options(o){
 const nx=el("div","next");
 o.forEach((x,i)=>{if(!x[1])return;const b=btn(x[1],()=>ask(x[1],x[2]),i?"b"+(i+1):"");b.prepend(el("small","",x[0]));nx.appendChild(b)});
 if(nx.children.length)put(nx);
}
function tail(ans,r){
 const a=el("div","acts");
 if(TTS)a.appendChild(btn(SON?"듣기":"🔊 다시 듣기",()=>speak(ans)));
 for(const [k,n] of T.acts)a.appendChild(btn(n,()=>ask(LABEL[k],k)));
 put(a);
 options([[T.why,r.why,"why"],[T.link,r.link,"link"],[T.try,r.try,"try"]]);
}

/* ---------- 지난 대화 ---------- */
function open(t){
 turn++;busy=false;hush();$("sheet").classList.remove("show");
 if(!t.log||!t.log.length){ // 다른 기기에서 물어본 것: 답이 없으니 처음 질문을 다시 물어본다
  cur=t;t.hist=[];t.log=[];t.path=t.path||[];main.innerHTML="";
  ask(t.q,"again");
  return;
 }
 cur=t;main.innerHTML="";$("q").placeholder=T.ph2;
 t.log.forEach(x=>{me(x.q);ai(x.a)});
 const m=t.more||[];tail(t.log[t.log.length-1].a,{why:m[0],link:m[1],try:m[2]});
 box.scrollTop=box.scrollHeight;side();
}
function flower(t){const k=Object.keys(topics).sort();return FLOWER[Math.max(0,k.indexOf(t.id))%FLOWER.length]}
function rows(w){
 w.innerHTML="";const arr=list();
 if(!arr.length)w.appendChild(el("small","","아직 없어. 물어보면 여기에 남아."));
 for(const t of arr){const b=btn(t.q,()=>open(t),cur&&cur.id===t.id?"on":"");
  b.appendChild(el("small","",new Date(t.t).toLocaleDateString("ko-KR",{month:"long",day:"numeric"})));w.appendChild(b)}
}
function side(){if(SON)rows(document.querySelector("#side .rows"));else $("hist").textContent="🌷 "+list().filter(t=>t.done).length}
$("hist").onclick=()=>{
 const p=$("pan");p.innerHTML="";p.appendChild(el("h2","",T.gt));
 if(SON){const w=el("div","rows");rows(w);p.appendChild(w)}
 else{
  const arr=list(),n=arr.filter(t=>t.done).length;
  p.appendChild(el("p","",n?"꽃 "+n+"송이! 하나를 누르면 그 이야기를 다시 볼 수 있어":"물어보고 두 번 더 이야기하면 꽃이 피어"));
  const w=el("div","plot");
  for(const t of arr){const b=btn(t.q.length>18?t.q.slice(0,17)+"…":t.q,()=>open(t),t.done?"":"bud");b.prepend(el("b","",t.done?flower(t):"🌱"));w.appendChild(b)}
  p.appendChild(w);
 }
 $("sheet").classList.add("show");
};
if(SON)$("set").onclick=()=>{
 const p=$("pan");p.innerHTML="";p.appendChild(el("h2","","설정"));
 const l=el("label","set","AI 이름 (10글자까지)"),i=el("input");i.maxLength=10;i.value=aiName;i.placeholder=T.title;l.appendChild(i);p.appendChild(l);
 const d=el("div","set","화면"),c=el("div","chips");
 [["기기 설정대로",null],["밝게",false],["어둡게",true]].forEach(x=>{const b=btn(x[0],()=>{dark=x[1];theme();save();[...c.children].forEach(y=>y.classList.toggle("on",y===b))},(dark==null?null:dark)===x[1]?"on":"");c.appendChild(b)});
 d.appendChild(c);p.appendChild(d);
 p.appendChild(btn("저장",()=>{aiName=i.value.replace(/[^가-힣A-Za-z0-9 ]/g,"").trim();title();save();$("sheet").classList.remove("show")},"ok"));
 $("sheet").classList.add("show");
};
$("sheet").onclick=e=>{if(e.target.id==="sheet")$("sheet").classList.remove("show")};
document.addEventListener("keydown",e=>{if(e.key==="Escape")$("sheet").classList.remove("show")});

/* ---------- 쓰기·마이크 ---------- */
function send(){const v=$("q").value.trim();if(!v){$("q").focus();return}if(say(v)){$("q").value="";$("heard").hidden=true;$("q").blur()}}
$("go").onclick=send;
$("q").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.isComposing){e.preventDefault();send()}});
$("new").onclick=home;
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let rec=null;
$("mic").onclick=()=>{
 if(rec){try{rec.stop()}catch(e){}return}
 hush();rec=new SR();rec.lang="ko-KR";rec.interimResults=true;rec.continuous=false;let said="";
 $("mic").classList.add("on");$("heard").hidden=true;$("q").value="";const ph=$("q").placeholder;$("q").placeholder="듣고 있어… 말해 봐";
 const end=()=>{rec=null;$("mic").classList.remove("on");$("q").placeholder=ph;
  // 옆 사람 말이 바로 질문이 되지 않게, 들은 말을 보여 주고 보내기를 눌러야 나간다
  if(said.trim())$("heard").hidden=false};
 rec.onresult=e=>{said="";for(const x of e.results)said+=x[0].transcript;$("q").value=said};
 rec.onerror=e=>{if(e.error==="not-allowed"||e.error==="service-not-allowed")toast("마이크를 허용해 주세요 (주소창 왼쪽 자물쇠)");else if(e.error==="no-speech")toast("잘 안 들렸어. 다시 눌러서 말해 봐")};
 rec.onend=end;
 try{rec.start()}catch(e){end()}
};
if(!SR)$("mic").hidden=true;

/* ---------- 앱으로 설치 (2026-12-04): 크롬이 설치 신호를 주면 첫 화면 맨 위에 단추 ---------- */
let bip=null;
const STANDALONE=matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
function instBtn(){
 const h=$("home");if(!h||!bip||STANDALONE||$("inst"))return;
 const b=btn(SON?"📲 앱으로 설치하기":"📲 꽃밭을 앱으로 설치하기",()=>{const e=bip;if(!e)return;bip=null;e.prompt();
  e.userChoice.then(r=>{if(r.outcome==="accepted"){b.remove();toast(SON?"설치됐어! 홈 화면의 의준 AI 아이콘으로 열어 봐":"설치됐어! 홈 화면에서 꽃밭을 눌러 봐")}})},"inst");
 b.id="inst";h.prepend(b);
}
addEventListener("beforeinstallprompt",e=>{e.preventDefault();bip=e;instBtn()});
addEventListener("appinstalled",()=>{bip=null;const b=$("inst");if(b)b.remove()});

/* ---------- 시작 ---------- */
home();
call("listTopics",[KID]).then(M=>{
 if(!M)return;let ch=false;
 for(const k in M){const a=topics[k],b=M[k];
  if(!a){topics[k]=b;ch=true}
  else if((b.path||[]).length>(a.path||[]).length&&a!==cur){a.path=b.path;a.done=a.done||b.done;delete a.log;delete a.hist;delete a.more;ch=true}
  else if(b.done&&!a.done){a.done=true;ch=true}}
 if(ch){save();side()}
}).catch(()=>{});
})();
