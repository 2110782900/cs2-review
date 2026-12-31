"use strict";
const $ = id => document.getElementById(id);
const escapeHtml = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const safe = escapeHtml;
const topicCopy = {
  vm:["VIRTUAL MEMORY","从虚拟地址到物理地址，沿着一次访存练透页表、TLB 与内存分配。","MMU","虚拟地址 VA","物理地址 PA"],
  ecf:["EXCEPTIONAL CONTROL FLOW","追踪控制流的每一次转移，推演异常、进程与信号。","CPU","异常入口","控制转移"],
  io:["SYSTEM-LEVEL I/O","沿着文件描述符追踪一次读写，理解文件共享与重定向。","I/O","文件描述符","打开文件表"],
  net:["NETWORK PROGRAMMING","先分清概念，再逐步读懂连接、Echo 与 Tiny 静态服务代码。","TCP","客户端","服务器"],
  conc:["CONCURRENT PROGRAMMING","追踪交错执行的顺序，用信号量验证共享状态与同步条件。","SEM","线程 A","线程 B"]
};
const kind = {all:"全部",choice:"选择题",fill:"填空题",long:"大题"};
const databaseKey = "cs2-study-room.v1";
let db = {records:{},position:{}};
let storageWarn = false;
try {
  const old = JSON.parse(localStorage.getItem(databaseKey) || "null");
  if (old && old.records && old.position) db = old;
} catch { storageWarn = true; }
function save() {
  try { localStorage.setItem(databaseKey, JSON.stringify(db)); return true; }
  catch { storageWarn = true; $("progress-note").textContent="浏览器存储不可用，本次进度仅在当前页面保留。"; return false; }
}
topics.sort((a,b)=>a.number.localeCompare(b.number));
const allQuestions = topics.flatMap(t=>t.questions);
// 题库选做和个人选做各自独立，只有常规练习、进度和新抽题需要同时排除两者。
const isOptional = q=>db.optionalById?.[q.id]===true;
const core = q=>!q.supplemental && !isOptional(q);
const collections = new Set(["@homework","@conc-sprint","@conc-homework","@conc-review","@io-samples",
  "@classroom","@code","@socket","@textbook","@exam"]);
