const STORAGE_KEY = "qareeBahjaDemo_v1";
const defaultStudents = [
  // {id:"s1",name:"مريم",avatar:"👧",points:0,completed:[],badges:[],reward:"",history:[]},
  // {id:"s2",name:"أحمد",avatar:"👦",points:0,completed:[],badges:[],reward:"",history:[]},
  // {id:"s3",name:"سارة",avatar:"🧒",points:0,completed:[],badges:[],reward:"",history:[]}
];
const activities = {
  letters:{title:"حديقة الحروف",emoji:"🌱",kicker:"المستوى الأول · الحروف",instruction:"اختر الحرف الذي تبدأ به الكلمة المعروضة.",questions:[
    {prompt:"🦁 أسد",answers:["أ","ب","س","م"],correct:"أ",explain:"أحسنت! أسد تبدأ بحرف الألف."},
    {prompt:"🍌 موز",answers:["ت","م","ن","و"],correct:"م",explain:"رائع! موز تبدأ بحرف الميم."},
    {prompt:"🏠 بيت",answers:["ب","د","ر","ل"],correct:"ب",explain:"ممتاز! بيت تبدأ بحرف الباء."}
  ]},
  words:{title:"قطار الكلمات",emoji:"🚂",kicker:"المستوى الثاني · الكلمات",instruction:"اقرأ الكلمة واختر الصورة أو المعنى المناسب.",questions:[
    {prompt:"أي كلمة تناسب 🌙؟",answers:["شمس","قمر","باب","قلم"],correct:"قمر",explain:"صحيح! القمر نراه في السماء ليلًا."},
    {prompt:"أي كلمة تناسب 🐟؟",answers:["سمكة","شجرة","كتاب","بيت"],correct:"سمكة",explain:"أحسنت! هذه سمكة."},
    {prompt:"أكمل: كِـ...ـاب",answers:["ت","م","ب","س"],correct:"ت",explain:"رائع! تتكوّن كلمة كتاب."}
  ]},
  writing:{title:"أكتب وأبدع",emoji:"✍️",kicker:"المستوى الثالث · الكتابة",instruction:"اختر الكلمة المكتوبة بطريقة صحيحة.",questions:[
    {prompt:"أي كلمة مكتوبة بشكل صحيح؟",answers:["مدرسة","مدرسه؟","مذرسة","مدرسا"],correct:"مدرسة",explain:"أحسنت! مدرسة كلمة صحيحة."},
    {prompt:"اختر كلمة تبدأ بحرف (ق).",answers:["قلم","بيت","شمس","ورد"],correct:"قلم",explain:"ممتاز! قلم تبدأ بحرف القاف."},
    {prompt:"أي جملة تعبّر عن سلوك جميل؟",answers:["أحافظ على كتبي","أمزق كتبي","أزعج زميلي","أرمي النفايات"],correct:"أحافظ على كتبي",explain:"اختيار رائع! نحافظ على أدواتنا."}
  ]},
  oman:{title:"عُمان في قلبي",emoji:"🇴🇲",kicker:"هويتي العُمانية والمواطنة",instruction:"اختر الإجابة التي تعبّر عن المعرفة أو السلوك الصحيح.",questions:[
    {prompt:"ما اسم وطننا؟",answers:["عُمان","البحر","الحديقة","المدرسة"],correct:"عُمان",explain:"أحسنت! وطننا العزيز هو سلطنة عُمان."},
    {prompt:"كيف نحافظ على بيئة مدرستنا؟",answers:["نرمي النفايات","نحافظ على النظافة","نكسر النباتات","نهدر الماء"],correct:"نحافظ على النظافة",explain:"رائع! النظافة مسؤولية الجميع."},
    {prompt:"كيف أتعامل مع زميلي؟",answers:["أساعده وأحترمه","أسخر منه","أمنعه من اللعب","أرفع صوتي عليه"],correct:"أساعده وأحترمه",explain:"ممتاز! الاحترام والتعاون من قيم المواطنة."}
  ]}
};
const badgeDefinitions = [
  {id:"first",name:"بداية موفقة",emoji:"🌟",test:s=>s.completed.length>=1},
  {id:"letters",name:"بطل الحروف",emoji:"🔤",test:s=>s.completed.includes("letters")},
  {id:"reader",name:"قارئ مبدع",emoji:"📚",test:s=>s.completed.includes("words")},
  {id:"writer",name:"كاتب صغير",emoji:"✍️",test:s=>s.completed.includes("writing")},
  {id:"oman",name:"فخر عُمان",emoji:"🇴🇲",test:s=>s.completed.includes("oman")},
  {id:"star",name:"جامع النجوم",emoji:"🏆",test:s=>s.points>=30}
];
let state = loadState();
let activeActivity = null, questionIndex = 0, questionCorrect = false, currentStudentId = state.students[0]?.id;
const $ = id => document.getElementById(id);
function loadState(){
  try { const saved=JSON.parse(localStorage.getItem(STORAGE_KEY)); if(saved?.students?.length) return saved; } catch(e){}
  return {students:structuredClone(defaultStudents),classStars:0};
}
function saveState(){ localStorage.setItem(STORAGE_KEY,JSON.stringify(state)); }
function student(){ return state.students.find(s=>s.id===currentStudentId)||state.students[0]; }
function completedCount(s){ return s.completed.length; }
function progress(s){ return Math.round(completedCount(s)/Object.keys(activities).length*100); }
function level(s){ const p=progress(s); return p>=100?"قارئ متميّز":p>=50?"قارئ نشيط":p>=25?"مستكشف الكلمات":"مستكشف الحروف"; }
function refresh(){
  const s=student(); if(!s)return;
  $("studentSelect").innerHTML=state.students.map(x=>`<option value="${x.id}" ${x.id===s.id?"selected":""}>${escapeHTML(x.name)}</option>`).join("");
  $("welcomeName").textContent=s.name; $("profileName").textContent=s.name; $("studentAvatar").textContent=s.avatar;
  $("studentPoints").textContent=s.points; $("profilePoints").textContent=s.points;
  $("studentCompleted").textContent=s.completed.length; $("profileDone").textContent=s.completed.length;
  $("studentBadges").textContent=s.badges.length; $("studentProgress").textContent=progress(s)+"%";
  $("readingLevel").textContent=level(s);
  $("personalProgressFill").style.width=progress(s)+"%";
  $("badgeList").innerHTML=badgeDefinitions.map(b=>`<div class="badge-item ${s.badges.includes(b.id)?"earned":""}" title="${b.name}"><span class="badge-emoji">${b.emoji}</span><small>${b.name}</small></div>`).join("");
  const steps=[
    {id:"letters",icon:"🔤",name:"عالم الحروف",sub:"أكتشف أصواتها"},
    {id:"words",icon:"🚂",name:"قطار الكلمات",sub:"أقرأ وأفهم"},
    {id:"writing",icon:"✍️",name:"أكتب وأبدع",sub:"أعبّر بقلمي"},
    {id:"oman",icon:"🇴🇲",name:"عُمان في قلبي",sub:"لغتي وهويتي"}
  ];
  $("journeyTrack").innerHTML=steps.map((x,i)=>`<div class="journey-step ${s.completed.includes(x.id)?"done":""}"><span class="step-icon">${s.completed.includes(x.id)?"✓":x.icon}</span><strong>${x.name}</strong><small>${s.completed.includes(x.id)?"تم الإنجاز":x.sub}</small></div>`).join("");
  $("classStarCount").textContent=`${state.classStars} / 30`;
  $("classProgressFill").style.width=Math.min(100,state.classStars/30*100)+"%";
  $("teamMessage").textContent=state.classStars>=30?"🎉 حققنا هدف الصف!":state.classStars>=15?"اقتربنا من الهدف!":"كل نجمة تصنع فرقًا.";
  renderTeacher();
}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function showModal(id){$(id).classList.remove("hidden");document.body.style.overflow="hidden";}
function hideModal(id){$(id).classList.add("hidden");document.body.style.overflow="";}
function toast(message){const t=$("toast");t.textContent=message;t.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove("show"),2600);}
function openActivity(id){
  activeActivity=id; questionIndex=0; questionCorrect=false;
  $("modalTitle").textContent=activities[id].title; $("modalEmoji").textContent=activities[id].emoji;
  $("modalKicker").textContent=activities[id].kicker; $("modalInstruction").textContent=activities[id].instruction;
  $("feedback").textContent="";$("feedback").className="feedback";$("nextQuestionBtn").disabled=true;
  renderQuestion();showModal("activityModal");
}
function renderQuestion(){
  const q=activities[activeActivity].questions[questionIndex];
  $("questionArea").innerHTML=`<div class="question-prompt">${q.prompt}</div><div class="answer-grid">${q.answers.map(a=>`<button class="answer-option" data-answer="${escapeHTML(a)}">${escapeHTML(a)}</button>`).join("")}</div>`;
  $("feedback").textContent="";$("feedback").className="feedback";$("nextQuestionBtn").disabled=true;
  document.querySelectorAll(".answer-option").forEach(btn=>btn.addEventListener("click",()=>chooseAnswer(btn,q)));
}
function chooseAnswer(btn,q){
  if(questionCorrect||$("nextQuestionBtn").disabled===false)return;
  const correct=btn.dataset.answer===q.correct;
  if(correct){
    questionCorrect=true;btn.classList.add("correct");$("feedback").textContent=q.explain;$("feedback").className="feedback good";
    document.querySelectorAll(".answer-option").forEach(b=>{b.disabled=true;if(b.dataset.answer===q.correct)b.classList.add("correct");});
    $("nextQuestionBtn").disabled=false;
  }else{
    btn.classList.add("wrong");$("feedback").textContent="حاول مرة أخرى، أنت تستطيع! 💪";$("feedback").className="feedback bad";
    btn.disabled=true;
  }
}
$("nextQuestionBtn").addEventListener("click",()=>{
  if(!questionCorrect)return;
  if(questionIndex<activities[activeActivity].questions.length-1){questionIndex++;questionCorrect=false;renderQuestion();}
  else finishActivity();
});
function finishActivity(){
  const s=student(),id=activeActivity;
  questionCorrect=false;
  if(!s.completed.includes(id)){
    s.completed.push(id);s.points+=10;state.classStars+=1;
    s.history.push({activity:activities[id].title,date:new Date().toLocaleDateString("ar-OM")});
    badgeDefinitions.forEach(b=>{if(b.test(s)&&!s.badges.includes(b.id))s.badges.push(b.id);});
    saveState();refresh();toast(`أحسنت يا ${s.name}! حصلت على 10 نقاط ونجمة للصف ⭐`);
  }else{toast("أعدت النشاط بنجاح! إنجازك السابق محفوظ 🌟");}
  $("questionArea").innerHTML=`<div class="question-prompt">🎉 أحسنت يا ${escapeHTML(s.name)}!</div><p class="muted" style="text-align:center">أكملت مغامرة ${activities[id].title}. واصل التعلّم لتجمع المزيد من الأوسمة.</p>`;
  $("feedback").textContent="أنت تتقدم خطوة جميلة كل يوم!";$("feedback").className="feedback good";
  $("nextQuestionBtn").textContent="العودة إلى رحلتي";$("nextQuestionBtn").disabled=false;
  $("nextQuestionBtn").onclick=()=>{hideModal("activityModal");$("nextQuestionBtn").textContent="التالي ←";$("nextQuestionBtn").onclick=null;};
}
function renderTeacher(){
  const total=state.students.length,points=state.students.reduce((a,s)=>a+s.points,0),done=state.students.reduce((a,s)=>a+s.completed.length,0);
  $("teacherSummary").innerHTML=`<div class="teacher-metric"><strong>${total}</strong><small>طلاب في النموذج</small></div><div class="teacher-metric"><strong>${points}</strong><small>مجموع النقاط</small></div><div class="teacher-metric"><strong>${done}</strong><small>أنشطة مكتملة</small></div>`;
  $("studentReportRows").innerHTML=state.students.map(s=>`<tr><td>${escapeHTML(s.name)} ${s.reward?`<br><small>🎁 ${escapeHTML(s.reward)}</small>`:""}</td><td>${s.points}</td><td>${s.completed.length} / 4</td><td>${progress(s)}%</td><td><select class="reward-select" data-reward="${s.id}"><option value="">منح تعزيز…</option><option value="قارئ متميز">قارئ متميز</option><option value="جهد رائع">جهد رائع</option><option value="متعاون مبدع">متعاون مبدع</option></select></td></tr>`).join("");
  document.querySelectorAll("[data-reward]").forEach(sel=>sel.addEventListener("change",()=>{if(sel.value){const s=state.students.find(x=>x.id===sel.dataset.reward);s.reward=sel.value;if(!s.badges.includes("teacher"))s.badges.push("teacher");saveState();refresh();toast(`تم منح ${s.name} تعزيز: ${sel.value}`);}}));
}
function openTeacher(){renderTeacher();showModal("teacherModal");}
$("studentSelect").addEventListener("change",e=>{currentStudentId=e.target.value;refresh();});
document.querySelectorAll(".activity-btn").forEach(btn=>btn.addEventListener("click",()=>openActivity(btn.dataset.activity)));
$("teacherToggle").addEventListener("click",openTeacher);$("openTeacher").addEventListener("click",openTeacher);
document.querySelectorAll("[data-close]").forEach(btn=>btn.addEventListener("click",()=>hideModal(btn.dataset.close)));
document.querySelectorAll(".modal-backdrop").forEach(bg=>bg.addEventListener("click",e=>{if(e.target===bg)hideModal(bg.id);}));
$("addStudentBtn").addEventListener("click",()=>{
  const name=prompt("اكتبي اسم الطالب أو الطالبة (للتجربة فقط):");
  if(!name||!name.trim())return;
  const id="s"+Date.now();state.students.push({id,name:name.trim(),avatar:["👧","👦","🧒","👩‍🚀"][state.students.length%4],points:0,completed:[],badges:[],reward:"",history:[]});
  currentStudentId=id;saveState();refresh();toast(`مرحبًا ${name.trim()}! تم إنشاء ملف تجريبي.`);
});
$("classRewardBtn").addEventListener("click",()=>{state.classStars+=5;saveState();refresh();toast("🎉 حصل الصف على 5 نجوم تشجيعية للتعاون!");});
$("exportReportBtn").addEventListener("click",()=>{
  const rows=[["اسم الطالب","النقاط","الأنشطة المكتملة","نسبة التقدم","التعزيز"],...state.students.map(s=>[s.name,s.points,s.completed.length,progress(s)+"%",s.reward||"—"])];
  const csv="\uFEFF"+rows.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(",")).join("\n");
  const blob=new Blob([csv],{type:"text/csv;charset=utf-8;"}),url=URL.createObjectURL(blob),a=document.createElement("a");
  a.href=url;a.download="qaree-bahja-report.csv";a.click();URL.revokeObjectURL(url);toast("تم تجهيز التقرير للتنزيل.");
});
$("resetDemoBtn").addEventListener("click",()=>{
  if(!confirm("هل تريدين إعادة جميع بيانات النموذج إلى البداية؟"))return;
  state={students:structuredClone(defaultStudents),classStars:0};currentStudentId=state.students[0].id;saveState();refresh();toast("تمت إعادة ضبط بيانات التجربة.");
});
window.addEventListener("keydown",e=>{if(e.key==="Escape"){hideModal("activityModal");hideModal("teacherModal");}});
refresh();