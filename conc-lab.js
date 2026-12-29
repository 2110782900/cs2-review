// 并发编程的图解与练习。演示只保留当前面板状态，不写入作答记录。
const concLab = (() => {
  const sprint = ["conc-03","conc-21","conc-10","conc-17","conc-20"];
  function box(html) {
    const node=document.createElement("div");
    node.className="cl";
    node.innerHTML=html;
    return node;
  }
  const cells=(n,k)=>'<div class="cl-slots">'+Array.from({length:n},(_,i)=>
    i<k?'<span class="occupied">●</span>':'<span>·</span>').join("")+'</div>';
  const row=(...parts)=>'<div class="cl-row">'+parts.map((part,i)=>(i?'<span class="cl-arr" aria-hidden="true">→</span>':'')+'<div>'+part+'</div>').join("")+'</div>';
  function diagram(id,answer) {
    if(!answer) {
      if(id==="conc-17")return box('<strong>缓冲区快照</strong>'+cells(6,2)+'<small>实心圆表示已有数据，点表示空位。</small>');
      if(id==="conc-23")return box(row("T1 持有 A","等待 B","B 由 T2 持有")+row("T2 持有 B","等待 A","A 由 T1 持有"));
      return;
    }
    if(id==="conc-20")return box('<strong>队列满时，下一条连接在哪里？</strong>'+
      row('主线程<br><b>刚接到 1 个 fd</b>','等待区 · 8 / 8'+cells(8,8),'工作线程<br><b>4 个正在回显</b>')+
      '<p>此刻共接入 13 个客户。第 13 条连接还没入队，前 4 条已经出队。工作线程取出下一项就可归还空位，无须等这项回显结束。</p>'+
      '<small>主线程入队后若立即 close，工作线程就可能拿到无效或已复用的编号。线程共享同一张描述符表。</small>');
    if(id==="conc-21")return box('<strong>同一地址，两次写入</strong>'+
      row('T1 返回 p','静态 buf = A','p 指向 buf')+
      row('T2 再次调用','静态 buf = B','T1 复制到 B')+
      '<small>保护范围应覆盖从产生结果到复制完成的整个过程。下方代码给出两种独立改法。</small>');
    if(id==="conc-08"||id==="exam-b-3b"||id==="conc-review-04")return box('<strong>复制地址与复制数值</strong>'+
      row("同一地址","两个参数都指向 x","后一次赋值覆盖 x")+
      row("独立存储","参数各指向一份快照","先取值，再释放堆块")+
      '<small>线程启动的顺序不保证参数读取的顺序。修改前的交错仅作课内示意，真实 C 数据竞争会导致未定义行为。</small>');
    if(id==="conc-15")return box('<strong>两种调度都满足 A 先于 B</strong>'+row('T2 先到 P','等到 A 完成后 V','T2 取得许可，执行 B')+row('T1 先完成 A','V 留下一个许可','T2 再执行 P、B'));
    if(id==="conc-11"||id==="conc-zhs-08")return box('<strong>栈上的对象也能被其他线程访问</strong>'+row("另一线程持有指针","解引用","原线程栈上的对象")+'<small>判断共享性要数引用同一实例的线程。另需检查对象是否仍在生存期内。</small>');
  }

  // 每次点击尝试一条原子操作。P 遇到 0 时保留 PC，等待唤醒后重新调度。
  function buffer(initial=0) {
    const el=box('<div class="cl-modes">'+["正确顺序","队满 · 生产者先拿锁","队空 · 消费者先拿锁"].map((x,i)=>'<button data-mode="'+i+'">'+x+'</button>').join("")+'</div>'+
      '<div class="cl-meters"></div><div class="cl-buffer"></div><div class="cl-pair"></div>'+
      '<div class="cl-msg" role="status"></div><div class="cl-foot"><button data-undo>上一步</button><button data-reset>重置</button><button data-fix>按正确顺序重试</button></div>'+
      '<small>每边各执行一轮。P 遇到 0 就停在原处，许可恢复后再点该线程继续。实心圆表示队列里的数据。拿到许可后，还要执行插入或取出，存量才会改变。</small>');
    const get=s=>el.querySelector(s);
    const names=["生产者","消费者"];
    let state,history,mode,full,ops;
    function reset(m,startFull=m!==2) {
      mode=m;full=startFull;history=[];
      const n=full?3:0;
      state={n,slots:3-n,items:n,mutex:1,pc:[0,0],wait:[false,false],msg:full?"队列已满。试着先让生产者申请空位，再运行消费者。":"队列为空。试着先让消费者等产品，再运行生产者。"};
      ops=[["P(slots)","P(mutex)","放入一项","V(mutex)","V(items)"],["P(items)","P(mutex)","取出一项","V(mutex)","V(slots)"]];
      if(m) {
        const op=ops[m-1]; [op[0],op[1]]=[op[1],op[0]];
        state.msg=(full?"满队列，先点两次生产者":"空队列，先点两次消费者")+"，再点两次另一方。观察谁占着 mutex。";
      }
      paint();
    }
    function step(i) {
      const s=state,pc=s.pc[i],op=ops[i][pc];
      if(!op||s.wait[i])return;
      history.push(structuredClone(s));
      const key=op.slice(2,-1);
      if(op[0]==="P"&&s[key]===0) {
        s.wait[i]=true;
        s.msg=names[i]+" 等待 "+key+"，此时不会自动释放已经取得的许可。";
      } else {
        if(pc===2)s.n+=i===0?1:-1;
        else s[key]+=op[0]==="P"?-1:1;
        s.pc[i]++;
        s.msg=names[i]+" 执行 "+op+"。"+(pc===2?"存量改变，稍后才会发布新许可。":key+" 变为 "+s[key]+"。");
        if(op[0]==="V" && s.wait[1-i] && ops[1-i][s.pc[1-i]]==="P("+key+")"){
          s.wait[1-i]=false;s.msg+=names[1-i]+" 现在可以继续执行 P。";
        }
      }
      if(s.wait.every(Boolean))s.msg=full?"死锁。生产者持锁等空位，消费者拿不到锁来腾空位。":"死锁。消费者持锁等产品，生产者拿不到锁来放入产品。";
      if(s.pc.every(x=>x===5))s.msg="两边都完成了。一次插入、一次取出，三个信号量恢复初值。";
      paint();
    }
    function paint(){
      const s=state;
      el.querySelectorAll("[data-mode]").forEach((b,i)=>b.setAttribute("aria-pressed",String(i===mode)));
      get(".cl-meters").innerHTML=["slots","items","mutex"].map(k=>'<span>'+k+' <b>'+s[k]+'</b></span>').join("");
      get(".cl-buffer").innerHTML='<small>实际存量 '+s.n+' / 3</small>'+cells(3,s.n);
      get(".cl-pair").innerHTML=ops.map((a,i)=>'<section><button data-thread="'+i+'" '+(s.wait[i]||s.pc[i]===5?"disabled":"")+'>'+names[i]+(s.wait[i]?" · 阻塞":s.pc[i]===5?" · 完成":"走一步")+'</button>'+
        a.map((o,k)=>'<div class="'+(k<s.pc[i]?"done":k===s.pc[i]?s.wait[i]?"stop":"next":"")+'">'+(k<s.pc[i]?"✓ ":k===s.pc[i]?"› ":"")+o+'</div>').join("")+'</section>').join("");
      get(".cl-msg").textContent=s.msg;get(".cl-msg").classList.toggle("stop",s.wait.every(Boolean));
      get("[data-undo]").disabled=!history.length;get("[data-fix]").hidden=!mode;
    }
    el.onclick=e=>{
      const d=e.target.dataset;
      if(d.mode!=null)reset(+d.mode);
      if(d.thread!=null){step(+d.thread);const b=get('[data-thread="'+d.thread+'"]');if(!b.disabled)b.focus({preventScroll:true});}
      if(d.reset!=null)reset(mode,full);
      if(d.fix!=null)reset(0,full);
      if(d.undo!=null&&history.length){state=history.pop();paint();}
    };
    reset(initial);return el;
  }

  function counts(id) {
    const zero=id!=="conc-10",x=id==="conc-12"?"x":"cnt";
    const paths=x==="x"?["112221","222111"]:["121212","111222"];
    const el=box('<strong>逐条执行 L / U / S</strong><div class="cl-modes"><button>甲 · 交错</button><button>乙 · 串行</button></div><div class="cl-chain"></div><div class="cl-meters"></div><div class="cl-msg" role="status"></div><div class="cl-foot"><button>上一步</button><button>下一步</button></div>');
    let mode=0,k=0;
    const [a,b,prev,next]=el.querySelectorAll("button");
    function draw(){
      const reg=["—","—","—"],pc=[0,0,0];
      let shared=zero?0:5,msg="初值为 "+shared+"。每个线程只使用自己的寄存器。";
      el.querySelector(".cl-chain").innerHTML=[...paths[mode]].map((t,i)=>{
        const op="LUS"[pc[t]++];
        if(i<k) {
          if(op==="L")reg[t]=shared;
          if(op==="U")reg[t]++;
          if(op==="S")shared=reg[t];
          msg="T"+t+(op==="L"?" 读到 "+shared:op==="U"?" 在寄存器中加 1，共享值未变":" 写回 "+shared)+"。";
        }
        return '<span class="'+(i===k-1?"next":i<k?"done":"")+'">'+op+t+'</span>';
      }).join("");
      el.querySelector(".cl-meters").innerHTML=[x,"r₁","r₂"].map((v,i)=>'<span>'+v+' <b>'+(i?reg[i]:shared)+'</b></span>').join("");
      el.querySelector(".cl-msg").textContent=msg+(k===6?mode?"第二个线程读到了第一次写回的新值。":"两次读取都发生在首次写回之前，丢失一次更新。":"");
      prev.disabled=!k;next.textContent=k===6?"重放":"下一步";
      [a,b].forEach((v,i)=>v.setAttribute("aria-pressed",String(mode===i)));
    }
    a.onclick=b.onclick=e=>{mode=+(e.currentTarget===b);k=0;draw();};
    prev.onclick=()=>{k--;draw();};next.onclick=()=>{k=(k+1)%7;draw();};
    draw();return el;
  }

  function events(){
    const el=box('<strong>一次 select 可以报告多个就绪描述符</strong><p>fd 3 监听新连接，fd 4、5 服务已连接的客户。切换本轮发生的事件，观察返回值和下一轮的监听集合。</p>'+
      '<div class="cl-modes"><button>3 · 新连接</button><button>4 · 完整一行</button><button>5 · 对端 EOF</button></div>'+
      '<div class="cl-event"></div><pre>pool.ready_set = pool.read_set;\npool.nready = Select(pool.maxfd + 1,\n    &amp;pool.ready_set, NULL, NULL, NULL);\nif (FD_ISSET(listenfd, &amp;pool.ready_set))\n    add_client(Accept(listenfd, NULL, NULL), &amp;pool);\ncheck_clients(&amp;pool);</pre>'+
      '<div class="cl-msg" role="status"></div><small>课件 12 · 第 18、22–24 页。每次从同一初态推演，假设新 fd 为 6，连接 5 无剩余数据。select 会改写传入的集合，所以每轮先复制。已连接套接字可读也可能意味着读到 EOF。</small>');
    const on=[true,false,true];
    function draw(){
      el.querySelectorAll("button").forEach((b,i)=>b.setAttribute("aria-pressed",String(on[i])));
      const ready=[3,4,5].filter((_,i)=>on[i]),next=[3,4,...(on[2]?[]:[5]),...(on[0]?[6]:[])];
      el.querySelector(".cl-event").innerHTML=row("read_set<br><b>{3, 4, 5}</b>",ready.length?'返回 '+ready.length+'<br><b>{'+ready.join(", ")+'}</b>':'等待中<br>尚未返回',ready.length?'下轮 read_set<br><b>{'+next.join(", ")+'}</b>':'尚未进入下轮');
      el.querySelector(".cl-msg").textContent=ready.length?
        [on[0]?"3 就绪，accept 得到 6 并加入监听集合。新 fd 不在本轮就绪集合中。":"",
         on[1]?"从 4 读一行并回显，保留 4。":"",
         on[2]?"从 5 读到 0，close 后用 FD_CLR 移除它，释放客户槽位。":""].join(" "):
        "没有事件且超时参数为 NULL。若无信号或错误，select 会继续等待，不会返回 0。";
    }
    el.querySelectorAll("button").forEach((b,i)=>b.onclick=()=>{on[i]=!on[i];draw();});
    draw();return el;
  }
  function panel(title,factory) {
    const d=document.createElement("details"),s=document.createElement("summary");
    d.className="echo-panel";s.textContent=title;d.append(s,factory());return d;
  }
  // 只交代读题需要的前置术语。智慧树原题和存档数据保持不变。
  const terms={
    "conc-03":"shutdown 可以只关闭连接的一个方向。客户调用 shutdown(fd, SHUT_WR) 后不能再发数据，仍能接收回显。这里请求读取 1 字节时，read 返回 0 表示读到了 EOF。",
    "conc-04":"Echo 把收到的字节原样发回。SIGCHLD 是子进程退出等状态变化时，内核通知父进程的信号。",
    "conc-06":"这里的“可连接”（joinable）指线程的一种状态，与网络连接无关。",
    "conc-08":"fd 是描述符编号，&connfd 是保存该编号的变量地址。worker 的参数 arg 接收创建线程时传入的指针值。",
    "conc-16":"预处理是生成日志正文前的准备工作。同一条记录由时间戳和正文两次写入组成。",
    "conc-19":"w 控制对共享数据的访问。读者可以成组读取，写者必须独占。",
    "conc-20":"预线程化指提前创建一组工作线程并重复使用。sbuf_insert 入队，sbuf_remove 出队，echo_cnt 负责回显并统计字节数。EOF 表示对端的发送已结束且数据已读完。",
    "conc-21":"strcpy(dest, p) 在执行这一行时，才把 p 指向的字符串复制到 dest。形参 const char *s 限定的是通过 s 对源串的访问。",
    "conc-24":"src、dst 分别代表转出和转入账户。每个账户都有一把自己的锁。",
    "exam-b-3a":"listenfd 用来接受新连接，connfd 用来与某个已经连接的客户读写。这里的 fd 是进程描述符表中的编号。",
    "exam-b-3b":"malloc 申请堆空间，&connfd 表示变量本身的地址。题目按课件给定的线程交错分析。",
    "conc-zhs-03":"pthread_self() 返回调用线程自己的线程 ID。",
    "conc-zhs-07":"课件中以大写字母开头的 Accept、Fork、Close 等是带错误处理的封装，成功时按对应小写函数理解。",
    "conc-zhs-08":"这里的对等线程指主线程创建的工作线程。变量实例指运行时实际分配的一份存储。",
    "conc-zhs-09":"Sem_wait 与 Sem_post 分别对应 P、V 操作。sp 指向所有参与线程共用的缓冲区。",
    "conc-review-03a":"Sem_wait 对应 P，Sem_post 对应 V。rear 是循环队列的尾部下标。",
    "conc-review-04":"vargp 是线程入口函数的参数，*(int *)vargp 表示按 int 指针解释该地址并读取其中的值。"
  };
  function attach(q,card,submitted) {
    const prompt=card.querySelector(".prompt");
    if(terms[q.id]){
      const note=document.createElement("aside");
      note.className="cl-term";
      const label=document.createElement("strong");
      label.textContent="读题提示";
      note.append(label,terms[q.id]);
      prompt.after(note);
    }
    const fig=diagram(q.id,false);
    if(fig)prompt.after(fig);
    if(!submitted)return;
    const ref=card.querySelector(".review-guide");
    const graph=diagram(q.id,true);if(graph)ref.before(graph);
    if(["conc-10","conc-12","conc-review-02"].includes(q.id))ref.before(counts(q.id));
    if(["conc-17","conc-18","conc-20","conc-zhs-09","conc-review-03a"].includes(q.id))
      ref.before(panel("动手调度 · 空位、产品与互斥锁",()=>buffer(q.id==="conc-review-03a"?1:0)));
    if(["conc-04","conc-01","conc-20"].includes(q.id))ref.before(panel("换成事件驱动 · 哪些 fd 准备好了？",events));
  }
  return {sprint,attach,buffer,events};
})();