// 当前题库的所有大题都可以订正，旧轮次中的归档题保持原样。
const correctionIds = new Set(allQuestions.filter(q=>q.type==="long").map(q=>q.id));
// Archived questions remain available to an already saved practice round, but are not counted as current questions.
const byId = new Map([...allQuestions,...topics.flatMap(t=>t.archivedQuestions || [])].map(q=>[q.id,q]));
const ui = {section:"practice",topic:"vm",type:"all",group:"all",id:""};
const optionalView = ()=>ui.section==="practice" && ui.group==="@optional";
db.rounds ||= {};
function applyPaper(value) {
  document.documentElement.dataset.paper=value;
  $("paper").value=value;
}
applyPaper(db.paper==="snow"?"snow":"sage");
$("paper").onchange=e=>{db.paper=e.target.value;applyPaper(db.paper);save();};
const inRound = () => ui.section==="shuffle" || ui.section==="drill";
const activeRound = () => inRound() ? db.rounds[ui.section] : null;
let pickingRound = false;
if (db.view && ["practice","errors","shuffle","drill"].includes(db.view.section)
    && (db.view.topic==="*" || topics.some(t=>t.id===db.view.topic))) {
  ui.section=db.view.section; ui.topic=db.view.topic;
  ui.type=Object.hasOwn(kind,db.view.type)?db.view.type:"all";
  ui.group=typeof db.view.group==="string"?db.view.group:"all";
}
function record(id) { return db.records[id] || {}; }
function currentTopic() { return topics.find(t=>t.id===ui.topic); }
function pool(keepId) {
  if(inRound()) return (activeRound()?.ids || []).map(id=>byId.get(id)).filter(Boolean);
  const base = currentTopic()?.questions || allQuestions;
  if(ui.section==="errors")return base.filter(q=>record(q.id).wrongBook);
  if(optionalView() || ui.group==="@ecf-extra" || ui.group==="@network-homework")
    return base.filter(q=>matchesGroup(q,ui.group));
  if(collections.has(ui.group))return base.filter(q=>!q.supplemental);
  // 只在显示当前题时暂留刚标记的题。翻页、恢复位置和统计不沿用这个例外。
  return base.filter(q=>core(q) || (q.id===keepId && !q.supplemental));
}
function filtered(ignoreType=false,keepId) {
  const list=pool(keepId).filter(q=>matchesGroup(q,ui.group) && (ignoreType || ui.type==="all" || ui.type===q.type));
  if(ui.group==="@conc-sprint")list.sort((a,b)=>concLab.sprint.indexOf(a.id)-concLab.sprint.indexOf(b.id));
  return list;
}
// Navigation categories only; keep fine-grained question groups for related practice.
const networkSections = [
  {id:"@net-base",label:"网络基础与地址",groups:["网络与客户端服务器","地址、字节序与域名"]},
  {id:"@net-sockets",label:"套接字编程（含入门与 Echo）",groups:["连接与套接字流程","地址转换与辅助函数","Echo 客户端与服务器","套接字入门·对象与地址","套接字入门·连接与接待","套接字入门·读写与收尾"]},
  {id:"@net-web",label:"HTTP 与 Tiny",groups:["HTTP 与 Tiny 静态服务"]}
];
const homeworkIntros = {
  ecf:"按截图原号练习，缺第 11 题。第 5 题仅比较可见的 A、B 两种序列。",
  vm:"从第 3 题开始，缺第 1、2 题。第 10、11 题为多选，第 12 题为大端联合查表。",
  io:"按作业顺序练习 10 道单选。缓冲方式、fork 与重定向的先后关系已在题干中注明。"
};
function matchesGroup(q,group) {
  return group==="all" || group===q.group || (group==="@optional" && isOptional(q))
    || (group==="@io-samples" && q.sample)
    || (group==="@classroom" && q.classroom) || (group==="@code" && q.codePractice)
    || (group==="@socket" && q.socketBasics) || (group==="@textbook" && q.textbookSelected)
    || (group==="@exam" && q.examSelected)
    || (group==="@ecf-extra" && q.ecfExtra)
    || (group==="@homework" && q.homeworkNo)
    || (group==="@network-homework" && q.networkHomework)
    || (group==="@conc-homework" && q.concHomework)
    || (group==="@conc-sprint" && concLab.sprint.includes(q.id))
    || (group==="@conc-review" && q.concReview)
    || !!networkSections.find(s=>s.id===group)?.groups.includes(q.group);
}
function posKey(){return [ui.section,ui.topic,ui.type,ui.group].join("|");}
function navigate(id) { ui.id=id; if(activeRound())activeRound().current=id;else db.position[posKey()]=id; save(); render(); }
function restore() {
  if(ui.topic==="net" && !inRound()) {
    const merged=networkSections.find(s=>s.groups.includes(ui.group));
    if(merged) {
      const previous=db.position[posKey()];
      ui.group=merged.id;
      if(previous)db.position[posKey()]=previous;
    }
  }
  if(ui.group!=="all" && !optionalView() && !pool().some(q=>matchesGroup(q,ui.group))) ui.group="all";
  const list=filtered();
  const saved=inRound()?activeRound()?.current:db.position[posKey()];
  ui.id=list.some(q=>q.id===saved)?saved:(list[0]?.id || "");
  db.view={section:ui.section,topic:ui.topic,type:ui.type,group:ui.group};
  save();
  render();
}
function selectTopic(id) {ui.topic=id;ui.group="all";ui.type="all";restore();}
function section(name) {ui.section=name;pickingRound=false;selectTopic(name==="practice"?"vm":"*");}
$("practice").onclick=()=>section("practice");
$("home").onclick=e=>{e.preventDefault();section("practice");};
$("errors").onclick=()=>section("errors");
$("drill").onclick=()=>section("drill");
$("shuffle").onclick=()=>section("shuffle");
$("group").onchange=e=>{
  if(e.target.value==="@optional" || optionalView())ui.type="all";
  if(e.target.value==="@homework" || ui.group==="@homework")ui.type="all";
  if(e.target.value==="@ecf-extra" || ui.group==="@ecf-extra")ui.type="all";
  if(e.target.value.startsWith("@conc-") || ui.group.startsWith("@conc-"))ui.type="all";
  ui.group=e.target.value;restore();
};
function showIoSamples() {
  ui.section="practice";ui.topic="io";ui.type="all";ui.group="@io-samples";
  pickingRound=false;restore();
}
$("io-samples").onclick=showIoSamples;
function showCollection(group,topic=ui.topic) {
  ui.section="practice";ui.topic=topic;ui.type="all";ui.group=group;
  pickingRound=false;restore();
}
$("classroom-entry").onclick=()=>showCollection("@classroom");
$("code-entry").onclick=()=>showCollection("@code");
$("socket-entry").onclick=()=>showCollection("@socket","net");
$("homework-entry").onclick=()=>showCollection(ui.topic==="net"?"@network-homework":"@homework");
const ioExamples={"io-02":"path","io-03":"path","io-04":"line","io-09":"line","io-sample-04":"line","io-11":"rice","code-io-06":"rice"};
Object.assign(ioExamples,{
  "io-sample-02":"fork","io-12":"choose","io-13":"share","io-sample-05":"fork","io-16":"share",
  "io-sample-06":"redirect","io-19":"order","io-20":"redirect","io-sample-07":"printf","io-22":"choose",
  "io-23":"choose","io-sample-08":"printf","style-io-02":"share","style-io-03":"redirect",
  "style-io-04":"share","code-io-01":"reverse","code-io-02":"redirect","code-io-03":"redirect",
  "code-io-04":"choose","code-io-05":"choose","exam-b-5":"redirect","io-zhs-02":"printf",
  "io-zhs-05":"share","io-zhs-06":"printf","io-zhs-07":"choose","io-zhs-08":"redirect"
});
const ioPanels={"io-path":"path","io-rio":"rice","io-share":"share","io-redirect":"redirect"};
for(const [id,mode] of Object.entries(ioPanels)){
  const panel=ioLab.panel(mode);
  panel.id=id;
  $("io-tools").append(panel);
}
const labPanels=["pv-buffer","select-fds","lock-order","echo-fork"];
$("pv-buffer").append(concLab.buffer());
$("select-fds").append(concLab.events());
$("conc-homework").onclick=()=>showCollection("@conc-homework","conc");
$("conc-review").onclick=()=>showCollection("@conc-review","conc");
$("lock-order").append(lockFigure());
$("echo-fork").append(echoFigure());
const echoQuestions=new Set(["conc-01","conc-03","conc-04","conc-zhs-07","exam-b-3a"]);
$("textbook-entry").onclick=()=>showCollection("@textbook","net");
$("exam-entry").onclick=()=>showCollection("@exam","*");
const button = (text,cls,act) => {const el=document.createElement("button");el.className=cls;el.textContent=text;el.onclick=act;return el;};
function sideButton(id,number,title,count) {
  const b=button("","topic"+(id===ui.topic?" current":""),()=>optionalView()?showCollection("@optional",id):selectTopic(id));
  b.setAttribute("aria-pressed",String(id===ui.topic));
  b.innerHTML='<b>'+safe(number)+'</b>'+safe(title)+'<small>'+count+'</small>';
  $("topics").append(b);
}
function renderHeader() {
  const t=currentTopic(),wrong=ui.section==="errors";
  const scope=t?.questions || allQuestions;
  const questions=pool();
  const showShortcuts=ui.section==="practice" && !optionalView();
  const practiceQuestions=allQuestions.filter(core);
  const menuPool=wrong?questions:scope.filter(core);
  const specialPool=wrong?menuPool:scope.filter(q=>!q.supplemental);
  const copy=topicCopy[ui.topic] || (wrong?["ERROR REVIEW","回到做错的题，重新推导答案，再对照解析。","REV","回顾","订正"]:["QUESTION BANK","跨专题练同一种题型，也可以按知识点缩小范围。","CS II","专题","题型"]);
  $("title").textContent=wrong && !t?"错题本":t?.title || "综合练习";
  $("topic-code").textContent=t?"专题 "+t.number:wrong?"学习记录":"期末复习";
  ["topic-en","intro","chip-text","diagram-a","diagram-b"].forEach((id,i)=>$(id).textContent=copy[i]);
  const groupCount=ui.topic==="net"?networkSections.filter(s=>questions.some(q=>matchesGroup(q,s.id))).length:new Set(questions.map(q=>q.group)).size;
  $("hero-meta").innerHTML="<span>"+questions.length+" 道"+(wrong?"错题":optionalView()?"个人选做题":"练习")+"</span><span>"+groupCount+" 个知识点组</span>";
  $("work-title").textContent=wrong?"错题重练":"专题练习";
  if(optionalView()) {
    $("work-title").textContent="我的选做";
    $("intro").textContent="只在当前浏览器保存。切换专题可查看各章选做题，选择「全部知识点」回到常规练习。";
  }
  const extra=ui.group==="@ecf-extra";
  if(extra) {
    $("work-title").textContent="教材选做";
    $("intro").textContent="旧版 3 题保留原作答和笔记。WNOHANG 的具体返回规则属于教材补充，不计入常规进度。";
  }
  const homework=ui.group==="@network-homework";
  const chapterHW=ui.group==="@homework";
  const hwCount=t?.questions.filter(q=>q.homeworkNo || q.networkHomework).length || 0;
  const conc=ui.topic==="conc" && ui.section==="practice";
  const dedicated=conc && ui.group.startsWith("@conc-");
  $("conc-tools").hidden=!conc || !showShortcuts;
  if(!conc) {
    for(const id of labPanels)$(id).open=false;
  }
  $("conc-homework").setAttribute("aria-pressed",String(ui.group==="@conc-homework"));
  $("conc-review").setAttribute("aria-pressed",String(ui.group==="@conc-review"));
  $("types").hidden=inRound() || homework || chapterHW || dedicated;
  if(conc && ui.group==="@conc-sprint"){
    $("work-title").textContent="混合练习";
    $("intro").textContent="先做两道单选、两道填空，再读线程池代码。与专题共用作答记录。";
    $("hero-meta").innerHTML="<span>单选 2 题</span><span>填空 2 题</span><span>代码分析 1 题</span>";
  } else if(dedicated){
    const hw=ui.group==="@conc-homework";
    $("work-title").textContent=hw?"智慧树作业":"期末总复习";
    $("intro").textContent=hw?"按原题顺序练习 10 道单选。第 4 题提交后可回放 X 到 Z 的路径。":"第 60–61 页的四个例题，拆成五道分步大题。先写推导，再对照代码自评和订正。";
    $("hero-meta").innerHTML="<span>"+filtered(true).length+" 道"+(hw?"单选题":"大题")+"</span><span>专题 05 · 并发编程</span>";
  }
  $("homework-entry").hidden=!hwCount || !showShortcuts || homework || chapterHW;
  if(hwCount)$("homework-entry").textContent="智慧树作业 · "+hwCount+" 题";
  if(chapterHW) {
    $("work-title").textContent="智慧树作业";
    $("intro").textContent=homeworkIntros[ui.topic];
    $("hero-meta").innerHTML="<span>"+hwCount+" 道作业题</span><span>按原题号排列</span>";
  }
  if(homework) {
    $("work-title").textContent="智慧树作业";
    $("intro").textContent="按原题顺序练习 10 道单选。第 1 题为提纲标星的 CGI 选做题，不计入常规进度。只复习基础可以从第 2 题开始。";
  }
  $("io-tools").hidden=ui.topic!=="io" || !showShortcuts;
  if($("io-tools").hidden)for(const panel of $("io-tools").children)panel.open=false;
  $("io-samples").hidden=ui.topic!=="io" || !showShortcuts || ui.group==="@io-samples";
  $("socket-entry").hidden=ui.topic!=="net" || !showShortcuts || ui.group==="@socket";
  $("textbook-entry").hidden=ui.topic!=="net" || !showShortcuts || ui.group==="@textbook";
  $("exam-entry").hidden=!showShortcuts || ui.group==="@exam" || conc;
  $("exam-entry").textContent="资料选编 · "+allQuestions.filter(q=>q.examSelected).length+" 题";
  if(ui.group==="@exam") {
    $("work-title").textContent="题单与回忆题选编";
    $("intro").textContent="从两份提供资料中筛选计基2相关题目。保留原有题库与记录；每题标明原题位置、补充条件和整理方式。手写回忆未给出的小题与模糊内容不作原题录入。";
  }
  if(ui.group==="@textbook") {
    $("work-title").textContent="CSAPP 对照练习";
    $("intro").textContent="从 4 道教材原题选编 8 个步骤：地址转换、HTTP 请求观察、内容类型与静态文件发送。题源区区分原题任务和本题改编；书页与 PDF 页序分别标注。";
  }
  if(ui.group==="@socket") {
    $("work-title").textContent="套接字入门同步练习";
    $("intro").textContent="每次先练 4 题：对象与地址、连接与接待、读写与收尾。先预测，再看解析；卡住时可用「不会，加入错题」查看讲解。";
  }
  if(ui.group==="@io-samples")$("work-title").textContent="I/O 课堂风格示例";
  if(ui.group==="@classroom")$("work-title").textContent="课堂风格练习";
  if(ui.group==="@code")$("work-title").textContent="代码分析与应用";
  for(const [entry,flag,group,label] of [["classroom-entry","classroom","@classroom","课堂风格"],["code-entry","codePractice","@code","代码分析"]]) {
    const count=specialPool.filter(q=>q[flag]).length;
    $(entry).hidden=!showShortcuts || !count || ui.group===group || ui.topic==="net" || conc;
    $(entry).textContent=label+" · "+count+" 题";
  }
  $("group").parentElement.hidden=inRound();
  $("topics").parentElement.hidden=inRound();
  if(inRound()) {
    const drill=ui.section==="drill";
    $("title").textContent=drill?"同类巩固":"乱序自测";
    $("topic-code").textContent="期末复习";
    $("topic-en").textContent=drill?"TARGETED PRACTICE":"MIXED PRACTICE";
    $("intro").textContent=drill?"从一道错题出发，换几道同考点的题重新推导。":"选好范围，随机抽题。每一轮用新的作答记录计分。";
    $("chip-text").textContent=drill?"FIX":"MIX";
    $("diagram-a").textContent=drill?"错题":"题库";$("diagram-b").textContent=drill?"同考点":"本轮";
    $("work-title").textContent=drill?"巩固练习":"自测练习";
    $("hero-meta").innerHTML=drill?"<span>"+drillSources().length+" 道待巩固错题</span>":"<span>"+practiceQuestions.length+" 道可抽题目</span><span>"+topics.length+" 个专题</span>";
  }
  $("error-count").textContent=allQuestions.filter(q=>record(q.id).wrongBook).length;
  ["practice","errors","drill","shuffle"].forEach(id=>{$(id).classList.toggle("active",ui.section===id);$(id).setAttribute("aria-pressed",String(ui.section===id));});
  $("topics").replaceChildren();
  const visible=wrong?q=>record(q.id).wrongBook:optionalView()?isOptional:core;
  sideButton("*","∑",wrong?"全部错题":"全部专题",allQuestions.filter(visible).length);
  for(const topic of topics) sideButton(topic.id,topic.number,topic.title,topic.questions.filter(visible).length);
  const total=practiceQuestions.length,done=practiceQuestions.filter(q=>typeof record(q.id).passed==="boolean").length;
  $("done-count").textContent=done;$("total-count").textContent=" / "+total+" 题";
  $("progress").style.width=(total?done/total*100:0)+"%";
  const excluded=allQuestions.filter(q=>!q.supplemental && isOptional(q)).length;
  const note=storageWarn?"本次进度仅在当前页面保留。":"仅统计常规题 · 进度保存在本机";
  $("progress-note").textContent=note;
  if(excluded){
    const here=t?t.questions.filter(q=>!q.supplemental && isOptional(q)).length:0;
    $("progress-note").append(document.createElement("br"),"已排除个人选做 "+excluded+" 题"+(t?"（本专题 "+here+" 题）":""));
  }
  if(ui.topic==="net") {
    $("group").replaceChildren(new Option("全部知识点","all"));
    for(const s of networkSections) {
      const count=menuPool.filter(q=>matchesGroup(q,s.id)).length;
      if(count || s.id===ui.group)$("group").add(new Option(s.label+" · "+count+" 题",s.id));
    }
    const collectionLabels={"@network-homework":"智慧树作业","@socket":"套接字入门同步练习","@textbook":"CSAPP 对照练习","@classroom":"课堂风格","@code":"代码分析与应用","@exam":"题单与回忆题选编"};
    if(collectionLabels[ui.group])$("group").add(new Option("当前："+collectionLabels[ui.group],ui.group));
  } else {
  const groups=[...new Set(menuPool.map(q=>q.group))];
  if(ui.group!=="all" && !ui.group.startsWith("@") && !groups.includes(ui.group))groups.push(ui.group);
  $("group").replaceChildren(new Option("全部知识点","all"),...groups.map(g=>new Option(g,g)));
  if(hwCount && ui.section==="practice")$("group").add(new Option("智慧树作业 · "+hwCount+" 题","@homework"));
  if(conc){
    $("group").add(new Option("混合练习 · 5 题","@conc-sprint"));
    $("group").add(new Option("智慧树作业 · 10 题","@conc-homework"));
    $("group").add(new Option("期末总复习 · 5 题","@conc-review"));
  }
  if(specialPool.some(q=>q.sample))$("group").add(new Option("课堂风格示例 · 8 题","@io-samples"));
  if((!conc || ui.group==="@classroom") && specialPool.some(q=>q.classroom))$("group").add(new Option("课堂风格 · 本轮更新","@classroom"));
  if((!conc || ui.group==="@code") && specialPool.some(q=>q.codePractice))$("group").add(new Option("代码分析与应用","@code"));
  if(specialPool.some(q=>q.socketBasics))$("group").add(new Option("套接字入门同步练习 · 12 题","@socket"));
  if(specialPool.some(q=>q.textbookSelected))$("group").add(new Option("CSAPP 对照练习 · 8 题","@textbook"));
  if(ui.topic==="ecf" && ui.section==="practice")$("group").add(new Option("教材选做 · WNOHANG 旧题","@ecf-extra"));
  if(specialPool.some(q=>q.examSelected))$("group").add(new Option("题单与回忆题选编","@exam"));
  }
  if(ui.section==="practice")$("group").add(new Option("我的选做 · "+scope.filter(isOptional).length+" 题","@optional"),1);
  $("group").value=ui.group;
  $("types").replaceChildren();
  const base=filtered(true);
  for(const [id,name] of Object.entries(kind)) {
    const b=button("","tab"+(ui.type===id?" sel":""),()=>{ui.type=id;restore();});
    b.setAttribute("aria-pressed",String(ui.type===id));
    b.innerHTML=safe(name)+"<small>"+(id==="all"?base.length:base.filter(q=>q.type===id).length)+"</small>";
    $("types").append(b);
  }
}
function needsReview(q,r) {
  return r.submitted && q.fields?.some((f,i)=>f.mode==="self" && r.reviews?.[i]===undefined);
}
function statusClass(q,r) {
  if(needsReview(q,r) || pendingBesideDraft(q,r))return "pending";
  return typeof r.passed==="boolean"?(r.passed?"pass":"fail"):"";
}
function renderMap(list) {
  const answers=activeRound()?.answers || db.records;
  let pending=0;
  $("map-items").replaceChildren(...list.map((q,i)=>{
    const no=ui.group==="@homework"?q.homeworkNo:i+1;
    const state=statusClass(q,answers[q.id] || {});
    if(state==="pending")pending++;
    const b=button(String(no),"num "+state+(q.id===ui.id?" here":""),()=>navigate(q.id));
    b.classList.toggle("personal-optional",isOptional(q));
    b.setAttribute("aria-label","第 "+no+" 题，"+(isOptional(q)?"我的选做，":"")+(state==="pending"?"待自评":state==="pass"?"答对":state==="fail"?"答错":"未完成"));
    return b;
  }));
  $("map-count").textContent=list.length+" 题 · "+(pending?"绿对 / 红错 / 黄待自评 "+pending+" 题":"绿为答对，红为答错");
  $("map").hidden=!list.length;
}
function fieldState(q,r,i) {const f=q.fields[i];return f.mode==="self"?r.reviews?.[i]:fieldMatches(f,r.values?.[i]);}
function choiceMatches(q,choice) {
  if(!Array.isArray(q.correct))return choice===q.correct;
  return Array.isArray(choice) && choice.length===q.correct.length && q.correct.every(i=>choice.includes(i));
}
function updateOutcome(q,r) {
  const marks=q.type==="choice"?[choiceMatches(q,r.choice)]:q.fields.map((_,i)=>fieldState(q,r,i));
  if(marks.some(v=>v===undefined)) {
    if(ui.section==="drill")storeDrillSubmission(q,r);
    return;
  }
  r.passed=marks.every(Boolean);
  if(!r.passed) r.wrongBook=true;
  storeRoundResult(q,r);
}
function hasDraft(r) {
  return !r.submitted && (r.choice!=null || r.values?.some(Boolean));
}
// 同一题已有未交的专题草稿时，保留两份答案，给出回到巩固自评的入口。
function pendingBesideDraft(q,r) {
  const drill=db.rounds.drill?.answers[q.id];
  return !inRound() && hasDraft(r) && drill && needsReview(q,drill);
}
// 巩固题交卷后即可在专题继续自评。保留上次成绩，未评完不计新成绩。
function storeDrillSubmission(q,r) {
  const prior=record(q.id);
  if(hasDraft(prior))return;
  db.records[q.id]={...structuredClone(r),fromDrill:true,passed:prior.passed,wrongBook:prior.wrongBook};
}
// 从专题补评时同步回仍在等待自评的这一轮。完成后不再修改该轮成绩。
function reviewField(q,r,i,mark) {
  (r.reviews ||= {})[i]=mark;
  updateOutcome(q,r);
  if(inRound() || !r.fromDrill)return;
  const drill=db.rounds.drill?.answers[q.id];
  if(drill && needsReview(q,drill)) {
    drill.reviews={...r.reviews};
    if(!needsReview(q,r)) {
      drill.passed=r.passed;
      if(!r.passed)drill.wrongBook=true;
    }
  }
  if(!needsReview(q,r))delete r.fromDrill;
}
function storeRoundResult(q,r) {
  if(!inRound())return;
  const prior=db.records[q.id] || {};
  const latest=hasDraft(prior)?prior:structuredClone(r);
  latest.passed=r.passed;
  latest.wrongBook=!!prior.wrongBook || !r.passed;
  db.records[q.id]=latest;
}
function renderFields(q,r) {
  return '<div class="fields">'+q.fields.map((f,i)=>{
    const id="field-"+i, value=safe(r.values?.[i] || "");
    const placeholder=f.mode==="hex"?"十六进制，可省略 0x":f.mode==="number"?"输入数值":f.mode==="self"?"写下你的推导或理由":"输入答案";
    const input=f.mode==="self"?'<textarea id="'+id+'" rows="3" placeholder="'+placeholder+'" '+(r.submitted?"readonly":"")+'>'+value+'</textarea>':'<input id="'+id+'" value="'+value+'" placeholder="'+placeholder+'" '+(r.submitted?"readonly":"")+'>';
    let note="";
    if(r.submitted) {
      const ok=fieldState(q,r,i);
      if(f.mode==="self"){
        note='<div class="field-note">参考要点　'+safe(f.answers[0])+'</div><div class="review-btns"><button class="secondary" data-review="'+i+'" data-mark="yes" aria-pressed="'+(ok===true)+'">要点齐全</button><button class="secondary" data-review="'+i+'" data-mark="no" aria-pressed="'+(ok===false)+'">还需复习</button></div>';
      }else{note='<span class="field-note '+(ok?"good":"bad")+'">'+(ok?"✓ 正确":"× 需订正")+'　参考答案　'+safe(f.answers[0])+'</span>';}
    }
    return '<div class="field"><label for="'+id+'">'+safe(f.label)+'</label>'+input+note+'</div>';
  }).join("")+'</div>';
}
function renderOptions(q,r) {
  return '<div class="options">'+q.choices.map((v,i)=>{
    const selected=Array.isArray(r.choice)?r.choice.includes(i):r.choice===i, show=r.submitted;
    const right=show && (Array.isArray(q.correct)?q.correct.includes(i):q.correct===i);
    const wrong=show && selected && !right;
    const letter=String.fromCharCode(65+i);
    const status=right?(selected||r.choice==null?"✓ 正解":"漏选"):wrong?"× 误选":"";
    return '<div class="option '+(right?"right":wrong?"wrong":selected?"chosen":"")+'">'+
      '<button type="button" class="letter" data-choice="'+i+'" aria-pressed="'+selected+'" aria-label="'+letter+'．'+safe(v)+'" '+(show?"disabled":"")+'>'+letter+'</button>'+
      '<span class="option-text">'+safe(v)+'</span>'+
      (status?'<span class="option-status">'+status+'</span>':"")+
      '</div>';
  }).join("")+'</div>';
}

