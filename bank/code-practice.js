// 课件代码读解与改错。均为教学片段；非可直接运行的完整程序。
// 题号独立，不把历史题目的已答状态套用到新题。
(() => {
  const pc="课件PPT/03. 进程控制.pdf", sg="课件PPT/04. 信号和非本地跳转.pdf";
  const io="小肥鱼的ppt/08. 用户空间IO(3).pdf", va="课件PPT/06. 地址翻译.pdf", mm="课件PPT/07. 动态内存分配.pdf";
  const f=(label,answer,mode="number",others=[])=>({label,mode,answers:[String(answer),...others]});
  const self=(label,answer)=>f(label,answer,"self");
  const r=(file,number,title,focus)=>({file,number,title,focus});
  const lesson=(concept,basics,review,solutionCode)=>({concept,basics,review,...(solutionCode?{solutionCode}:{})});
  const frame=(label,note,rows)=>({label,note,rows});
  const trace=(title,columns,frames)=>({title,columns,frames});
  const ecf=[
    {
      id:"code-ecf-01",type:"long",group:"fork 与进程图",codePractice:true,classroom:true,
      prompt:"阅读代码，分别求 A、B、C 的输出次数。所有 fork 成功，每个进程均运行结束；stdout 无缓冲。",
      code:'printf("A\\n");\nfork();\nprintf("B\\n");\nfork();\nprintf("C\\n");',
      fields:[f("（1）A 输出几次？",1),f("（2）B 输出几次？",2),f("（3）C 输出几次？",4)],
      explanation:"（1）A 为 1 次。此时只有最初的进程，且已输出的 A 不会被 fork 重新执行。\n（2）B 为 2 次。第一次 fork 后，父、子两个进程各执行一次。\n（3）C 为 4 次。第二条 fork 会由已有的两个进程分别执行，产生两个新孩子，总共四个进程各输出一次 C。\n画图时，每经过一个 fork 节点，将到达该节点的每条控制流分成两条。不要只数源码里有几条 fork。题目规定无缓冲，避免把尚未刷出的旧内容复制问题混入这次练习。",
      tip:"先数能走到这一行的进程数，再数输出。源码一行不等于只执行一次。",
      source:"03《进程控制》PDF 第 17 页“两次连续的 fork”结构改编，输出字符替换；不要求枚举全部输出顺序。",
      lesson:lesson("用进程图读短代码","fork 成功后，父、子都从调用后的语句继续；第二次 fork 的执行者包括第一次产生的孩子。",[r(pc,17,"fork 示例：两次连续的 fork","沿图中每个 fork 的两条分支计数。")])
    },
    {
      id:"code-ecf-02",type:"long",group:"处理程序与竞态",codePractice:true,classroom:true,
      prompt:"三个子进程在 SIGCHLD 被阻塞期间均已退出。解除阻塞后，下面的处理程序被调用一次。找出回收逻辑的问题，并改为一次回收所有当前已终止的子进程。只讨论正常回收路径。",
      code:'void child_handler(int sig) {\n    int saved_errno = errno;\n    if (waitpid(-1, NULL, WNOHANG) > 0) {\n        /* 已回收一个孩子 */\n    }\n    errno = saved_errno;\n}',
      fields:[f("（1）这次处理程序返回后，还有几个孩子尚未回收？",2),self("（2）为什么不能指望每个退出事件都对应一次处理程序调用？","普通 SIGCHLD 不排队；阻塞期间多个退出事件可能合并为一个待处理信号，不能按处理程序调用次数推算退出孩子数。"),self("（3）怎样修改回收语句？说明 WNOHANG 的作用。","用 while (waitpid(-1, NULL, WNOHANG) > 0) 循环回收。返回 0 表示还有孩子但当前没有可回收者，使用 WNOHANG 可避免在处理程序里等待仍运行的孩子。")],
      explanation:"（1）2 个。一次成功的 waitpid 只回收一个孩子；if 不会继续检查另外两个。\n（2）SIGCHLD 是普通信号，不用队列为每个退出事件保存一份通知。通知的含义是“可能有孩子状态改变”，不是“恰好一个孩子退出”。\n（3）将 if 改为循环，持续回收返回值为正的孩子。WNOHANG 使没有已终止孩子可回收时立即返回 0；若已没有孩子，则返回 −1 并设置 ECHILD。\n课件第 34 页用 wait 循环讲解“回收全部”的思想；这里用非阻塞 waitpid，使处理程序不会等仍在运行的孩子。下面参考实现另外处理 EINTR，并在退出时恢复 errno；其他错误在完整程序中应按异步信号安全方式记录或处理。",
      tip:"信号通知次数和退出事件次数不是一一对应的。回收循环以 waitpid 的返回值为准。",
      source:"04《信号和非本地跳转》PDF 第 33–34 页改编；WNOHANG/EINTR 语义核对 Linux wait(2)，https://man7.org/linux/man-pages/man2/waitpid.2.html。",
      lesson:lesson("一次通知，循环回收","waitpid 返回正数才表示这次回收了一个孩子。循环回收与使用非阻塞选项分别解决“漏回收”和“在处理程序里久等”的问题。",[r(sg,33,"正确的信号处理（1）","观察课件标为错误的单次 wait。"),r(sg,34,"正确的信号处理（2）","比较循环版本；区分本题增加的 WNOHANG。")], 'void child_handler(int sig) {\n    int saved_errno = errno;\n    for (;;) {\n        pid_t p = waitpid(-1, NULL, WNOHANG);\n        if (p > 0) continue;\n        if (p < 0 && errno == EINTR) continue;\n        break; /* p==0，或已无孩子；其他错误另行处理 */\n    }\n    errno = saved_errno;\n}')
    },
    {
      id:"code-ecf-03",type:"long",group:"处理程序与竞态",codePractice:true,classroom:true,
      prompt:"简化 shell 的 SIGCHLD 处理程序会回收孩子并调用 deletejob(pid)。只有主流程和该处理程序访问作业表。下面为什么可能先删除、后添加同一个作业？请修改阻塞信号的时机。fork 与信号操作均成功。",
      code:'sigemptyset(&mask);\nsigaddset(&mask, SIGCHLD);\npid_t pid = fork();\nif (pid == 0) {\n    execve(path, argv, envp);\n    _exit(127);\n}\nsigprocmask(SIG_BLOCK, &mask, &oldmask);\naddjob(pid);\nsigprocmask(SIG_SETMASK, &oldmask, NULL);',
      fields:[self("（1）写出一种触发错误的执行先后顺序。","父进程 fork 后尚未阻塞 SIGCHLD，子进程先运行并退出；父进程先执行 SIGCHLD 处理程序和 deletejob，随后才执行 addjob。"),self("（2）阻塞应移到哪里？父、子分别何时恢复原屏蔽字？","在 fork 前阻塞 SIGCHLD 并保存 oldmask；父进程 addjob 完成后恢复；子进程在 execve 前恢复继承的原屏蔽字。")],
      explanation:"（1）fork 不保证父进程先继续。孩子可能快速退出，而父进程尚未执行 SIG_BLOCK，于是 deletejob 先发生；等主流程恢复后才 addjob，作业表可能留下一个已结束作业。\n（2）把阻塞移到 fork 前，就保护了从创建孩子到登记作业的整个窗口。父进程 addjob 完成后恢复原屏蔽字，待处理的 SIGCHLD 才有机会递送。\n子进程继承屏蔽字，应在 execve 前恢复 oldmask，避免把 shell 临时设置的屏蔽状态带入新程序。恢复应使用 SIG_SETMASK，不应简单清空所有信号屏蔽。\n课件完整版还阻塞所有信号来保护更一般的共享结构；本题明确只有 SIGCHLD 处理程序访问此表，因此仅保护 SIGCHLD 即可。",
      tip:"要保护的是“fork 到 addjob 完成”这一整段，不只是 addjob 那一行。",
      source:"04《信号和非本地跳转》PDF 第 36–38 页 procmask1/procmask2 代码精简改错；execve 失败路径用 _exit 收尾。",
      lesson:lesson("用信号屏蔽保护登记窗口","阻塞信号不阻止孩子退出，而是推迟父进程运行相关处理程序。登记完成后恢复屏蔽字，才能让回收与作业表顺序一致。",[r(sg,36,"同步流以避免并发错误（1）","观察错误代码把阻塞放在 fork 之后。"),r(sg,38,"同步流以避免并发错误：修正后","对照 fork 前阻塞、子进程恢复、父进程登记后恢复三处位置。")], 'sigemptyset(&mask);\nsigaddset(&mask, SIGCHLD);\nsigprocmask(SIG_BLOCK, &mask, &oldmask);\npid_t pid = fork();\nif (pid == 0) {\n    sigprocmask(SIG_SETMASK, &oldmask, NULL);\n    execve(path, argv, envp);\n    _exit(127);\n}\naddjob(pid);\nsigprocmask(SIG_SETMASK, &oldmask, NULL);')
    },
    {
      id:"code-ecf-04",type:"long",group:"处理程序与竞态",codePractice:true,classroom:true,
      prompt:"SIGCHLD 处理程序会回收唯一的孩子，并把全局 volatile sig_atomic_t done 置为 1。主流程用下面代码等待孩子。指出竞态，并用课件的方法修正。假定原屏蔽字允许 SIGCHLD 递送。",
      code:'/* done 初始为 0，已创建孩子 */\nwhile (!done)\n    pause();',
      fields:[self("（1）为什么孩子已经结束，父进程仍可能一直睡眠？","主流程检查 done 为 0 后、调用 pause 前，SIGCHLD 到达并使 done 变为 1；处理程序返回后主流程仍执行 pause，若再无信号唤醒就会一直等待。"),self("（2）应该怎样安排信号屏蔽、条件检查和等待？","在创建孩子前阻塞 SIGCHLD，保持阻塞状态检查 done；循环中用 sigsuspend(&oldmask) 原子地临时恢复旧屏蔽字并等待，返回后再次检查 done；循环结束后恢复 oldmask。")],
      explanation:"（1）问题窗口在“检查 done”和“进入睡眠”之间。处理程序即使及时把 done 改成 1，也无法撤销已经决定要执行的下一条 pause。\n（2）volatile sig_atomic_t 保障这里的标志读写方式，却不能让“检查 + 睡眠”两条操作自动成为原子动作。\n（3）阻塞 SIGCHLD 后检查条件，再用 sigsuspend 原子地更换屏蔽字并挂起。信号处理程序返回后，sigsuspend 恢复调用前的屏蔽状态；循环重新检查 done。仍需 while，因为其他可捕获信号也可能使等待返回。",
      tip:"把 pause 改成 sleep 只能改变等待表现，不能建立正确的同步关系。关键是原子地解除屏蔽并等待。",
      source:"04《信号和非本地跳转》PDF 第 40–42 页竞态与 sigsuspend 方案改编；https://man7.org/linux/man-pages/man2/sigsuspend.2.html。",
      lesson:lesson("检查条件与等待之间的竞态","sigsuspend 将临时更换屏蔽字与挂起连为一个不可被信号插入的等待操作。必须与事先阻塞及循环检查搭配使用。",[r(sg,40,"显式地等待信号（2）","找到 while(!pid) pause() 的竞态说明。"),r(sg,42,"使用 sigsuspend 等待信号","对照 fork 前阻塞、循环等待和最终恢复。")], '/* 处理程序安装已完成，done 初始为 0 */\nsigemptyset(&mask);\nsigaddset(&mask, SIGCHLD);\nsigprocmask(SIG_BLOCK, &mask, &oldmask);\nif (fork() == 0) {\n    sigprocmask(SIG_SETMASK, &oldmask, NULL);\n    _exit(0);\n}\nwhile (!done)\n    sigsuspend(&oldmask);\nsigprocmask(SIG_SETMASK, &oldmask, NULL);')
    }
  ];
  const systemio=[
    {
      id:"code-io-01",type:"long",group:"描述符与重定向",codePractice:true,classroom:true,
      prompt:"标准输出原本指向终端，fd=5 指向已打开的可写文件 out.txt。程序希望把字符 X 写入文件，但下面参数写反了。假定这些调用成功，分析结果并改正。",
      code:'dup2(1, 5);\nclose(5);\nwrite(1, "X", 1);',
      fields:[f("（1）原代码把 X 写到哪里？填“终端”或“文件”。","终端","text"),self("（2）写出应修改的一行，并说明两个参数各有什么作用。","改为 dup2(5, 1)。5 是提供已有引用的 oldfd；1 是要被替换的 newfd，即标准输出。"),self("（3）为什么原来的 dup2(1,5) 没有把终端内容复制进文件？","dup2 改变描述符的引用关系，不复制文件内容。原调用让 5 改为引用 1 所指的终端，没有向 out.txt 写入任何字节。")],
      explanation:"（1）终端。错误调用调整的是第二个参数 5；描述符 1 仍指向终端。close(5) 也只关闭 5，最后 write(1,...) 自然仍写终端。\n（2）正确写法是 dup2(5,1)：把 1 的旧引用替换为 5 引用的文件打开项；之后 close(5) 不妨碍 1 使用这个文件打开项。\n（3）把 dup2 读成“让 newfd 指向 oldfd 的打开文件对象”，比记“复制文件描述符”更不容易理解反。它不执行数据复制，也不把旧文件内容搬到新文件。",
      tip:"newfd 是被改变的槽位。箭头改变不等于文件内容发生复制。",
      source:"08《用户空间IO(3)》PDF 第 32–34 页重定向图改为参数改错；dup2 语义核对 https://man7.org/linux/man-pages/man2/dup.2.html。",
      lesson:{...lesson("dup2 改的是第二个参数的引用","dup2(oldfd,newfd) 成功后，newfd 与 oldfd 指向同一个打开文件表项。newfd 原先的引用被替换，oldfd 的引用保持不变。",[r(io,32,"I/O 重定向","用两种参数顺序分别画 1、5 的指向。")],'dup2(5, 1);\nclose(5);\nwrite(1, "X", 1);'),trace:trace("跟踪原来的错误代码",["步骤后的描述符","指向的打开项"],[frame("初始","1 和 5 指向不同的打开项。",[["fd 1","终端 T"],["fd 5","out.txt 的打开项 F"]]),frame("dup2(1,5)","变的是 5；它放弃对 F 的引用，改为引用 T。",[["fd 1","终端 T"],["fd 5","终端 T"]]),frame("close(5)","移除描述符 5 的引用，1 的引用仍在。",[["fd 1","终端 T"],["fd 5","关闭"]]),frame("write(1,\"X\",1)","使用描述符 1，字符写入终端。",[["fd 1","终端 T：收到 X"],["fd 5","关闭"]])])}
    },
    {
      id:"code-io-02",type:"long",group:"描述符与重定向",codePractice:true,classroom:true,
      prompt:"文件 out.txt 初始为空；fd=5 以只写方式打开它，文件位置为 0，未使用 O_APPEND。stdout 原本指向终端。依次执行下面代码，各调用成功且 write 完整写出。分析每一步。",
      code:'dup2(5, 1);\nwrite(5, "A", 1);\nclose(5);\nwrite(1, "B", 1);',
      fields:[f("（1）文件最终的内容是什么？","AB","text",['"AB"']),f("（2）最后共享打开项中的文件位置是多少？",2),self("（3）为什么 close(5) 后的 write(1,...) 仍然能成功？","dup2 后 1 和 5 引用同一个打开文件表项，close(5) 只移除 5 的引用；1 仍持有引用，因此可继续从共享位置写入。")],
      explanation:"（1）AB。write(5,\"A\",1) 从位置 0 写 A，将共享位置推进到 1；write(1,\"B\",1) 接着从位置 1 写 B。\n（2）最终位置为 2。dup2 没有建立一份独立的文件位置，也没有把位置重置。\n（3）close 关闭的是指定描述符所持有的引用，并非无条件销毁文件或所有引用。关闭 5 后，描述符 1 仍指向同一打开项。\n对照两种说法：“同一文件两次 open”通常是两份位置；“dup2 复制已有引用”共享同一份位置。这才是本题的理解重点。",
      tip:"问“关了文件还能写吗”之前，先明确关的是哪个描述符，以及是否还有别的引用。",
      source:"08《用户空间IO(3)》PDF 第 28、32–34 页图示改编，字节参数原创；https://man7.org/linux/man-pages/man2/dup.2.html。",
      lesson:{...lesson("共享文件位置与引用的生存期","打开文件表项保存文件位置；多个描述符引用同一项时，通过任意一个进行读写都会推进同一位置。",[r(io,28,"在内核中如何表示已打开的文件","区分 File pos 所属的中间层与左边的描述符槽位。"),r(io,34,"I/O 重定向示例（2）","沿两个描述符的箭头确认指向同一个打开项。")]),trace:trace("逐句看引用与文件位置",["描述符/打开项","当前状态"],[frame("初始","以下仅统计本例进程中的引用；文件打开项记作 F。",[["fd 1","终端"],["fd 5","F"],["F 的位置 / 文件内容","0 / 空"]]),frame("dup2(5,1)","两个描述符共享 F；没有复制文件，也没有新增独立位置。",[["fd 1","F"],["fd 5","F"],["F 的位置 / 文件内容","0 / 空"]]),frame("write(5,\"A\",1)","经 5 写入，F 的位置由 0 变为 1。",[["fd 1","F"],["fd 5","F"],["F 的位置 / 文件内容","1 / A"]]),frame("close(5)","5 的引用消失；1 保留，所以 F 仍可用。",[["fd 1","F"],["fd 5","关闭"],["F 的位置 / 文件内容","1 / A"]]),frame("write(1,\"B\",1)","经 1 继续从位置 1 写入。",[["fd 1","F"],["fd 5","关闭"],["F 的位置 / 文件内容","2 / AB"]])])}
    },
    {
      id:"code-io-03",type:"long",group:"描述符与重定向",codePractice:true,classroom:true,
      prompt:"shell 希望只把子进程的标准输出重定向到 out.txt，父 shell 继续向终端输出提示。fd=5 在 fork 前已打开该文件。下面代码有什么问题？假定所有调用成功，继承的描述符未设置 close-on-exec；子程序通过描述符 1 输出。",
      code:'pid_t pid = fork();\nif (pid == 0) {\n    execve(path, argv, envp);\n    _exit(127);\n}\ndup2(5, 1);\nwaitpid(pid, NULL, 0);',
      fields:[f("（1）原代码中，子程序的标准输出到哪里？填“终端”或“文件”。","终端","text"),self("（2）dup2 应移到哪里？为什么父进程执行它不能修改孩子的描述符表？","将 dup2(5,1) 移到子分支内、execve 前。fork 后父子拥有各自的描述符表，父进程修改自己的 fd 1 不会改动子进程的 fd 1。"),self("（3）给出子分支的重定向、关闭多余描述符、exec 三步顺序。","先 dup2(5,1)，再 close(5)，最后 execve。execve 失败才执行 _exit；成功后新程序保留描述符 1 的重定向引用。")],
      explanation:"（1）终端。fork 时孩子继承的是 fd 1 指向终端的状态。之后父进程 dup2 只改父进程自己的表，反而使 shell 的输出被重定向。\n（2）父子可以通过继承的描述符引用同一个打开项，但它们的描述符表不是同一张表。要改孩子的 fd 1，应在孩子的分支里操作。\n（3）必须在 execve 前完成。execve 成功后替换程序映像，不返回原代码继续执行；描述符 1 保留到新程序中。dup2 成功后可关掉孩子多余的 5，因为 1 已持有引用。父进程也可独立关闭自己的 5，这不会删除孩子的 1。",
      tip:"fork 后在每个 fd 前加上“父”或“子”。共享打开项不代表共享整张描述符表。",
      source:"08《用户空间IO(3)》PDF 第 31、33–34 页，以及 03《进程控制》PDF 第 32 页，重定向位置改错变式。",
      lesson:lesson("重定向属于调用它的进程","父子继承引用，却各自维护描述符表。shell 通常在子分支、执行新程序之前完成重定向，才能保留父 shell 的终端。",[r(io,33,"I/O 重定向示例","找到“fork 后的子进程中，exec 之前”的时机。"),r(pc,32,"Execve 系统调用","核对成功不返回以及打开文件的保留。")], 'pid_t pid = fork();\nif (pid == 0) {\n    dup2(5, 1);\n    close(5);\n    execve(path, argv, envp);\n    _exit(127);\n}\nclose(5); /* 关闭父进程不再使用的引用 */\nwaitpid(pid, NULL, 0);')
    },
    {
      id:"code-io-04",type:"long",group:"读写语义与短计数",codePractice:true,classroom:true,
      prompt:"下面是按块复制数据的教学片段。某次 read 成功返回 3，并在 buf 的前三个字节写入 ABC。找出随后输出的问题并修正。先假定 write 会完整写出所请求的字节。",
      code:'char buf[8];\nssize_t n;\nwhile ((n = read(infd, buf, sizeof(buf))) > 0) {\n    write(outfd, buf, sizeof(buf));\n}',
      fields:[f("（1）原代码这一轮请求输出多少字节？",8),f("（2）正确的这一轮应请求输出多少字节？",3),self("（3）改写循环体；若取消 write 完整写出的假设，还应怎样处理？","循环体应按 n 输出，即 write(outfd,buf,(size_t)n)。若可能短写，需要循环推进指针并减少剩余长度，或使用 rio_writen，并检查错误；不能只调用一次就假定全部写完。")],
      explanation:"（1）8。sizeof(buf) 是缓冲区容量，不是本次实际读入量。\n（2）3。本次新数据仅为 buf[0..2] 的 ABC，后面的字节不是本次 read 得到的数据。按容量写会把无关或旧内容也作为输出。\n（3）在本题完整写出的假设下，改为 write(outfd,buf,(size_t)n)。更一般的程序使用可靠写循环或 rio_writen，并处理读取失败；课件 cpfile.c 的关键就是把返回长度 n 传给写函数。\n下面用 RIO 的可靠写接口给出正常复制过程；本题不要求背错误处理模板。",
      tip:"sizeof(buf) 回答“能放多少”，n 回答“这次放了多少”。复制数据要用后者。",
      source:"08《用户空间IO(3)》PDF 第 12、15、18、24 页，将 cpfile.c“按 n 写”原则改为错误代码定位。",
      lesson:lesson("按实际长度输出","一次读取和一次写入都是以返回值报告完成量。传给下一步的长度应来自已读到的数据，而不是分配的空间大小。",[r(io,24,"RIO 的使用示例","对照循环中 n 的赋值与 rio_writen 的第三个参数。"),r(io,12,"读文件","重新区分请求长度、返回值和缓冲区容量。")], 'while ((n = read(infd, buf, sizeof(buf))) > 0) {\n    if (rio_writen(outfd, buf, (size_t)n) < 0)\n        /* 处理写错误并停止复制 */ break;\n}\nif (n < 0) { /* 处理读错误；EINTR 可按需要重试 */ }')
    },
    {
      id:"code-io-05",type:"long",group:"RIO 与接口选型",codePractice:true,classroom:true,
      prompt:"下面函数想读够 n 个字节，但循环中有一处指针错误。n=5，buf 容量足够；两次 read 依次读到 AB 和 CDE，均成功。分析结果并修改。",
      code:'size_t left = n;\nssize_t got;\nwhile (left > 0) {\n    got = read(fd, buf, left);\n    if (got <= 0) break;\n    left -= got;\n}',
      fields:[f("（1）第二次 read 后，buf[0..2] 是什么？","CDE","text",['"CDE"']),self("（2）指出错误并给出指针推进的修正。","每次 read 都写入 buf 起点，第二次覆盖了 AB。应设置 char *p=buf，调用 read(fd,p,left)，每次成功后执行 p+=got，同时 left-=got。"),self("（3）对照 rio_readn，EINTR 与 EOF 应分别怎样处理？","read 返回 −1 且 errno=EINTR 时不改变已读量和指针，继续重试；read 直接返回 0 表示 EOF，应结束并返回累计已读量。其他错误单独报告。")],
      explanation:"（1）CDE。错误版本每次都把目标地址设为 buf，因此第二次从 buf[0] 开始覆盖。left 最后虽然变成 0，也不能说明缓冲区保存了正确的 ABCDE。\n（2）累计读取必须同时维护剩余数量和目标指针。第一次读 2 字节后，left=3，p=buf+2；第二次从 p 写 3 字节，才得到 ABCDE。\n（3）EINTR 是可重试的中断路径，本轮没有成功传送时不推进指针；EOF 则使循环提前结束。返回值应为 n-left，即实际累计读取量。参考实现用 continue 表达重试，与课件把 nread 置 0 后继续循环的效果对应。",
      tip:"只减剩余数量、不移目标指针，会“计数看似正确，内容却被覆盖”。",
      source:"08《用户空间IO(3)》PDF 第 19 页 rio_readn 改错变式；删去 bufp 的更新制造单一主要错误，再比较 EINTR/EOF。",
      lesson:lesson("可靠读取的两项循环状态","left 表示还缺多少字节，p 表示下一个字节写到哪里。这两项必须随每次成功的 read 同步更新。",[r(io,19,"rio_readn 的实现","逐行跟踪 nleft、bufp，以及 EINTR 与 EOF 的不同分支。")], 'size_t left = n;\nchar *p = buf;\nwhile (left > 0) {\n    ssize_t got = read(fd, p, left);\n    if (got < 0) {\n        if (errno == EINTR) continue;\n        return -1;\n    }\n    if (got == 0) break;\n    left -= got;\n    p += got;\n}\nreturn n - left;')
    },
    {
      id:"code-io-06",type:"long",group:"RIO 与接口选型",codePractice:true,classroom:true,
      prompt:"普通文件的内容恰为 ABCDEFGH，初始偏移为 0。第一次 rio_readnb 在内部一次预读了全部 8 字节，只向用户交付 2 字节。随后执行原始 read。期间没有其他操作，且该文件的内核位置已到 EOF。分析下面混用接口的问题。",
      code:'rio_readinitb(&rio, fd);\nrio_readnb(&rio, buf, 2);\nssize_t n = read(fd, &c, 1);',
      fields:[f("（1）原始 read 的返回值 n 是多少？",0),self("（2）CDEFGH 去了哪里？为什么 read 没有读到 C？","剩余六字节在 rio 的用户态缓冲区中。底层预读已将内核文件位置推进到 EOF，原始 read 绕过 rio 缓冲区，因此从 EOF 读而返回 0。"),self("（3）要继续取得字符 C，最后一行应怎样修改？","继续使用同一个 rio_t 对象，例如 ssize_t n=rio_readnb(&rio,&c,1)，这样先从其缓冲区取出 C；不能重新初始化 rio 来丢弃已有缓冲状态。")],
      explanation:"（1）0。题目已给定内核位置到达 EOF，原始 read 看的是这个位置，不会自动查看 rio 的缓冲区。\n（2）第一次调用向用户交付 AB，但底层预读把 ABCDEFGH 都取进了 rio 缓冲区。CDEFGH 仍在缓冲中，尚未交付给用户。\n（3）改用同一个 rio 对象的 rio_readnb 继续读取，它会优先消耗未读缓冲字节，返回 1 并给出 C。\n换个文件再试。若文件是 ABCDEFGHIJKLMNO，底层同样只预读 8 字节，先交出 ABC，再交出 DEFG，就剩 H。此时 rio_cnt = 1，rio_bufptr = rio_buf + 7，内核偏移为 8。继续用 RIO 得 H，改用裸 read 则得到 I。这里裸 read 能取到 I，是因为偏移 8 处还有数据。\n不能据此得出“任意两种 RIO 函数都不能混用”。课件允许同一个 rio_t 上的 rio_readlineb 与 rio_readnb 交错；问题在于绕过已有预读状态。",
      tip:"鲸鲸打回 8 口饭，吃了 AB 两口，碗里还剩 CDEFGH。fd 是描述符表的索引，偏移量 8 记在打开文件表里。",
      source:"08《用户空间IO(3)》PDF 第 21–23 页接口混用规则与预读图示改编；预读量明确由题设给定。",
      lesson:lesson("预读使内核位置领先于用户消费位置","有缓冲接口可能提前从内核读取较多字节，再分批交付。原始 read 与无缓冲接口不会自动消耗另一个用户缓冲区里的剩余数据。",[r(io,21,"有缓冲的输入（2）","看可交错使用的两种接口，以及不要混入 rio_readn 的提示。"),r(io,22,"有缓冲输入输出的实现","在图中找到 rio_bufptr、rio_cnt 与 Current File Position。")], 'ssize_t n = rio_readnb(&rio, &c, 1); /* 继续消费同一缓冲区 */')
    }
  ];
  const virtual=[
    {
      id:"code-vm-01",type:"long",group:"放置与合并",codePractice:true,classroom:true,
      prompt:"按课件的简化分割模型，p 为 int 指针，指向块头。长度以 int 单元计，包含头部；最低位为分配标志，块长为偶数。初始 *p=10（空闲块），len=5。阅读代码，所有数值按十进制填写。",
      code:'int newsize = ((len + 1) >> 1) << 1;\nint oldsize = *p & ~1;\n*p = newsize | 1;\nif (newsize < oldsize)\n    *(p + newsize) = oldsize - newsize;',
      fields:[f("（1）newsize 为多少个 int 单元？",6),f("（2）执行后 *p 的编码值是多少？",7),self("（3）剩余空闲块头位于哪里，写入的值是多少？解释 p+newsize 的单位。","剩余块头位于 p+6，写入 10−6=4。p 为 int 指针，p+6 前进 6 个 int 单元，不是 6 字节；剩余头部低位为 0，表示空闲。")],
      explanation:"（1）6。len=5，加 1 后为 6，右移再左移相当于清掉最低位；这里将需求向上取到偶数。\n（2）7。新块长度 6 的最低位原本为 0，6|1=7；低位 1 表示已分配。提取大小时再清掉低位，得到的长度仍是 6，而非 7。\n（3）p+6 处写入 4。原空闲长度为 10，分配 6 后剩 4；最低位为 0，表示剩余块仍空闲。指针单位是 int，若 int 为 4 B，则 p+6 相对 p 前进 24 B。\n这是课件的字单元教学模型，不应把题中长度直接当成真实 malloc 接口的字节请求。",
      tip:"分清三件事：需求长度、包含标志位的头部编码、指针移动的单位。",
      source:"07《动态内存分配》PDF 第 24 页 addblock 精简变式；用 ~1 表达清最低位，长度单位显式补明。",
      lesson:lesson("块分割代码与头部编码","对齐使块长度的低位空出来，可借此保存分配状态。提取大小要屏蔽状态位；分割后的剩余块从旧块起点加新块长度处开始。",[r(mm,24,"分割空闲块","对照 newsize、oldsize、头部标志与剩余块起点四行。")])
    },
    {
      id:"code-vm-02",type:"long",group:"综合查表实战",codePractice:true,classroom:true,
      prompt:"按字节寻址，页大小为 256 B，使用小端序。模拟语句 load_u16(0x12FE) 从该虚拟地址读取连续两字节，组成无符号 16 位整数。根据下表求地址及读取结果。所有访问可读，所需页已驻留；本题不考虑 TLB 和 Cache。",
      code:'uint16_t x = load_u16(0x12FE); /* 模拟内存读取，不是标准 C 库函数 */',
      context:"VPN、PPN、物理地址与字节内容均为十六进制；两个字节都在同一虚拟页内。",
      tables:[{title:"页表摘录",columns:["VPN","有效位","PPN"],rows:[["0x12","1","0x07"],["0x13","1","0x0A"]]},{title:"物理内存字节",columns:["物理地址","内容"],rows:[["0x07FE","0x34"],["0x07FF","0x12"],["0x0A00","0xAB"],["0x0A01","0xCD"]]}],
      fields:[f("（1）首字节的物理地址（十六进制）","07FE","hex"),f("（2）小端序下 x 的值（十六进制）","1234","hex"),f("（3）若只改成大端序，同样两个字节组成的值是多少（十六进制）？","3412","hex")],
      explanation:"（1）页大小为 0x100，VPN=0x12，页内偏移=0xFE。查表得 PPN=0x07，故 PA=0x07×0x100+0xFE=0x07FE。第二字节的虚拟地址为 0x12FF，物理地址为 0x07FF，没有跨页。\n（2）低地址存放 0x34，高地址存放 0x12。小端序把低地址字节作为低 8 位，所以 x=0x12×256+0x34=0x1234。\n（3）大端序将低地址字节作为高 8 位，因此结果为 0x3412。\n地址翻译决定到哪里取字节；字节序决定多个字节如何组成整数。改变字节序不改变本题的页表映射或两个物理地址。",
      tip:"先逐字节定位，再组合数值。不要一看到 34 12 就按书写顺序直接拼成 0x3412。",
      source:"06《地址翻译》PDF 第 4–7 页分页模型；结合用户提供的往年考试回忆中的字节序提醒。表格与参数原创，非去年原题。",
      lesson:lesson("分页翻译与多字节数据解释","页内偏移在翻译时保持不变。取出字节后，再依据端序确定高低位；这两步属于不同问题。",[r(va,5,"使用页表翻译地址","确认 VPN 替换为 PPN、页内偏移不变。")])
    }
  ];
  for(const [id,questions] of [["ecf",ecf],["io",systemio],["vm",virtual]]) {
    const topic=topics.find(t=>t.id===id);
    topic.questions.push(...questions);
  }
})();
