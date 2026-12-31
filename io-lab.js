"use strict";
// 入口与题后解析共用同一个组件。试走、预读和验算都不写入作答记录。
const ioLab = (()=>{
  const tree = [
    ["/",177,18], ["/home",78,63], ["/usr",275,63],
    ["/home/droh",78,108], ["/usr/include",236,108], ["/usr/bin",363,108],
    ["/home/droh/hello.c",78,153], ["/usr/include/stdio.h",172,153],
    ["/usr/include/sys",277,153], ["/usr/bin/vim",363,153],
    ["/usr/include/sys/unistd.h",277,198]
  ];
  const parent = path=>path.slice(0,path.lastIndexOf("/")) || "/";
  const paths = [
    ["/usr/include/sys","/usr/include/stdio.h","../stdio.h"],
    ["/usr/include/sys","/usr/bin/vim","../../bin/vim"],
    ["/usr/include/sys","/home/droh/hello.c","../../../home/droh/hello.c"],
    ["/usr","/home/droh/hello.c","../home/droh/hello.c"]
  ];
  function tabs(names,selected){
    return names.map((s,i)=>'<button type="button" aria-pressed="'+(selected===i)+'">'+s+'</button>').join("");
  }
  function switcher(el,names,current,onSelect){
    el.innerHTML=tabs(names,current);
    [...el.children].forEach((b,i)=>b.onclick=()=>{
      [...el.children].forEach(x=>x.setAttribute("aria-pressed",String(x===b)));
      onSelect(i);
    });
  }
  function caption(text){
    return '<div class="il-tip"><img src="assets/whale.jpg" alt=""><div>'+text+'</div></div>';
  }
  function directory(box){
    box.innerHTML='<div class="il-row il-targets"></div><div class="il-goal"></div>'+
      '<div class="il-tree"></div><form class="il-row"><input autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="输入相对路径" placeholder="试写相对路径"><button class="il-main">检查</button><button type="button">看走法</button></form>'+
      '<div class="il-trace" aria-live="polite"></div><div class="il-row il-steps"></div>'+
      '<details class="il-info"><summary>目录项里的「链接」是什么？</summary>'+
      '<p>想象鲸鲸的 /home/whale 是一张查找表。文件系统用文件名找到 inode 编号，再由 inode 找到属性和文件数据。下表的编号是假设值。</p>'+
      '<table><thead><tr><th>名字</th><th>inode</th><th>找到的对象</th></tr></thead><tbody>'+
      '<tr><td>.</td><td>100</td><td>当前目录 whale</td></tr><tr><td>..</td><td>80</td><td>父目录 home</td></tr><tr><td>rice.txt</td><td>101</td><td>白饭清单</td></tr></tbody></table>'+
      '<p>在终端用 pwd 看起点，用 cd 切换工作目录，用 ls -a 查看隐藏项。根目录的 .. 仍指向根目录。只剩 . 和 .. 的目录也算空目录。</p></details>';
    const form=box.querySelector("form"),input=form.querySelector("input"),trace=box.querySelector(".il-trace");
    let start,goal,example;
    function paint(path){
      const current=path.at(-1);
      const edges=tree.slice(1).map(([key,x,y])=>{
        const [,px,py]=tree.find(n=>n[0]===parent(key));
        const used=path.some((s,i)=>i && ((s===key && path[i-1]===parent(key)) || (s===parent(key) && path[i-1]===key)));
        return '<path class="'+(used?'walked':'')+'" d="M'+px+' '+py+' v22 H'+x+' V'+y+'"/>';
      });
      const nodes=tree.map(([key,x,y])=>{
        const name=key.split("/").pop()||"/", w=Math.max(50,name.length*9+18);
        const cls=key===current?'at':key===goal?'goal':path.includes(key)?'past':'';
        return '<g class="'+cls+'" transform="translate('+x+' '+y+')"><rect x="'+(-w/2)+'" y="-14" width="'+w+'" height="28" rx="7"/><text y="5">'+name+'</text></g>';
      });
      box.querySelector(".il-tree").innerHTML='<svg viewBox="0 0 410 218" role="img" aria-label="课件目录树节选，深绿为当前位置 '+current+'，目标 '+goal+'">'+edges.join("")+nodes.join("")+'</svg>';
    }
    const steps=box.querySelector(".il-steps");
    function reset(){
      steps.replaceChildren();paint([start]);
      trace.textContent="深绿为当前位置，金色为目标。按图中目录查找，无符号链接。";
    }
    function run(show){
      const value=input.value.trim();
      reset();
      if(!value || value.startsWith("/")){
        trace.textContent=value?"以 / 开头的是绝对路径。请从当前工作目录出发。":"先写一条路径，或点「看走法」。";return;
      }
      const parts=value.split("/").filter(Boolean), path=[start], notes=[];
      let error="";
      for(const part of parts){
        const here=path.at(-1);
        if(!tree.some(n=>parent(n[0])===here)){error=here+" 是文件，不能再往下走。";break;}
        const next=part==="."?here:part===".."?parent(here):(here==="/"?"":here)+"/"+part;
        if(!tree.some(n=>n[0]===next)){error="图中 "+here+" 下找不到 "+part+"。检查 .. 的个数。";break;}
        path.push(next);
        notes.push(part===".."?(here==="/"?"已到根目录，仍在 /":"回到父目录 "+next):part==="."?"停在 "+here:"进入 "+next);
      }
      if(!error && path.at(-1)===goal && value.endsWith("/"))error="目标是普通文件，去掉末尾的 / 再试。";
      let index=show?0:path.length-1;
      function draw(){
        paint(path.slice(0,index+1));
        trace.replaceChildren();
        const track=document.createElement("div");track.className="il-parts";
        ["起点",...parts].forEach((part,i)=>{
          const token=document.createElement("span");
          token.textContent=part;
          if(i===index)token.className="here";
          track.append(token);
        });
        trace.append(track,index?notes[index-1]:"从 "+start+" 出发");
        if(index===path.length-1)trace.append(document.createElement("br"),error || (path[index]===goal?"✓ 到达目标！":"还没有到达目标，看看最后停在了哪里。"));
        prev.disabled=index===0;next.disabled=index===path.length-1;
      }
      const prev=document.createElement("button"),next=document.createElement("button");
      prev.textContent="上一步";next.textContent="下一步";next.className="il-main";
      prev.onclick=()=>{index--;draw()};next.onclick=()=>{index++;draw()};
      if(path.length>1)steps.append(prev,next);
      draw();
    }
    function pick(i){
      [start,goal,example]=paths[i];
      box.querySelector(".il-goal").innerHTML='起点 <b>'+start+'</b><br>目标 <b>'+goal+'</b>';
      input.value="";reset();
    }
    switcher(box.querySelector(".il-targets"),["stdio.h","vim","hello.c","换到 /usr"],0,pick);
    pick(0);input.oninput=reset;
    form.onsubmit=e=>{e.preventDefault();run(false)};
    form.querySelector('[type="button"]').onclick=()=>{input.value=example;run(true)};
  }

  function cells(data,kind){
    return '<div class="il-bytes">'+Array.from(data,(ch,i)=>'<span class="'+kind(i)+'">'+(ch==="\n"?"\\n":ch==="\0"?"\\0":ch)+'</span>').join("")+'</div>';
  }
  function rice(box){
    const file="ABCDEFGHIJKLMNO",capacity=8;
    let take=4,step=0,branch="";
    box.innerHTML='<div class="il-row il-sizes"></div><div class="il-body" aria-live="polite"></div>'+
      '<div class="il-row il-actions"><button>上一步</button><span></span><button class="il-main">下一步</button></div>'+
      '<details class="il-info"><summary>对照 rio_t 的四个成员</summary>'+
      '<pre>int   rio_fd;       /* 文件描述符 */\nint   rio_cnt;      /* 还没交付的字节数 */\nchar *rio_bufptr;   /* 下个待读字节的位置 */\nchar  rio_buf[8];   /* 这里假设容量为 8 */</pre>'+
      '<p>fd = 3 是描述符表的索引，偏移量在打开文件表中。普通文件从偏移 0 开始顺序读，假设没有别的操作改变偏移量。只用这份 RIO 状态时，已交付字节数 = 内核偏移量 − rio_cnt。混入裸 read 后不能再靠这个差值统计 RIO 交付量。</p></details>';
    const [prev,next]=box.querySelectorAll(".il-actions button");
    function draw(){
      const loaded=step>0, used=step<2?0:step===2?3:3+take;
      const consumed=used+(branch==="rio"?1:0), pos=(loaded?capacity:0)+(branch==="raw"?1:0);
      const left=loaded?capacity-consumed:0;
      const actions=["rio_readinitb(&rio, fd)","read(fd, rio.rio_buf, 8) → 8","rio_readnb(&rio, buf, 3) → 返回 3，交付 ABC","rio_readnb(&rio, buf, "+take+") → 返回 "+take+"，交付 "+file.slice(3,used)];
      const notes=[
        "鲸鲸先拿空碗。初始化只记录 fd、清零计数并设置指针，还没调用 read。",
        "第一次要吃 3 口，鲸鲸先打回 8 口白饭。这里暂停在第一次 rio_readnb 内部，假设底层 read 正好读到 8 字节。",
        "吃掉 ABC，碗里还有 DEFGH。数组里的字节仍在，指针向后移了 3 格。",
        "又吃掉 "+file.slice(3,used)+"，碗里还剩 "+file.slice(used,capacity)+"。这次没去食堂打饭，内核偏移量仍为 8。下一字节会是什么？"
      ];
      const result=branch==="rio"?"继续从碗里取，拿到 "+file[used]+"。内核没有再读，偏移量仍为 8。":
        "直接去食堂拿到 I，内核偏移量变为 9。"+file.slice(used,8)+" 仍在碗里，RIO 的指针和计数都没变。";
      const body=box.querySelector(".il-body");
      body.innerHTML='<div class="il-code">'+(branch?(branch==="rio"?"rio_readnb(&rio, &c, 1) → 返回 1，c = "+file[used]:"read(fd, &c, 1) → 返回 1，c = I"):actions[step])+'</div>'+
        '<div class="il-label">普通文件 · fd = 3 <b>内核偏移量 '+pos+'，裸 read 读 '+file[pos]+'</b></div>'+
        cells(file,i=>i===pos?"pointer":i<pos?"taken":"")+
        '<div class="il-label">饭碗 rio_buf <b>rio_cnt = '+left+'</b></div>'+
        cells(loaded?file.slice(0,capacity):"········",i=>!loaded?"":i<consumed?"taken":i===consumed?"pointer left":"left")+
        '<div class="il-pointer">rio_bufptr = rio_buf + '+consumed+(left?"，下一口是 "+file[consumed]:"，没有未读字节")+'</div>'+
        caption(branch?result:notes[step])+
        (step===3?'<div class="il-row il-fork">'+tabs(["继续用 RIO","直接用 read"],branch==="rio"?0:branch==="raw"?1:-1)+'</div><small>两个按钮都从第二次交付后的同一个状态出发。</small>':"");
      body.querySelectorAll("button").forEach((b,i)=>b.onclick=()=>{branch=i?"raw":"rio";draw();body.querySelectorAll("button")[i].focus({preventScroll:true})});
      prev.disabled=step===0;
      next.textContent=step===3?"从头看":"下一步";
      box.querySelector(".il-actions span").textContent=(step+1)+" / 4";
    }
    prev.onclick=()=>{if(branch)branch="";else step--;draw()};
    next.onclick=()=>{branch="";step=(step+1)%4;draw()};
    switcher(box.querySelector(".il-sizes"),["读 3 再读 4","读 3 再读 2"],0,i=>{take=i?2:4;step=0;branch="";draw()});
    draw();
  }
  function lines(box){
    box.innerHTML='<pre>rio_t rio;\nchar buf[8];\nssize_t n;\nrio_readinitb(&amp;rio, STDIN_FILENO);\nwhile ((n = rio_readlineb(&amp;rio, buf, sizeof buf)) &gt; 0)\n    rio_writen(STDOUT_FILENO, buf, n);</pre>'+
      '<div class="il-row il-sizes"></div><div class="il-goal"></div>'+
      '<form class="il-row"><input inputmode="numeric" aria-label="首次读取返回值 n" placeholder="首次返回的 n 是多少？"><button class="il-main">验证 n</button></form>'+
      '<div class="il-body" aria-live="polite"></div>'+
      '<details class="il-info"><summary>标准输入一定来自键盘吗？</summary><p>默认在终端输入和显示。执行 ./cpfile &lt; in.txt &gt; out.txt 后，0 和 1 分别关联输入和输出文件。代码仍从 0 读，向 1 写。换成 Echo 服务时，输入和输出可用同一个全双工 connfd。</p><p>rio.rio_buf 保存预取数据，buf 接收本次交付的字节。这里用 n &gt; 0 演示成功路径，n = 0 表示本次未取到数据就遇到 EOF，负值应处理错误。</p></details>';
    const input=box.querySelector("input"),body=box.querySelector(".il-body");
    let data;
    function pick(i){
      data=["Hello\n","Hello","ABCDEFGH\n"][i];
      input.value="";body.replaceChildren();
      box.querySelector(".il-goal").textContent="输入为 "+JSON.stringify(data)+"，随后 EOF。buf 的容量为 8 字节。";
    }
    switcher(box.querySelector(".il-sizes"),["带换行","末行无换行","一行太长"],0,pick);pick(0);
    input.oninput=()=>body.replaceChildren();
    box.querySelector("form").onsubmit=e=>{
      e.preventDefault();
      if(!/^\d+$/.test(input.value.trim())){body.textContent="填一个非负整数试试。";return}
      const chunk=data.slice(0,7),n=chunk.length;
      body.innerHTML='<div class="il-label"><b>'+(Number(input.value)===n?"✓ 答对啦":"再数一遍")+' · n = '+n+'</b>用户数组 buf</div>'+
        cells((chunk+"\0").padEnd(8,"·"),i=>i<n?"taken":i===n?"left":"")+
        '<p>绿色是本次写出的 '+n+' 字节，黄色是额外补的字符串结束符，点号表示未使用的格子。</p>'+
        caption('<strong>读到的换行符 \\n 计入 n，额外补的 \\0 不计入。</strong><br>'+
          (data.length>7?'首次最多取 8 − 1 = 7 字节，下一次取到 H 和换行，返回 2。':data.endsWith("\n")?'Hello 占 5 字节，加上换行就是 6。写出 6 字节，末尾的 \\0 留在 buf。':'最后一行没有换行。先交出 Hello，下一次读取才返回 0。'));
    };
  }
  function panel(mode){
    const el=document.createElement("details"),summary=document.createElement("summary"),box=document.createElement("div");
    el.className="echo-panel io-panel";box.className="io-lab";
    el.append(summary,box);
    const tabs=["rice","line","printf","choose"];
    if(mode==="path"){
      summary.textContent="目录树与相对路径";
      directory(box);
    }else if(tabs.includes(mode)){
      summary.textContent="缓冲与 I/O 选型";
      const bar=document.createElement("div"),content=document.createElement("div");
      bar.className="il-row il-mode";box.append(bar,content);
      const pick=i=>[rice,lines,ioFlow.stdio,ioFlow.choose][i](content);
      switcher(bar,["鲸鲸吃白饭","按行复制","printf","选接口"],tabs.indexOf(mode),pick);
      pick(tabs.indexOf(mode));
    }else{
      summary.textContent=["share","fork"].includes(mode)?"三表与文件共享":"Shell 重定向";
      ioFlow.table(box,mode);
    }
    return el;
  }
  return {panel};
})();
