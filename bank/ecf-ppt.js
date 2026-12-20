// 保留原题、旧记录和已开始的轮次。以下三道课堂版使用独立题号。
(() => {
  const questions=topics.find(t=>t.id==="ecf").questions;
  function replaceForPractice(id,question) {
    const i=questions.findIndex(q=>q.id===id);
    if(i<0)throw Error("找不到原题 "+id);
    const original=questions[i];
    original.supplemental=true;
    original.ecfExtra=true;
    original.lesson.authorNote="教材选做。课件介绍了等待与回收，WNOHANG 选项的返回规则需另看教材第 8.4.3 节。";
    questions.splice(i,0,{group:original.group,type:original.type,...question});
  }
  const pc=(number,title,focus)=>({file:"课件PPT/03. 进程控制.pdf",number,title,focus});
  const sg=(number,title,focus)=>({file:"课件PPT/04. 信号和非本地跳转.pdf",number,title,focus});
  const num=(label,answer)=>({label,mode:"number",answers:[String(answer)]});
  const self=(label,answer)=>({label,mode:"self",answers:[answer]});

  replaceForPractice("ecf-15",{
    id:"ecf-ppt-15",
    prompt:"父进程有两个子进程，PID 分别为 201 和 202。201 已经退出，202 仍在运行。父进程只想等待并回收 202，应使用（　）。",
    choices:["wait(NULL)","waitpid(202, NULL, 0)","waitpid(201, NULL, 0)","pause()"],correct:1,
    explanation:"选 B。先圈出“只想等待 202”。wait 会收走已经退出的 201。要指定目标，就把 202 写在 waitpid 的第一个参数里。202 还在运行，父进程会等它结束。",
    tip:"NULL 表示不取退出状态。要看等的是谁，读 waitpid 的第一个参数。",
    source:"提纲第 3 页 · 回收子进程。按《进程控制》第 24、27 页改编。",
    lesson:{
      concept:"wait 等任意一个子进程，waitpid 可以指定目标",
      basics:"回收时分开问两件事。要等哪个子进程？是否需要取回它的退出状态？题目只指定了前一件。",
      options:["A．201 已可回收，wait 不会为你专门等 202。","B．指定 PID 为 202，选项为 0，等待该子进程终止。","C．这会回收 201，目标写反了。","D．pause 让进程等待信号，不能用来回收指定孩子。"],
      review:[pc(24,"wait","看“某个子进程”以及返回的 PID。"),pc(27,"waitpid","找到传入 pid[i] 的位置。"),pc(30,"pause","对照等待信号与回收子进程的区别。")]
    }
  });

  replaceForPractice("ecf-16",{
    id:"ecf-ppt-16",
    prompt:"父进程只有两个子进程。它们都已正常退出且尚未回收。阅读代码，假定两次等待均成功。",
    code:"/* pid[0] = 301，pid[1] = 302 */\nfor (int i = 1; i >= 0; --i) {\n    pid_t p = waitpid(pid[i], NULL, 0);\n    printf(\"%d\\n\", (int)p);\n}",
    fields:[num("（1）第一行输出",302),num("（2）第二行输出",301),self("（3）把 waitpid(pid[i], NULL, 0) 改成 wait(NULL)，还能保证这个顺序吗？为什么？","不能。两个孩子都可以回收，wait 不指定 PID，先回收谁没有保证。")],
    explanation:"① i 为 1，指定 pid[1]，所以先打印 302。\n② i 为 0，指定 pid[0]，再打印 301。打印的是回收函数返回的 PID。\n③ 换成 wait(NULL) 后，循环下标不再决定目标。302、301 和 301、302 都可能。自评要写出“不保证”和“未指定目标”两点。",
    tip:"孩子的退出顺序、父进程的回收顺序和屏幕的输出顺序要分开看。题中打印发生在每次回收之后。",
    source:"提纲第 3 页 · wait 与 waitpid。简化《进程控制》第 26–27 页的两个循环。",
    lesson:{concept:"按循环下标跟踪回收顺序",basics:"每次成功等待只回收一个子进程，返回它的 PID。先把数组下标换成具体的 PID，再看 printf 打印什么。",
      review:[pc(27,"指定子进程","看循环从 N−1 开始，waitpid 的第一个参数随 i 变化。"),pc(26,"任意顺序回收","比较 wait 的参数里有没有指定 PID。")]}
  });

  replaceForPractice("code-ecf-02",{
    id:"code-ecf-ppt-02",classroom:true,codePractice:true,
    prompt:"父进程只有三个子进程，均在 SIGCHLD 被阻塞时退出，尚未回收。解除阻塞后，下面的处理程序执行一次。找出问题并改正。假设等待不被其他信号打断。",
    code:"void child_handler(int sig) {\n    int saved = errno;\n    if (wait(NULL) > 0) {\n        /* 回收了一个子进程 */\n    }\n    errno = saved;\n}",
    fields:[num("（1）这次处理结束后，还有几个子进程没有被回收？",2),self("（2）为什么不能等下一次 SIGCHLD 再回收？","普通信号不排队。三次退出可能只对应一个挂起的 SIGCHLD，不能保证再有通知。"),self("（3）按课件修改 if 这一行，并说明循环何时结束。","改成 while (wait(NULL) > 0)。每次成功回收一个孩子，三个都回收后，再调用 wait 返回 −1，循环结束。")],
    explanation:"① 一次 wait 只回收一个，if 只检查一次，所以还剩 3 − 1 = 2 个。\n② 第一个孩子退出时，SIGCHLD 的挂起位置 1。另两个退出时该位仍是 1，不会变成 3。\n③ 将 if 改成 while。本题三个孩子都已退出，前三次 wait 分别返回正 PID，第四次因没有孩子返回 −1。自评要答出信号不排队、循环回收和退出条件。",
    tip:"这里只剩已退出的孩子。如果仍有运行中的子进程，wait 可能阻塞。做题前先核对这个条件。",
    source:"提纲第 3–4 页 · 回收子进程、信号不排队。按《信号和非本地跳转》第 33–34 页改编。",
    lesson:{concept:"一次 SIGCHLD 通知可能对应多个退出事件",basics:"信号告诉父进程有变化。已经退出的子进程各自保留退出信息，要逐个回收。",
      solutionCode:"void child_handler(int sig) {\n    int saved = errno;\n    while (wait(NULL) > 0) {\n        /* 每轮回收一个已终止的子进程 */\n    }\n    errno = saved;\n}",
      review:[sg(33,"单次回收的问题","看每类信号只有一个挂起位，再数 if 中调用了几次 wait。"),sg(34,"循环回收","跟踪 while 的返回值，找出没有子进程时的结束条件。")]}
  });

  // 沿用站内分步表格，每次只看一处次序变化。
  const frames=steps=>steps.map(([label,action,state,note])=>({label,rows:[[action,state]],note}));
  questions.find(q=>q.id==="code-ecf-03").lesson.trace={
    title:"同一个 PID，为什么删了又出现？",columns:["执行的动作","作业表中的 PID 701"],
    frames:frames([
      ["创建孩子","fork 返回 701","还没登记","假设孩子很快退出，父进程还没来得及阻塞 SIGCHLD。"],
      ["处理程序抢先运行","deletejob(701)","找不到记录","孩子已经被回收。作业表里却还没有这个 PID。"],
      ["回到父进程","addjob(701)","出现过期记录","父进程按原计划登记了一个已经结束的作业。"],
      ["从头按修正版执行","先阻塞，再 fork 和 addjob","先登记 701","孩子仍可退出。暂时推迟的是父进程处理 SIGCHLD 的时机。"],
      ["恢复原屏蔽字","处理挂起的 SIGCHLD","正常删除 701","原先允许接收这个信号，恢复后处理程序就能删掉已登记的作业。"]
    ])
  };
  questions.find(q=>q.id==="code-ecf-04").lesson.trace={
    title:"把信号放在判断和睡眠之间",columns:["主流程或处理程序","done 的值"],
    frames:frames([
      ["先判断","检查 !done，决定进入循环体","0","还没执行 pause。"],
      ["信号此时到达","处理程序回收孩子，设置 done 后返回","1","返回位置是刚才准备执行的 pause。"],
      ["继续主流程","调用 pause，等待下一次信号","1","若再无信号，程序不能回到循环条件处重新判断。"],
      ["从头按修正版执行","先阻塞 SIGCHLD，再创建孩子和检查 done","0","这时孩子退出，信号也只会挂起。"],
      ["临时解除阻塞并等待","sigsuspend 使挂起的信号得到处理","1","处理程序返回后，主流程重新检查 done，退出循环并恢复原屏蔽字。"]
    ])
  };
})();
