"use strict";
// 仅模拟一次成功的 accept/fork，不访问网络，也不写入学习记录。
function echoFigure(initialMode=0,initialStep=2) {
  const root=document.createElement("section");
  root.className="echo-fig";
  const scenarios=["父先关","子先关","父漏关","子只用 exit"];
  let mode=initialMode, step=initialStep, repaired=false;
  const arrow='<svg aria-hidden="true"><line x1="8%" y1="9" x2="92%" y2="9"/><path d="M-6 4L-1 9L-6 14" style="transform:translateX(92%)"/></svg>';
  const lane=(role,title)=>'<div class="ef-row" data-role="'+role+'"><div class="ef-slot"></div>'+arrow+
    '<div class="ef-obj">'+title+'<span></span></div>'+arrow+'<div class="ef-slot"></div></div>';
  root.innerHTML=`
    <div class="lock-modes" role="group" aria-label="服务端处理 connfd 的方式">
      ${scenarios.map(s=>'<button type="button">'+s+'</button>').join("")}
    </div>
    <div class="ef-event" aria-live="polite"></div>
    <div class="ef-board">
      <div class="ef-name">父进程<br><span>描述符表</span></div>
      <div class="ef-name">内核<br><span>打开文件表</span></div>
      <div class="ef-name">子进程<br><span>描述符表</span></div>
      ${lane("listener","监听套接字")}${lane("connection","连接 A")}
    </div>
    <div class="ef-read" aria-live="polite">
      <div><strong>客户端 A</strong><span></span></div>
      <div class="ef-reason"></div>
    </div>
    <div class="lock-steps">
      <button type="button" class="secondary ef-prev">上一步</button>
      <span></span>
      <button type="button" class="primary ef-next">下一步</button>
      <button type="button" class="secondary ef-fix" hidden>让父进程补关</button>
    </div>
    <details class="ef-source">
      <summary>对照代码 · 智慧树第 7 题节选</summary>
      <pre></pre>
      <p>行号沿用作业，省略地址参数。高亮行对应当前步骤。父子分支可交错运行，行号不代表跨进程的时间先后。</p>
    </details>
    <details class="ef-source">
      <summary>改错自测 · 只删第 15 行或只删第 18 行，后果相同吗？</summary>
      <p><b>只删 15</b>　子进程执行第 16 行 exit(0) 时，内核会关闭它仍持有的 fd。若父进程已执行第 18 行，连接 A 在服务端的最后一份引用随之释放。实际写代码仍建议用完就关。</p>
      <p><b>只删 18</b>　长期运行的父进程持有那份引用。即使子进程退出且已被回收，父进程仍可能累积描述符，客户端也可能等不到 EOF。修复时在父分支进入下一次 Accept 前补上 Close(connfd)。</p>
      <p><b>再想一步</b>　下一次给 connfd 变量赋新值，只会覆盖整数，不会自动关闭旧 fd。waitpid 回收子进程的退出信息，也不会代替父进程 close。</p>
    </details>
    <div class="ef-scope">按课件模型只数本次连接在服务端的描述符引用。假设无额外副本，服务端未调用 shutdown，TCP 正常有序关闭，客户端做非零长度的阻塞读。课件《并发编程》第 12–15 页。</div>`;
  const get=s=>root.querySelector(s);
  const prev=get(".ef-prev"),next=get(".ef-next"),fix=get(".ef-fix");
  const modes=[...root.querySelectorAll(".lock-modes button")];
  const code=[
    [8,"listenfd = Open_listenfd(argv[1]);"],
    [9,"while (1) {"],
    [11,"  connfd = Accept(listenfd, …);"],
    [12,"  if (Fork() == 0) {"],
    [13,"    Close(listenfd);"],
    [14,"    echo(connfd);"],
    [15,"    Close(connfd);"],
    [16,"    exit(0);"],
    [17,"  }"],
    [18,"  Close(connfd);"],
    [19,"}"]
  ];
  function updateRow(role,parent,child) {
    const listen=role==="listener", name=listen?"listenfd":"connfd";
    const row=get('[data-role="'+role+'"]');
    const absent=!listen && step===0;
    row.querySelectorAll(".ef-slot").forEach((slot,i)=>{
      const live=i?child:parent;
      slot.classList.toggle("ef-off",!live);
      slot.textContent=live?name:"—";
      const label=document.createElement("span");
      label.textContent=live?(listen?"fd 3":"fd 4"):i&&step<2?"未创建":i&&step>=7?"已退出":absent?"未取得":"已关闭";
      slot.append(label);
      row.querySelectorAll("svg")[i].style.visibility=live?"visible":"hidden";
    });
    const count=Number(parent)+Number(child);
    row.querySelector(".ef-obj").classList.toggle("ef-off",!count);
    row.querySelector(".ef-obj span").textContent=absent?"尚未接入":"引用数 "+count;
  }
  function draw(){
    const late=mode===1,leak=mode===2,implicit=mode===3;
    const parent=step>0 && (late?step<8:leak?!repaired:step<4);
    const child=step>=2 && step<(implicit?7:6);
    updateRow("listener",true,step===2);
    updateRow("connection",parent,child);
    const done=!parent && !child && step>=6;
    const actions=[
      [8,"父进程开始监听","尚未接入","listenfd 用来接收新连接，不能拿来给 A 回显。"],
      [11,"父进程取得 connfd","TCP 已连接","Accept 返回一个新的描述符。原来的监听套接字仍在。"],
      [12,"fork 后，父子各有一份 fd 3 和 fd 4","连接已建立，尚未发数据","两张表中的 fd 4 都指向连接 A。TCP 连接仍只有一条。"],
      [13,"子进程关闭 listenfd","连接不受影响","子进程不用接新客户。删掉自己的 fd 3，不影响父进程继续监听。"],
      [late?0:18,late?"父进程还没执行第 18 行":leak?"父进程跳过 Close(connfd)":"父进程关闭自己的 connfd","发出一行 hi，再用 shutdown(SHUT_WR) 结束发送","TCP 的两个方向独立。客户端发出 FIN 后仍可读回显，服务端也仍可写。"],
      [14,"子进程回显后，读到客户端的 EOF","读到 hi 和换行，再读一次等待 EOF","客户端先结束了发送，所以子进程读完请求再读到 0。此时服务端还没结束发送。"],
      [15,implicit?"删掉子进程的 Close(connfd)":"子进程关闭 connfd"],
      [16,"子进程执行 exit(0)"],
      [late||repaired?18:0,repaired?"父进程补关了自己的 connfd":late?"父进程此时才关闭 connfd":leak?"父进程仍保留连接 A":"父进程继续等待新客户"]
    ];
    const [line,action,client,why]=actions[step];
    const waiting=child?"子进程尚未退出，仍有它的 fd 4。":"父进程仍有 fd 4。子进程即使被 waitpid 回收，也不能替父进程关掉它。";
    const closing=implicit?"exit 自动关闭子进程还持有的 fd 4。":"最后一份服务端引用已释放。";
    get(".ef-event").textContent=(line?"第 "+line+" 行 · ":"")+action;
    get(".ef-read span").textContent=client || (done?"收到服务端 FIN，数据读完后 read 返回 0（EOF）":"回显已读完，下一次 read 仍在等待");
    get(".ef-reason").textContent=why || (done?closing+"正常关闭时，服务端会发出 FIN，表示这一方向没有后续字节。":waiting+"暂时没数据，不能据此判断对方不会再发送。");
    get(".ef-read").classList.toggle("ef-wait",step>=6&&!done);
    modes.forEach((b,i)=>b.setAttribute("aria-pressed",String(i===mode)));
    get(".ef-source pre").replaceChildren(...code.map(([n,text])=>{
      const el=document.createElement("span");
      const skip=(n===15&&implicit)||(n===18&&leak&&!repaired);
      el.textContent=String(n).padStart(2)+"  "+(skip?"// ":"")+text;
      el.classList.toggle("ef-elided",skip);
      el.classList.toggle("ef-now",n===line);
      return el;
    }));
    get(".lock-steps span").textContent=(step+1)+" / "+actions.length;
    prev.disabled=step===0;
    next.textContent=step===8?"从头看":"下一步";
    fix.hidden=!leak||step!==8||repaired;
  }
  modes.forEach((b,i)=>b.onclick=()=>{mode=i;repaired=false;draw();});
  prev.onclick=()=>{if(!repaired)step=Math.max(0,step-1);repaired=false;draw();};
  next.onclick=()=>{step=(step+1)%9;repaired=false;draw();};
  fix.onclick=()=>{repaired=true;draw();prev.focus({preventScroll:true});};
  draw();
  return root;
}
