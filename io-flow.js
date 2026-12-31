"use strict";
// 课件模型只数图中所示的引用，打开项的引用数由当前连线计算。
const ioFlow=(()=>{
  function choices(box,labels,pick,initial=0){
    const bar=document.createElement("div");
    bar.className="il-row flow-tabs";
    labels.forEach((text,i)=>{
      const b=document.createElement("button");
      b.type="button";b.textContent=text;
      b.setAttribute("aria-pressed",String(i===initial));
      b.onclick=()=>{
        [...bar.children].forEach(x=>x.setAttribute("aria-pressed",String(x===b)));
        pick(i);
      };
      bar.append(b);
    });
    box.append(bar);
  }
  function player(box){
    const frame=document.createElement("div"),ctrl=document.createElement("div");
    ctrl.className="il-row flow-ctrl";
    ctrl.innerHTML='<button>上一步</button><small></small><button class="il-main">下一步</button><button>自动播放</button>';
    const [prev,next,play]=ctrl.querySelectorAll("button");
    box.append(frame,ctrl);
    let timer,frames,i;
    function stop(){
      clearInterval(timer);timer=null;play.textContent="自动播放";frame.setAttribute("aria-live","polite");
    }
    function draw(){
      const [cmd,fig,why]=frames[i];
      const code=document.createElement("div");
      code.className="il-code";code.textContent=cmd;
      frame.innerHTML=fig+'<div class="flow-hint">'+why+'</div>';frame.prepend(code);
      ctrl.querySelector("small").textContent=(i+1)+" / "+frames.length;
      prev.disabled=i===0;
      next.textContent=i===frames.length-1?"从头看":"下一步";
      if(i===frames.length-1)stop();
    }
    prev.onclick=()=>{stop();i--;draw()};
    next.onclick=()=>{stop();i=(i+1)%frames.length;draw()};
    play.onclick=()=>{
      if(timer){stop();return}
      if(i===frames.length-1){i=0;draw()}
      play.textContent="暂停";frame.setAttribute("aria-live","off");
      timer=setInterval(()=>{
        if(!frame.isConnected || !frame.getClientRects().length || document.hidden){stop();return}
        i++;draw();
      },2600);
    };
    return list=>{stop();frames=list;i=0;draw()};
  }
  function edges(a,b){
    const paths=a.map((item,i)=>{
      const j=b.findIndex(t=>t.key===item.to);
      if(j<0)return "";
      const y=100*(i+.5)/a.length,z=100*(j+.5)/b.length;
      return '<g class="edge-'+item.color+'"><path vector-effect="non-scaling-stroke" d="M0 '+y+' C48 '+y+',48 '+z+',92 '+z+'"/><path d="M100 '+z+' l-20 -1.9 v3.8 Z"/></g>';
    });
    return '<svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">'+paths.join("")+'</svg>';
  }
  function column(rows){
    return '<div class="flow-col">'+rows.map(r=>'<div><div class="flow-node box-'+r.color+'">'+r.html+'</div></div>').join("")+'</div>';
  }
  function diagram(fds,opens,files){
    const left=Object.entries(fds).map(([key,to])=>({key,to,color:to||"off",html:key+"<small>"+(to?"指向 "+to:"已关闭")+"</small>"}));
    const middle=Object.entries(opens).map(([key,[to,pos]])=>{
      const refs=left.filter(f=>f.to===key).length;
      return {key,to:refs?to:null,color:refs?key:"off",html:'<b>'+key+'</b>'+(refs?'<small>pos '+pos+'<br>refcnt '+refs+'</small>':'<small>已释放</small>')};
    });
    const right=Object.entries(files).map(([key,meta])=>({key,color:"node",html:key+'<small>'+meta+'</small>'}));
    return '<div class="flow-labels"><b>描述符表<small>每个进程</small></b><b>打开文件表<small>内核共享</small></b><b>v-node 表<small>文件元数据</small></b></div>'+
      '<div class="flow-graph" style="--rows:'+Math.max(left.length,2)+'">'+column(left)+edges(left,middle)+column(middle)+edges(middle,right)+column(right)+'</div>';
  }
  function sharing(mode,writing){
    const split=mode===0,fork=mode===2,frames=[];
    const first=fork?"父 fd 4":"fd 3",second=fork?"子 fd 4":"fd 4";
    const fds={[first]:"A"},opens={A:["data",0]};
    let text="HelloWorld";
    function step(op,note){
      frames.push([op,diagram(fds,opens,{data:"普通文件<br>10 字节"})+
        '<div class="flow-output">文件内容 <b>'+text+'</b></div>',note]);
    }
    step('open("data", O_RDWR) → '+first,"初始内容为 HelloWorld。假设没有其他引用，按演示顺序成功读写，每次都读满或写满 5 字节。");
    if(split)opens.B=["data",0];
    fds[second]=split?"B":"A";
    step(['open("data", O_RDWR) → fd 4','dup(3) → fd 4','fork()'][mode],[
      "两次 open 各产生一个打开项。A、B 指向相同的文件，偏移量各自从 0 开始。",
      "同一进程新增一个 fd 4。两条箭头汇入 A，引用数为 2，只维护一份偏移量。",
      "父子各有一张描述符表。两边的 fd 4 都引用 A，引用数变为 2。这里约定父先操作。"
    ][mode]);
    for(const [i,key] of [first,second].entries()){
      const entry=opens[fds[key]],pos=entry[1],part=writing?(i?"BBBBB":"AAAAA"):text.slice(pos,pos+5);
      if(writing)text=text.slice(0,pos)+part+text.slice(pos+5);
      entry[1]+=5;
      step(key+' · '+(writing?'write(fd, "'+part+'", 5)':'read(fd, buf, 5) → 读到 '+part),
        fds[key]+" 的偏移从 "+pos+" 走到 "+entry[1]+"。"+(!i?(split?"B 还停在 0。":"另一个描述符也会从 5 开始。"):
        split?(writing?"第二次从头覆盖，World 保留。":"两次都读到 Hello。"):(writing?"第二次接着写，得到 AAAAABBBBB。":"先读 Hello，后读 World。")));
    }
    fds[first]=null;
    step(first+" · close(fd)",split?"A 的最后一个引用消失。B 与它独立，文件仍存在。":"A 的引用数从 2 减到 1，另一个描述符继续使用同一位置。");
    return frames;
  }
  function redirect(mode){
    const order=mode>=2,wrong=mode===1,frames=[];
    const fds=order?{"fd 1":"A","fd 2":"A"}:{"父 fd 1":"A"};
    const out=order?"fd 1":"子 fd 1",file=order?"fd 4":"子 fd 4";
    const opens={A:["终端","—"]},files={"终端":"字符设备"};
    let content="",tty="";
    const visible=s=>s.replaceAll("\n","\\n");
    function step(op,note){
      frames.push([op,diagram(fds,opens,files)+
        '<div class="flow-output"><span>终端 <b>'+(visible(tty)||"—")+'</b></span><span>foo.txt <b>'+(opens.B?(visible(content)||"空"):"未打开")+'</b></span></div>',note]);
    }
    if(!order){
      step("ls > foo.txt","父 shell 的标准输出指向终端。只画相关引用，假设 0 至 3 已占用，后续调用均成功。");
      fds[out]="A";
      step("fork()","父子各有一张描述符表，共同引用终端打开项 A。重定向只在子进程执行。");
    }else{
      step(mode===2?"cmd > foo.txt 2>&1":"cmd 2>&1 > foo.txt","只画子进程，设 fd 1、2 起初都引用 A，0 至 3 已占用。按从左到右的顺序复制当时的引用。");
    }
    function stderr(){
      fds["fd 2"]=fds[out];
      step("dup2(1, 2)   /* 2>&1 */","让 fd 2 也引用此刻 fd 1 指向的 "+fds[out]+"。以后单独改 fd 1，fd 2 不会跟着改。");
    }
    if(mode===3)stderr();
    fds[file]="B";opens.B=["foo.txt",0];files["foo.txt"]="普通文件<br>0 字节";
    step('open("foo.txt", O_WRONLY | O_CREAT | O_TRUNC, 0666) → 4',"打开或创建文件，截断旧内容。只有 fd 4 引用 B，标准输出仍指向终端。");
    if(wrong)fds[file]=fds[out];else fds[out]=fds[file];
    step(wrong?"dup2(1, 4)   /* 写反了 */":"dup2(4, 1)",wrong?"被改的是 4。它放掉 B 并转向终端，1 没有变化。文件虽已截断，却收不到标准输出。":"被改的是 1。原子地替换目标引用，4 和 1 现在都指向 B，内核没有复制文件内容。");
    fds[file]=null;
    step("close(4)",wrong?"关掉多余的终端引用，标准输出仍去终端。":"只撤掉 fd 4 的箭头。fd 1 仍引用 B，可以继续写入。");
    if(mode===2)stderr();
    step(order?"exec 执行 cmd":'execlp("ls", "ls", (char *)NULL)',"exec 成功后替换程序映像。图中保留的 fd 未设 FD_CLOEXEC，新程序沿用这些描述符。");
    function write(fd,str){
      if(fds[fd]==="A")tty+=str;
      else{content+=str;opens.B[1]+=str.length;files["foo.txt"]="普通文件<br>"+content.length+" 字节"}
    }
    write(out,order?"O":"a\n");
    if(order)write("fd 2","E");
    step(order?'write(1,"O",1); write(2,"E",1);':'write(1, "a\\n", 2)   /* 示意 */',order?
      (mode===2?"两次写入共用 B 的偏移，文件依次收到 O、E。":"标准输出 O 进文件，标准错误 E 仍到终端。"):
      "用 a 和换行代表 ls 的一小段输出，共 2 字节。"+(wrong?"修复时把参数换回 dup2(4, 1)。":"父 shell 的 fd 1 一直指向终端。"));
    if(!order){
      fds[out]=null;
      step("子进程退出 → 父进程 waitpid 返回","子进程退出时释放余下引用。父 shell 仍可向终端显示提示符，磁盘文件保留最终内容。");
    }
    return frames;
  }
  function printFrames(mode){
    const frames=[];
    let buf="",out="",writes=0;
    const fmt=s=>s?JSON.stringify(s):"空";
    function step(stmt,msg){
      frames.push([stmt,'<div class="flow-stream"><div>用户态 · stdout 缓冲<b>'+fmt(buf)+'</b></div><div>已输出的字节<b>'+fmt(out)+'</b></div></div>'+
        '<div class="flow-output">按题设累计 write <b>'+writes+' 次</b></div>',msg]);
    }
    function flush(){if(buf){out+=buf;buf="";writes++}}
    if(mode<2){
      const line=mode===0;
      step(line?"stdout → 终端，行缓冲":"stdout → 文件，全缓冲","假设缓冲容量足够，每次刷新非空缓冲恰好完整 write 一次。对照两种模式，先猜遇到换行时发生什么。");
      buf="a";step('printf("a");',"printf 是用户态库函数，a 先留在 stdout 的缓冲区。");
      buf+="b\n";if(line)flush();
      step('printf("b\\n");',line?"行缓冲遇到换行，ab 和换行一起写出，共 3 字节。":"全缓冲下换行本身不触发刷新。");
      buf+="cd";step('printf("c"); printf("d");',"没有触发刷新，c、d 接在缓冲区尾部。");
      flush();step("fflush(stdout);","把非空缓冲交给底层写出。fflush 不保证数据已持久化到磁盘。");
      step("exit(0);","正常退出会刷新流，但这里缓冲已空。4 次 printf 在本题中对应 "+writes+" 次 write。");
    }else{
      step("stdout 行缓冲，stderr 无缓冲","按课堂 Linux 模型，两条流都连到同一终端。假设每次写出都只调用一次 write。引号内保留空格。");
      buf="hello ";step('fprintf(stdout, "hello ");',"末尾只有空格，hello 还在 stdout 缓冲中。");
      if(mode===4){flush();step("fflush(stdout);","先将 hello 和尾部空格交给终端。")}
      out+=mode===3?"world!\n":"world!";writes++;
      step(mode===3?'fprintf(stderr, "world!\\n");':'fprintf(stderr, "world!");',"stderr 立即写出。即使给 stderr 加换行，也不会替 stdout 刷新。");
      flush();step("return 0;   /* 从 main 返回 */",mode===4?"hello 已经提前输出，顺序为 hello world!。":"正常返回会刷新 stdout，先前等待的 hello 此时才出现。");
    }
    return frames;
  }
  function stdio(box){
    box.replaceChildren();
    choices(box,["行缓冲","全缓冲","两条流","stderr 换行","先 fflush"],i=>set(printFrames(i)));
    const set=player(box);set(printFrames(0));
    box.insertAdjacentHTML("beforeend",'<details class="il-info"><summary>printf 什么时候进入内核？</summary>'+
      '<p>用户态　main → printf 格式化 → stdout 缓冲 → 需要写出时调用 write 封装函数</p>'+
      '<p>切换点　执行系统调用指令（课件为 syscall），由 CPU 转入内核。按异常分类，这是同步的陷阱。</p>'+
      '<p>内核态　分派到写服务 → 返回用户态。printf 可以先返回，等 fflush 或正常退出时再进入内核写出。</p>'+
      '<p>缓冲满、显式刷新、正常 exit 或从 main 返回都可能触发写出。换行要看是否为行缓冲。_exit 不刷新 stdio。</p></details>');
  }
  function choose(box){
    box.replaceChildren();
    const cases=[
      ["文本行","已有 rio_t，要在 TCP 连接上反复读换行分隔的命令。","rio_readlineb","按行交付，保留预取。目标数组要为末尾的 \\0 留一格。"],
      ["已预读正文","刚用 rio_readlineb 读完头部，接着取 n 字节正文。","rio_readnb","沿用同一 rio_t。直接从 fd 读会绕开已预取的正文。"],
      ["定长记录","全新阻塞连接，无预取，要求无缓冲地尽量读满 32 字节。","rio_readn","循环处理短读，提前 EOF 时检查实际字节数。"],
      ["完整写出","将含零字节的 32 字节记录完整发往阻塞套接字。","rio_writen","使用显式长度 32，短写后继续，出错检查返回值。"],
      ["格式化输出","为普通日志文件 FILE *fp 输出带格式的统计结果。","fprintf","标准 I/O 的流负责格式化和缓冲，注意检查返回值和刷新错误。"],
      ["信号处理","信号处理函数中向有效 fd 输出已备好的单字节标记。","write","write 具有异步信号安全保证。stdio 可能被中断并重入，write 仍可能阻塞或失败。"]
    ];
    const q=document.createElement("div"),opts=document.createElement("div"),result=document.createElement("div");
    q.className="il-goal";result.setAttribute("aria-live","polite");
    function pick(i){
      const [,prompt,answer,why]=cases[i];
      q.textContent=prompt;result.replaceChildren();opts.replaceChildren();
      choices(opts,["rio_readn","rio_readnb","rio_readlineb","write","rio_writen","fprintf"],j=>{
        const ok=opts.querySelectorAll("button")[j].textContent===answer;
        result.textContent=(ok?"✓ 选对了。":"本题优先选 "+answer+"。")+why;
      },-1);
    }
    choices(box,cases.map(c=>c[0]),pick);
    box.append(q,opts,result);pick(0);
    box.insertAdjacentHTML("beforeend",'<details class="il-info"><summary>有缓冲和无缓冲，分的是哪一层？</summary><p>Unix read/write 没有 stdio 的流缓冲。无缓冲 RIO 直接围绕 fd 循环，有缓冲 RIO 通过 rio_t 预取。标准 I/O 由 FILE 流管理缓冲。这里的“无缓冲”并不排除内核缓存。</p></details>');
  }
  function table(box,mode){
    const shell=["redirect","reverse","order"].includes(mode);
    let index=({fork:2,reverse:1,order:2})[mode]||0,write=false;
    const refresh=()=>set(shell?redirect(index):sharing(index,write));
    choices(box,shell?["ls > foo.txt","参数写反","> 文件 2>&1","2>&1 > 文件"]:["两次 open","一次 dup","父子 fork"],i=>{index=i;refresh()},index);
    if(!shell)choices(box,["读 5 字节","写 5 字节"],i=>{write=i===1;refresh()});
    const set=player(box);refresh();
    box.insertAdjacentHTML("beforeend",'<details class="il-info"><summary>三张表怎么读？</summary><p>左栏看哪个进程持有哪个 fd。中栏沿箭头数引用数 refcnt，pos 是下次普通读写的起始偏移。右栏看文件类型和大小。图中只统计展示的引用，终端不使用普通文件偏移。</p><p>看两条箭头在哪一栏汇合。只在右栏汇合时，两个打开项各自移动。若在中栏汇合，read、write 或 lseek 改变的偏移量两边都看得到。</p>'+
      (shell?'<p>dup2(oldfd, newfd) 成功后，newfd 引用 oldfd 所指的打开项。若两个参数是同一个有效 fd，调用不改变它。此时不要再把它当多余 fd 关闭。</p>':'')+'</details>');
  }
  return {table,stdio,choose};
})();