function renderTables(q) {
  const context=document.createElement("section");
  context.className="data-section"+(q.examSelected?" exam-data":"");
  const tableHtml=q.tables.map(t=>'<div class="table-scroll"><table><caption>'+safe(t.title)+'</caption><thead><tr>'+
    t.columns.map(c=>'<th scope="col">'+safe(c)+'</th>').join("")+'</tr></thead><tbody>'+
    t.rows.map(row=>'<tr>'+row.map((cell,i)=>i===0?'<th scope="row">'+safe(cell)+'</th>':'<td>'+safe(cell)+'</td>').join("")+'</tr>').join("")+
    '</tbody></table></div>').join("");
  context.innerHTML='<p>'+safe(q.context)+'</p><div class="data-tables">'+tableHtml+'</div>';
  return context;
}
function settle(q,r) {
  const pending=needsReview(q,r);
  if(q.lesson) {
    const lesson=q.lesson;
    const options=lesson.options?'<details class="lesson-block" open><summary>逐项辨析</summary><ul>'+lesson.options.map(s=>'<li>'+safe(s)+'</li>').join("")+'</ul></details>':"";
    const author=lesson.authorNote?'<aside class="author-note">'+safe(lesson.authorNote)+'</aside>':"";
    const review='<section class="lesson-block review-guide"><h4>回到课件看这里</h4><p class="slide-file">文件位置相对于课程资料文件夹；页码按 PDF 阅读器显示的页序。</p><ol>'+lesson.review.map(p=>'<li><p class="slide-file">'+safe(p.file)+'</p><strong>第 '+p.number+' 页 · '+safe(p.title)+'</strong><p>'+safe(p.focus)+'</p></li>').join("")+'</ol></section>';
    return '<section class="feedback"><div class="result-head"><h3>参考解析</h3><span class="verdict '+(pending?"":r.passed?"good":"bad")+'">'+(pending?"请对照要点完成自评":r.passed?"✓ 回答正确":"× 需要复习")+'</span></div><p class="concept">'+safe(lesson.concept)+'</p><details class="lesson-block" open><summary>先把原理接起来</summary><p>'+safe(lesson.basics)+'</p></details><section class="lesson-block"><h4>一步步推导</h4><p class="explain">'+safe(q.explanation)+'</p></section>'+options+author+review+'<p class="reference">选题依据　'+safe(q.source)+'</p></section>';
  }
  return '<section class="feedback"><div class="result-head"><h3>参考解析</h3><span class="verdict '+(pending?"":r.passed?"good":"bad")+'">'+(pending?"请对照要点完成自评":r.passed?"✓ 回答正确":"× 需要复习")+'</span></div><p class="explain">'+safe(q.explanation)+'</p><p class="reference">复习出处　'+safe(q.source)+'</p></section>';
}
function renderWalkthrough(container,walk) {
  const section=document.createElement("section");section.className="execution-walk";
  section.innerHTML='<h4>'+safe(walk.title)+'</h4><p class="walk-intro">逐步对照每条语句后的状态。</p><div class="walk-controls"></div><div class="walk-state" aria-live="polite"></div>';
  const state=section.querySelector(".walk-state"),controls=section.querySelector(".walk-controls");
  let step=0;
  const prev=button("上一步","secondary",()=>{step--;show();});
  const next=button("下一步","secondary",()=>{step++;show();});
  const count=document.createElement("span");
  controls.append(prev,count,next);
  function show(){
    const frame=walk.frames[step];prev.disabled=step===0;next.disabled=step===walk.frames.length-1;
    count.textContent=(step+1)+" / "+walk.frames.length+" · "+frame.label;
    state.innerHTML='<div class="table-scroll"><table><thead><tr>'+walk.columns.map(c=>'<th scope="col">'+safe(c)+'</th>').join("")+'</tr></thead><tbody>'+frame.rows.map(row=>'<tr>'+row.map((cell,i)=>i===0?'<th scope="row">'+safe(cell)+'</th>':'<td>'+safe(cell)+'</td>').join("")+'</tr>').join("")+'</tbody></table></div><p>'+safe(frame.note)+'</p>';
  }
  show();container.append(section);return section;
}
function renderOptionalButton(card,q,list,index) {
  // 旧版归档题只供续做旧轮次，没有当前题库中的选做入口。
  if(!allQuestions.includes(q))return;
  const head=card.querySelector(".qhead");
  if(optionalView() && ui.topic==="*") {
    const topic=topics.find(t=>t.questions.includes(q));
    head.querySelector(".kind").after(topic.title+" · ");
  }
  const status=document.createElement("p");
  status.className="optional-status";
  status.setAttribute("role","status");
  head.after(status);
  const toggle=button("","optional-toggle",()=>{
    const adding=!isOptional(q);
    db.optionalById ||= {};
    if(adding)db.optionalById[q.id]=true;
    else delete db.optionalById[q.id];
    if(optionalView()) {
      // 移出后优先显示下一题，最后一题移出后仍留在「我的选做」。
      navigate(list[index+1]?.id || list[index-1]?.id || "");
      return;
    }
    const saved=save();
    // 题卡不重建，保留当前输入、展开的笔记和演示步骤。
    update();
    renderHeader();
    renderMap(list);
    status.textContent=(adding?"已放入我的选做，可在这里撤销":"已取消个人选做")+
      (saved?"":"。浏览器存储不可用，本次更改仅在当前页面保留。");
  });
  toggle.id="toggle-optional";
  head.append(toggle);
  function update() {
    toggle.textContent=isOptional(q)?"★ 取消选做":"☆ 设为选做";
    toggle.setAttribute("aria-pressed",String(isOptional(q)));
    const drillLink=card.querySelector(".drill-link");
    if(drillLink)drillLink.hidden=isOptional(q);
  }
  update();
}
function renderQuestion(list) {
  const card=$("question"),q=byId.get(ui.id),index=list.findIndex(x=>x.id===ui.id);
  if(!q || index<0) {
    const wrong=ui.section==="errors";
    if(optionalView()) {
      card.innerHTML='<div class="empty"><h3>当前范围内没有选做题</h3><p>可以切换专题或题型，也可以在题目右上角点「☆ 设为选做」。</p><button class="secondary" id="back">回到常规练习</button></div>';
      $("back").onclick=()=>selectTopic(ui.topic);return;
    }
    if(ui.section==="practice" && !pool().length) {
      card.innerHTML='<div class="empty"><h3>当前范围内的常规题都已设为选做</h3><p>可以去「我的选做」继续练习，或取消标记将题目放回常规练习。</p><button class="secondary" id="back">查看我的选做</button></div>';
      $("back").onclick=()=>showCollection("@optional");return;
    }
    card.innerHTML='<div class="empty"><h3>'+(wrong?"这里还没有符合条件的错题":"当前筛选下没有题目")+'</h3><p>'+(wrong?"答错的题会自动收入错题本，订正后可手动移出。":"可以切换题型，或查看全部知识点。")+'</p><button class="secondary" id="back">返回专题练习</button></div>';
    $("back").onclick=()=>section("practice");return;
  }
  // 浏览或标记题目不创建作答记录。
  const answers=activeRound()?.answers || db.records;
  const r=answers[q.id] || {values:[],reviews:{}};
  const ordinal=n=>String(n).padStart(2,"0");
  function saveAnswer(){answers[q.id]=r;save();}
  const remove=!inRound() && !needsReview(q,r) && r.wrongBook && r.passed && r.submitted?'<button class="secondary" id="remove">移出错题本</button>':"";
  const hw=q.homeworkNo || q.networkHomework || q.concHomework;
  const label=(hw?"智慧树第 "+hw+" 题 · ":q.concReview?"总复习例 "+q.concReview+" · ":"")+(q.ecfExtra?"教材选做 · "+q.group:q.supplemental?"提纲标星选做":q.group);
  card.innerHTML='<div class="qhead"><div class="tags"><span class="kind">'+(Array.isArray(q.correct)?'多选题':kind[q.type])+'</span>'+safe(label)+'</div><span class="ordinal"><strong>'+ordinal(index+1)+'</strong> / '+ordinal(list.length)+'</span></div><h3 class="prompt">'+safe(q.prompt)+'</h3>'+(q.type==="choice"?renderOptions(q,r):renderFields(q,r))+'<p id="notice" class="notice" role="status"></p><div class="qfoot"><div><button class="primary" id="submit">'+(r.submitted?"重新作答":"提交答案")+'</button> '+remove+'</div><div class="paging"><button class="page-btn" id="prev">上一题</button><button class="page-btn" id="next">下一题</button></div></div>'+(r.submitted?settle(q,r):"");
  if(Array.isArray(q.correct))card.querySelector(".prompt").after(Object.assign(document.createElement("p"),{textContent:"多选 · 点击可选中或取消，全部选对才得分。"}));
  if(pendingBesideDraft(q,r)){
    const resume=button("巩固答案待自评，点此继续（保留当前草稿）","secondary",()=>{
      db.rounds.drill.current=q.id;
      section("drill");
    });
    card.querySelector(".qhead").after(resume);
  }
  if(q.tables?.length) card.querySelector(".prompt").after(renderTables(q));
  if(q.lockMap)card.querySelector(".prompt").after(lockFigure("question"));
  if(q.examSource) {
    const source=q.examSource;
    const provenance=document.createElement("details");provenance.className="lesson-block exam-source";
    provenance.innerHTML='<summary>题目来源 · '+safe(source.kind)+' · '+safe(source.question)+'</summary><p>'+safe(source.document)+' · PDF 第 '+safe(source.page)+' 页</p><p><strong>整理说明：</strong>'+safe(source.adaptation)+'</p><p>参考答案由本站依据课件推导，不是原卷附带的官方答案。</p>';
    card.querySelector(".prompt").before(provenance);
  }
  if(q.lesson?.textbook) {
    const book=q.lesson.textbook;
    const provenance=document.createElement("details");provenance.className="lesson-block textbook-source";
    provenance.innerHTML='<summary>教材题源 · '+safe(book.kind)+' '+safe(book.exercise)+' · 选编说明</summary><p>'+safe(book.edition)+'<br>书页 '+book.printedPage+' · 所供 PDF 第 '+book.pdfPage+' 页</p><p><strong>原题任务：</strong>'+safe(book.task)+'</p><p><strong>本题改编：</strong>'+safe(book.adaptation)+'</p>';
    card.querySelector(".prompt").before(provenance);
  }
  if(q.previousId && (db.records[q.previousId] || db.notes?.[q.previousId])) {
    const revision=document.createElement("p");revision.className="revision-note";
    revision.textContent="网络专题已改版：本题重新作答。旧版记录保留，可在下方笔记区回看；其他专题进度不受影响。";
    card.querySelector(".qhead").after(revision);
  }
  if(q.code) {
    const pre=document.createElement("pre");
    pre.className="question-code";
    const code=document.createElement("code");code.textContent=q.code;pre.append(code);
    card.querySelector(".prompt").after(pre);
  }
  if(r.submitted) {
    const tip=document.createElement("aside");
    tip.className="whale-tip";
    tip.innerHTML='<img src="assets/whale.jpg" alt=""><div><strong>小鲸娘 · 易错提醒</strong><p>'+safe(q.tip)+'</p></div>';
    const feedback=card.querySelector(".feedback");
    if(q.lesson?.solutionCode) {
      const solution=document.createElement("section");solution.className="solution-code";
      const title=document.createElement("h4");title.textContent="参考代码 · 教学片段";
      const pre=document.createElement("pre");pre.className="question-code";
      const code=document.createElement("code");code.textContent=q.lesson.solutionCode;pre.append(code);
      solution.append(title,pre);feedback.querySelector(".review-guide")?.before(solution);
    }
    if(q.lesson?.trace) {
      const walk=renderWalkthrough(feedback,q.lesson.trace);
      feedback.querySelector(".review-guide")?.before(walk);
    }
    if(ioExamples[q.id]){
      const panel=ioLab.panel(ioExamples[q.id]);
      panel.querySelector("summary").prepend("动手试试 · ");
      feedback.querySelector(".review-guide").before(panel);
    }
    if(echoQuestions.has(q.id)) {
      const panel=document.createElement("details");
      panel.className="echo-panel";
      const summary=document.createElement("summary");
      summary.textContent="进程版 Echo · 跟踪 connfd，比较 close 和 exit";
      const leak=q.id==="conc-03";
      panel.append(summary,leak?echoFigure(2,8):echoFigure());
      panel.open=leak;
      feedback.querySelector(".review-guide").before(panel);
    }
    if(q.lockDemo || ["conc-23","conc-24"].includes(q.id)){
      const demo=lockFigure(q.lockDemo);
      const heading=document.createElement("h4");
      heading.textContent="双锁进度图 · 分步演示";
      demo.prepend(heading);
      (feedback.querySelector(".review-guide") || feedback.querySelector(".reference")).before(demo);
    }
    feedback.append(tip);
    if(!needsReview(q,r) && r.passed===false && ui.section!=="drill" && related(q).length) {
      feedback.append(button("练同考点的题 →","secondary drill-link",()=>startDrill(q)));
    }
    if(inRound()) {
      $("submit").hidden=true;
      if(typeof r.passed==="boolean")card.querySelectorAll("[data-review]").forEach(b=>b.disabled=true);
    }
  }
  renderOptionalButton(card,q,list,index);
  card.querySelectorAll("[data-choice]").forEach(b=>{
    const index=Number(b.dataset.choice),row=b.closest(".option");
    // 正文用普通文本元素，交卷锁定按钮后也能选词。拖选后抑制本次 click。
    row.onclick=e=>{
      if(r.submitted || e.target.closest("button"))return;
      const sel=window.getSelection();
      if(sel && !sel.isCollapsed && sel.containsNode(row,true))return;
      b.click();
    };
    b.onclick=()=>{
      if(r.submitted)return;
      if(Array.isArray(q.correct)){
        const values=new Set(r.choice);
        if(values.has(index))values.delete(index);else values.add(index);
        r.choice=values.size?[...values]:null;
      }else r.choice=index;
      saveAnswer();renderQuestion(list);
      card.querySelector('[data-choice="'+index+'"]').focus({preventScroll:true});
    };
  });
  if(q.type!=="choice") q.fields.forEach((_,i)=>{const field=$("field-"+i);field.oninput=()=>{(r.values ||= [])[i]=field.value;saveAnswer();};});
  card.querySelectorAll("[data-review]").forEach(b=>b.onclick=()=>{reviewField(q,r,b.dataset.review,b.dataset.mark==="yes");saveAnswer();render();});
  $("prev").disabled=index===0;$("next").disabled=index===list.length-1;
  function step(delta){navigate(list[index+delta].id);if(card.getBoundingClientRect().top<0)card.scrollIntoView({block:"start"});}
  $("prev").onclick=()=>step(-1);$("next").onclick=()=>step(1);
  if(!r.submitted) {
    const reveal=button("不会，加入错题","reveal",()=>{
      r.submitted=true;r.passed=false;r.wrongBook=true;
      // Keep any written working so the learner can compare it with the solution.
      (q.fields || []).forEach((f,i)=>{if(f.mode==="self")(r.reviews ||= {})[i]=false;});
      storeRoundResult(q,r);
      saveAnswer();render();
      document.querySelector(".feedback")?.scrollIntoView({block:"nearest"});
    });
    $("submit").after(reveal);
  }
  if(q.id.startsWith("conc-") || q.id==="exam-b-3a" || q.id==="exam-b-3b")concLab.attach(q,card,r.submitted);
  if($("remove")) $("remove").onclick=()=>{r.wrongBook=false;save();if(ui.section==="errors"){if(!pool().some(x=>x.group===ui.group))ui.group="all";restore();}else render();};
  if(q.lesson || q.id.startsWith("conc-"))renderNotebook(q,card);
  if(r.submitted && correctionIds.has(q.id))renderCorrection(q,r,card);
  $("submit").onclick=()=>{
    if(r.submitted){r.submitted=false;r.values=[];r.reviews={};delete r.choice;delete r.fromDrill;}
    else {
      const missing=q.type==="choice"?r.choice==null:q.fields.some((_,i)=>!cleanAnswer(r.values?.[i]));
      if(missing){$("notice").textContent=q.type==="choice"?"请先选择一个选项。":"请先作答每个小问，再提交查看解析。";return;}
      r.submitted=true;updateOutcome(q,r);
    }
    saveAnswer();render();
  };
}
function renderCorrection(q,r,card) {
  const current = () => db.corrections?.[q.id];
  const start=button(current()?.completed?"修改订正版":current()?"继续订正":"订正答案","secondary",()=>{
    db.corrections ||= {};
    const c=db.corrections[q.id] ||= {originalValues:[...(r.values || [])],values:q.fields.map((_,i)=>r.values?.[i] || ""),completed:false};
    c.editing=true;
    save();render();
    $("correction-panel").scrollIntoView({block:"start",behavior:"smooth"});
    $("correction-0")?.focus({preventScroll:true});
  });
  start.id="correct-answer";
  $("submit").after(start);
  const c=current();
  if(!c)return;
  const panel=document.createElement("section");panel.id="correction-panel";panel.className="correction-panel";
  const editing=!!c.editing;
  panel.innerHTML='<h4>我的订正版'+(c.completed?' · 已保存':' · 草稿')+'</h4><p class="correction-help">对照解析，用自己的话补齐要点。订正版用于复习，不改变本次得分与错题状态。</p><div class="fields">'+q.fields.map((f,i)=>'<div class="field"><label for="correction-'+i+'">'+safe(f.label)+'</label><textarea id="correction-'+i+'" rows="3" '+(editing?'':'readonly')+' placeholder="整理这一问的完整答案">'+safe(c.values?.[i] || '')+'</textarea></div>').join('')+'</div><div class="note-actions"><span id="correction-status" role="status">'+(storageWarn?'当前浏览器无法保存，请复制文字留存':c.completed?'订正版已保存到本机浏览器':'订正草稿自动保存在本机浏览器')+'</span><button class="primary" id="save-correction" '+(editing?'':'hidden')+'>保存订正</button></div><details class="correction-original"><summary>回看开始订正时的作答</summary>'+q.fields.map((f,i)=>'<p><strong>'+safe(f.label)+'</strong></p><p class="explain">'+safe(c.originalValues?.[i] || '（未作答）')+'</p>').join('')+'</details>';
  card.querySelector('.fields').before(panel);
  q.fields.forEach((_,i)=>{
    if(!editing)$("correction-"+i).style.height=($("correction-"+i).scrollHeight+2)+"px";
    $("correction-"+i).oninput=e=>{
      c.values[i]=e.target.value;c.completed=false;
      panel.querySelector('h4').textContent="我的订正版 · 草稿";
      $("correction-status").textContent=save()?"订正草稿已自动保存到本机":"当前浏览器无法保存，请复制文字留存";
    };
  });
  $("save-correction").onclick=()=>{
    if(!c.values.some(v=>cleanAnswer(v))){$("correction-status").textContent="请先写下至少一问的订正内容。";return;}
    c.completed=true;c.editing=false;
    save();render();
    $("correction-panel").scrollIntoView({block:"nearest"});
  };
}
function renderNotebook(q,card) {
  db.notes ||= {};
  const note=document.createElement("details");
  note.className="notebook";
    note.innerHTML='<summary>我的题目笔记'+(db.notes[q.id]?' · 已有记录':'')+'</summary><label for="personal-note">记下你卡住的一步，或用自己的话解释原理。</label><textarea id="personal-note" rows="4" placeholder="例如：这一问用到了哪个条件？我在哪一步弄混了？下次怎样检查？"></textarea><div class="note-actions"><span id="note-status" role="status">笔记保存在本机浏览器</span><button class="secondary" id="export-note">导出这题笔记</button></div>';
  card.append(note);
  const previous=q.previousId && byId.get(q.previousId);
  const prior=previous && db.records[previous.id];
  const priorNote=previous && db.notes[previous.id];
  if(previous && (prior || priorNote)) {
    const history=document.createElement("details");history.className="legacy-note";
    const response=previous.type==="choice" ? (prior?.choice!=null?previous.choices[prior.choice]:"尚未选择") : (prior?.values || []).join("\n");
    const status=prior?.passed===true?"旧版已答对":prior?.passed===false?"旧版需复习":"旧版草稿";
    history.innerHTML='<summary>回看旧版作答与笔记（'+safe(previous.id)+'）</summary><p>'+safe(status)+' · 旧版结果不用于新版判分</p><p><strong>旧版题干</strong> '+safe(previous.prompt)+'</p><p class="explain"><strong>当时的作答</strong>\n'+safe(response || "尚未作答")+'</p><p class="explain"><strong>旧版笔记</strong>\n'+safe(priorNote || "尚无笔记")+'</p>';
    note.append(history);
  }
  $("personal-note").value=db.notes[q.id] || "";
  $("personal-note").oninput=e=>{
    db.notes[q.id]=e.target.value;
    $("note-status").textContent=save()?"已保存到本机":"当前浏览器无法保存，请导出笔记留存";
  };
  $("export-note").onclick=()=>{
      const content=[q.id+" · "+(q.lesson?.concept || q.group),q.prompt,"我的笔记",db.notes[q.id] || "（尚未填写）"].join("\n\n");
    const url=URL.createObjectURL(new Blob([content],{type:"text/plain;charset=utf-8"}));
    const link=document.createElement("a");link.href=url;link.download=q.id+"-我的笔记.txt";link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
}
// A round keeps its own order and draft answers. Topic browsing still uses the original records.
function shuffled(items) {
  const copy=[...items];
  for(let last=copy.length-1;last>0;last--) {
    const j=Math.floor(Math.random()*(last+1));
    [copy[last],copy[j]]=[copy[j],copy[last]];
  }
  return copy;
}
function related(q) {
  const topic=topics.find(t=>t.questions.some(item=>item.id===q.id));
  return (topic?.questions || []).filter(item=>core(item) && item.id!==q.id && item.group===q.group);
}
function openRound(mode,items,label,extra={}) {
  if(!items.length)return;
  db.rounds[mode]={ids:items.map(q=>q.id),answers:{},current:items[0].id,label,...extra};
  section(mode);
  $("work-title").scrollIntoView({block:"nearest"});
}
function startDrill(q) {
  const sourceView=ui.section==="drill"?{section:"errors",topic:"*",type:"all",group:"all",id:q.id}:{...ui,id:q.id};
  // Prefer unmastered questions and then the same question format within the same knowledge group.
  const priority=item=>(record(item.id).passed===true?2:0)+(item.type===q.type?0:1);
  const items=shuffled(related(q)).sort((a,b)=>priority(a)-priority(b)).slice(0,3);
  openRound("drill",items,q.group,{origin:q.id,sourceView});
}
function backToSource(round) {
  const target=round.sourceView;
  if(!target)return;
  Object.assign(ui,target);
  pickingRound=false;
  restore();
  if(filtered().some(q=>q.id===target.id))navigate(target.id);
  else if(byId.has(target.id)) {
    const topic=topics.find(t=>t.questions.some(q=>q.id===target.id)
      || (t.archivedQuestions || []).some(q=>q.id===target.id));
    const current=topic?.questions.find(q=>q.id===target.id || q.previousId===target.id);
    ui.section="practice";
    if(current && isOptional(current))showCollection("@optional",topic.id);
    else selectTopic(topic?.id || "*");
    if(current)navigate(current.id);
  }
  $("question").scrollIntoView({block:"start"});
}
function chooseShuffle(panel,round) {
  panel.innerHTML='<h3>组一轮自测</h3><p>抽到的题在本轮只出现一次。提交后可看解析，每题按本轮首次完成的答案计分。</p><div class="round-controls"><label>专题<select id="quiz-topic"></select></label><label>题型<select id="quiz-type"></select></label><label>题量<select id="quiz-size"><option value="5">5 题</option><option value="10" selected>10 题</option><option value="20">20 题</option><option value="all">范围内全部</option></select></label><button class="primary" id="start-quiz">开始新一轮</button></div><p class="quiz-count" id="quiz-count"></p>';
  const scope=$("quiz-topic"),type=$("quiz-type"),size=$("quiz-size");
  scope.add(new Option("全部专题","*"));
  for(const t of topics)scope.add(new Option(t.title,t.id));
  for(const [id,name] of Object.entries(kind))type.add(new Option(id==="all"?"全部题型":name,id));
  scope.value=round?.scope || "*";type.value=round?.type || "all";size.value=round?.size || "10";
  function candidates() {
    const bank=topics.find(t=>t.id===scope.value)?.questions || allQuestions;
    return bank.filter(q=>core(q) && (type.value==="all" || q.type===type.value));
  }
  const count=length=>size.value==="all"?length:Math.min(length,Number(size.value));
  function updateCount(){
    const length=candidates().length;
    $("quiz-count").textContent="可选 "+length+" 题，本轮抽 "+count(length)+" 题。"+(round?"开始后将替换上一轮自测。":"");
    $("start-quiz").disabled=!length;
  }
  scope.onchange=type.onchange=size.onchange=updateCount;updateCount();
  $("start-quiz").onclick=()=>{
    const bank=candidates(),items=shuffled(bank).slice(0,count(bank.length));
    openRound("shuffle",items,scope.selectedOptions[0].text+" · "+type.selectedOptions[0].text,{scope:scope.value,type:type.value,size:size.value});
  };
}
function drillSources() {
  return allQuestions.filter(q=>record(q.id).wrongBook && !isOptional(q) && related(q).length);
}
function chooseDrill(panel,round) {
  const errors=drillSources();
  panel.innerHTML='<h3>选一道错题</h3><p>'+(errors.length?"从同一专题的同一考点选最多 3 道其他题，优先练还没答对的题。":"暂无可巩固的错题。开始练习需要一道错题和其他同考点题目，个人选做不参与新一轮巩固。")+'</p>';
  if(!errors.length){panel.append(button("去专题练习","secondary",()=>section("practice")));return;}
  const list=document.createElement("div");list.className="drill-list";
  for(const q of errors) {
    const b=button("","secondary",()=>startDrill(q));
    b.innerHTML='<small>'+safe(q.group)+' · '+safe(q.id)+'</small>'+safe(q.prompt.split("\n")[0]);
    list.append(b);
  }
  if(round)panel.append(document.createTextNode("选择后将开始新一组巩固。"));
  panel.append(list);
}
function renderRoundPanel(list) {
  const panel=$("round-panel");
  panel.hidden=!inRound();
  if(panel.hidden)return;
  const round=activeRound(),drill=ui.section==="drill";
  if(!round || !list.length || pickingRound) {
    if(drill)chooseDrill(panel,round);else chooseShuffle(panel,round);
    if(round && list.length)panel.append(button("继续原来这轮","secondary",()=>{pickingRound=false;render();}));
    return;
  }
  const results=list.map(q=>round.answers[q.id]?.passed);
  const done=results.filter(v=>typeof v==="boolean").length;
  const pending=list.filter(q=>needsReview(q,round.answers[q.id] || {})).length;
  const hits=results.filter(v=>v===true).length;
  const complete=done===list.length;
  panel.innerHTML='<div class="round-summary"><div><h3>'+safe(round.label)+'</h3><p>'+ (drill?'原题 '+safe(round.origin)+' · ':'')+'已完成 '+done+' / '+list.length+' 题'+(pending?' · 待自评 '+pending+' 题':'')+'</p></div><span class="round-score">'+(complete?'本轮完成 · ':'')+'答对 '+hits+' 题'+(complete?' · 正确率 '+Math.round(hits/list.length*100)+'%':'')+'</span></div><div class="round-actions"></div>';
  const actions=panel.querySelector(".round-actions");
  actions.append(button(drill?"另选错题":"重新组卷","secondary",()=>{pickingRound=true;render();}));
  if(drill)actions.append(button("返回原题","secondary",()=>backToSource(round)));
}
function render(){
  const list=filtered(false,ui.id);
  renderHeader();
  renderRoundPanel(list);
  const showQuestion=!inRound() || (!pickingRound && list.length>0);
  $("question").hidden=!showQuestion;
  if(showQuestion)renderQuestion(list);else $("question").replaceChildren();
  renderMap(showQuestion?list:[]);
}
function applyDeepLink() {
  const deepLink=location.hash;
  if(deepLink==="#ecf") {
    ui.section="practice";pickingRound=false;selectTopic("ecf");
  } else if(deepLink==="#ecf-extra") {
    showCollection("@ecf-extra","ecf");
  } else if(deepLink==="#exam-papers") {
    showCollection("@exam","*");
  } else if(["#conc-homework","#conc-review","#conc-sprint","#conc",...labPanels.map(id=>"#"+id)].includes(deepLink)) {
    showCollection(deepLink.startsWith("#conc-")?"@"+deepLink.slice(1):"all","conc");
    for(const id of labPanels){
      $(id).open=deepLink==="#"+id;
      if($(id).open)$(id).scrollIntoView({block:"start"});
    }
  } else if(["#io-homework","#vm-homework","#ecf-homework"].includes(deepLink)) {
    showCollection("@homework",deepLink.slice(1,-"-homework".length));
  } else if(deepLink==="#network-homework") {
    showCollection("@network-homework","net");
  } else if(deepLink==="#textbook-network") {
    showCollection("@textbook","net");
  } else if(deepLink==="#socket-basics") {
    showCollection("@socket","net");
  } else if(deepLink==="#network") {
    ui.section="practice";pickingRound=false;selectTopic("net");
  } else if(["#classroom","#code-practice","#dup2-detail"].includes(deepLink)) {
    showCollection(deepLink==="#classroom"?"@classroom":"@code",deepLink==="#dup2-detail"?"io":"*");
    if(deepLink==="#dup2-detail")navigate("code-io-02");
  } else if(Object.hasOwn(ioPanels,deepLink.slice(1))) {
    showCollection("all","io");
    for(const panel of $("io-tools").children)panel.open=panel.id===deepLink.slice(1);
    $(deepLink.slice(1)).scrollIntoView({block:"start"});
  } else if(deepLink==="#rio-readn") {
    ui.section="practice";ui.topic="io";ui.type="long";ui.group=isOptional(byId.get("io-sample-03"))?"@io-samples":"all";
    pickingRound=false;db.position[posKey()]="io-sample-03";restore();
  } else if(deepLink==="#io-samples")showIoSamples();
  else return false;
  try { history.replaceState(null,"",location.href.split("#")[0]); } catch { /* Local reader may restrict history. */ }
  return true;
}
// 旧版未评完的提交只留在最近一轮。仅补回缺失的记录，不覆盖后来的专题作答。
for(const id of db.rounds.drill?.ids || []) {
  const q=byId.get(id),r=db.rounds.drill.answers?.[id];
  if(!q || !r?.submitted || db.records[id] || !allQuestions.includes(q))continue;
  if(needsReview(q,r))storeDrillSubmission(q,r);
  else if(typeof r.passed==="boolean")db.records[id]=structuredClone(r);
}
window.addEventListener("hashchange",applyDeepLink);
if(!applyDeepLink())restore();
