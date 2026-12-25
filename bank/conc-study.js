// 并发编程练习。题号与知识点分开存储，专项和普通练习共用记录。
(() => {
  const t = topics.find(topic => topic.id === "conc");
  const [process,threads,shared,sem,buffer,safety] = t.groups;
  const slide = (file,number,title,focus) => ({file:"课件PPT/"+file+".pdf",number,title,focus});
  const concurrent = (...a) => slide("12. 并发编程",...a);
  const sync = (...a) => slide("13. 同步",...a);
  const advanced = (...a) => slide("14. 同步：进阶",...a);
  const recap = (...a) => slide("计算机系统基础2_期末总复习(1)",...a);
  const numbered = code => code.split("\n").map((s,i)=>String(i+1).padStart(2)+"  "+s).join("\n");
  const pv = sync(18,"信号量","看 P 在何时阻塞，V 如何增加可用量。");
  const graph = advanced(35,"双锁进度图","分别沿两根轴找每把锁从 P 到 V 的区间，区分死锁区与禁止区。");
  const order = advanced(37,"统一加锁顺序","对比两条轴上的前两个 P，观察禁止区的位置变化。");
  const sbuf = advanced(11,"有界缓冲区","圈出两处先申请资源再加锁的代码，分别假设队列已满或为空。");
  const reentrant = advanced(26,"可重入函数","按课件的集合图检查包含关系。");
  const share = sync(7,"共享变量分析","逐行检查实例由哪些线程引用，尤其注意 msgs 和 myid。");
  function homework(no,group,prompt,choices,key,concept,basics,explanation,options,tip,review,extra={}) {
    t.questions.push({
      id:"conc-zhs-"+String(no).padStart(2,"0"),concHomework:no,group,type:"choice",
      prompt,choices,correct:"ABCD".indexOf(key),explanation,tip,
      source:"智慧树《并发编程》作业第 "+no+" 题，按原题顺序整理。答案依据课件推导。",
      lesson:{concept,basics,options:options.map((s,i)=>"ABCD"[i]+"．"+s),review},...extra
    });
  }

  homework(1,sem,"某资源对应的信号量初值为 3，当前值为 1。当前可用的资源有多少个？",
    ["2","1","0","3"],"B","数还可以领取的许可",
    "把初值 3 想成三张座位卡。一次成功的 P 拿走一张，V 放回一张。",
    "现在盒里还有 1 张卡，下一位可以直接取走。3 − 1 = 2 算出的是已取走且尚未归还的张数。",
    ["2 是已占用量。","当前值就是剩余许可数。","再成功执行一次 P 才变为 0。","3 是初始容量。"],
    "先圈出题目问的是“可用”还是“已占用”。",[pv]);

  homework(2,sem,"5 个线程共享一台设备。设备空闲时最多允许 3 个线程同时使用，每个线程使用前 P 一次、用完 V 一次。信号量初值应为多少？",
    ["0","1","3","5"],"C","用计数信号量限制并发数",
    "初值决定了在任何人归还许可之前，可以有多少次申请成功。",
    "设初值为 3，连续三次 P 后依次剩 2、1、0。第四、第五个申请者要等有人执行 V。谁先得到许可由调度决定。",
    ["所有申请者起初都得等。","一次只能用一个。","恰好允许三个线程同时用。","五个线程都能通过，超过容量。"],
    "设备只有一台，也可以允许多个使用者。看允许同时进入的数量。",[pv,advanced(6,"计数信号量","对照 slots 的初值与容量。")]);

  homework(3,threads,"关于线程的执行方式，下列说法错误的是（　）。",
    ["保持可连接状态的线程结束后，应由其他线程调用 pthread_join 回收其线程资源。","分离线程不能被其他线程 join，因此一定会造成线程资源泄漏。","可连接线程可用 pthread_detach(pthread_self()) 将自己设为分离状态。","线程的连接属性分为可连接（joinable）和分离（detached）。"],"B",
    "线程结束和回收线程资源是两件事",
    "可连接线程结束后保留退出信息供其他线程取得。分离线程结束时，系统自动回收相应的线程资源。",
    "两条常用路径是保持可连接并由同伴 join，或者先分离、结束时自动回收。分离不会替程序释放自行 malloc 的堆块。detach 也不会禁止线程被取消。",
    ["join 等待目标线程结束并回收资源。","不能 join 推不出泄漏，分离线程有自动回收机制。","pthread_self() 取得调用者的线程标识。","两种属性决定结束后的回收方式。"],
    "把“自动回收线程资源”和“清理线程申请的所有内存”分开。",[concurrent(39,"分离线程","看服务器工作线程如何分离自己。"),concurrent(41,"回收线程资源","比较 detach 与逐一 join。")]);

  homework(4,safety,"两线程已执行到进度图的 X 点。横轴为 T0，纵轴为 T1。要避开死锁并走到终点 Z，哪条路线可行？",
    ["X → A → E → D → Z","X → B → C → Z","X → B → C → A → E → D → Z","X → B → E → D → Z"],"B",
    "从 X 看下一次 P 由谁完成",
    "横向前进表示 T0 执行，纵向前进表示 T1 执行。禁止区内部对应两线程同时持有同一把锁。边界上的 P 可以还在等待。",
    "X 处 T0 已拿到 s₀，T1 尚未取得 s₁。先让 T0 沿底边经过 B 拿到 s₁，执行临界区并在 C 完成释放。T1 再向上走就能依次取得两把锁。若 T1 抢先取得 s₁，双方就会各等另一把锁。",
    ["X 到 A 要向左退。","T0 先通过，再轮到 T1。","C 到 A 要回退 T0 的进度。","B 到 E 要向左退，且不能穿过禁止区。"],
    "X 还可以向右走。对照演示中的红色死锁点，那里两次申请都已被挡住。",[sync(14,"进度图与轨迹","沿横、纵轴读取下一步。"),graph,order],{lockMap:true,lockDemo:"route"});

  homework(5,safety,"关于线程安全函数与可重入函数，按本课定义，正确的是（　）。",
    ["可重入函数一定不是线程安全函数。","线程安全函数一定不是可重入函数。","可重入函数一定是线程安全函数。","线程安全函数一定是可重入函数。"],"C",
    "可重入函数是线程安全函数的子集",
    "课件把各次调用只用彼此独立状态的可重入函数，放在线程安全函数集合内。",
    "只用独立局部量求和的函数可以同时满足两者。反过来，共享计数器用普通互斥锁保护，多个线程可以安全地依次更新。若持锁时被打断并再次进入同一函数，第二次调用却可能卡在同一把锁上。",
    ["包含关系排除了这种说法。","只用独立状态就可能同时满足两者。","从较小的集合推出较大的集合。","互斥锁保护共享状态就是反例。"],
    "记住箭头方向，可重入 ⇒ 线程安全。反向推理要找反例。",[reentrant,recap(60,"例 1 · 概念辨析","解释为什么仅靠加锁不能推出可重入。")]);

  homework(6,threads,"在支持线程的系统中，资源分配的基本单位和 CPU 调度的基本单位依次是（　）。",
    ["进程、线程","线程、进程","线程、线程","进程、进程"],"A",
    "先看资源归谁，再看谁被调度",
    "同一进程的多个线程共享地址空间和打开的文件。各线程有自己的执行位置、寄存器状态和栈。",
    "切换同一进程内的线程时，可以继续使用同一地址空间，但要切换到另一个执行流。教材模型把资源归属放在进程层，把 CPU 调度放在线程层。",
    ["进程持有资源，线程参与调度。","两个位置颠倒了。","线程有独立栈，仍与同伴共享进程资源。","一个进程中的多个线程可以分别被调度。"],
    "两问分别想“这一组文件描述符归谁”和“下一刻 CPU 运行谁”。",[concurrent(29,"多线程进程","分清进程共享部分与每个线程单独的上下文。"),concurrent(32,"单核与多核","看线程的调度。")]);

  homework(7,process,"下列代码是基于进程的并发 Echo 服务器。假设系统调用成功，关于描述符的说法错误的是（　）。",
    ["删除第 18 行会使父进程不断积累未关闭的连接描述符，造成资源泄漏。","每次 Accept 成功都返回一个新的已连接描述符，存入 connfd。","父进程也应在第 18 行前加上 Close(listenfd)，与子进程一样关闭两种描述符。","第 15、18 行都要关闭 connfd，因为父子进程各有一份引用。"],"C",
    "沿 fork 分支分别追踪两张描述符表",
    "listenfd 用来接新连接，connfd 只服务本次连接。fork 后父子进程各自持有两者的引用。",
    "子进程不用接待下一位客户，先关 listenfd，回显结束再关 connfd。父进程不用回显，关本次 connfd 后立即回到 Accept。若连 listenfd 也关了，下一轮就不能在它上面接客。",
    ["泄漏的是描述符引用，还可能推迟对端看到 EOF。","描述符数值可以复用，但每次成功接收对应一条新连接。","父进程下一轮仍需监听描述符。","各关自己的引用，没有重复关闭同一进程中的同一项。"],
    "看第 18 行之后循环回到哪一行。下一次 Accept 靠谁？",[concurrent(11,"并发 Echo 服务","沿父子分支标记 close。"),concurrent(15,"并发服务注意事项","看父进程及时关闭 connfd 的理由。")],
    {code:numbered(`int main(int argc, char **argv)
{
    int listenfd, connfd;
    socklen_t clientlen;
    struct sockaddr_storage clientaddr;

    Signal(SIGCHLD, sigchld_handler);
    listenfd = Open_listenfd(argv[1]);
    while (1) {
        clientlen = sizeof(struct sockaddr_storage);
        connfd = Accept(listenfd, (SA *)&clientaddr, &clientlen);
        if (Fork() == 0) {
            Close(listenfd);
            echo(connfd);
            Close(connfd);
            exit(0);
        }
        Close(connfd);
    }
}`)});

  homework(8,shared,"按课件的共享变量分析，在相关对象仍然有效时，只考虑图示代码中的访问路径。下列说法错误的是（　）。",
    ["第 17 行的 myid 实例没有被主线程访问。","第 6 行的 msgs 数组不能被对等线程访问。","第 17 行的 myid 位于各对等线程自己的栈上。","第 6 行的 msgs 数组位于主线程的栈上。"],"B",
    "变量放在哪里，和谁能访问它，分两步判断",
    "同一进程内各线程共享地址空间。自动局部变量通常在各自的栈上，其他线程拿到有效地址也可以访问。",
    "第 10 行把首元素地址赋给全局 ptr。第 21 行的 ptr[myid] 就是经由这个地址读取 msgs 的某个元素。myid 每次调用各有实例，代码没有把它的地址交给主线程。实际编程还要保证数组存活到读取结束，可在 main 中逐一 join。",
    ["本例没有向主线程传回 myid 的地址。","跟踪 ptr = msgs 即可找到访问路径。","两个线程分别调用 thread，各有一份 myid。","数组是 main 的自动局部对象，字符串字面量另存。"],
    "共享性不保证生命周期或同步正确。主线程退出后不能依赖它的栈，++cnt 也需要同步。",[sync(4,"共享变量示例","从 ptr 的赋值跟到 printf。"),share],
    {code:numbered(`char **ptr;
int main()
{
    long i;
    pthread_t tid;
    char *msgs[2] = {
        "Hello from foo",
        "Hello from bar"
    };
    ptr = msgs;
    for (i = 0; i < 2; i++)
        Pthread_create(&tid, NULL, thread, (void *)i);
    Pthread_exit(NULL);
}
void *thread(void *vargp)
{
    long myid = (long)vargp;
    static int cnt = 0;

    printf("[%ld]: %s (cnt=%d)\\n",
           myid, ptr[myid], ++cnt);
    return NULL;
}`)});

  homework(9,buffer,"生产者与消费者使用下列有界缓冲区，容量 n > 0。每个选项都从原代码出发，哪种改动不会引入死锁？",
    ["仅交换第 3、4 行。","交换第 3、4 行，同时交换第 12、13 行。","仅交换第 12、13 行。","仅交换第 6、7 行。"],"D",
    "等待资源时手里能不能拿着锁",
    "slots 记录可预订空位，items 记录可取产品，mutex 保护队列。先用 P 预订资源，再拿锁修改队列。阻塞时手里的锁不会自动归还。",
    "队满时，持锁等空位会挡住负责取走产品的消费者。队空时，持锁等产品会挡住生产者。第 6、7 行都是 V，数据已写好，先通知消费者最多让它暂时等锁，生产者仍能继续释放锁。",
    ["满队列时生产者可能持锁等 slots。","两边都先拿锁，空或满都能构造反例。","空队列时消费者可能持锁等 items。","两个 post 都不需要等待对方释放资源。"],
    "这道题用的是资源计数和一把锁。双锁题的“统一顺序”不能套成双方都先拿 mutex。",[sbuf,recap(61,"例 3 · 生产者","假设缓冲区已满，追踪两个线程。")],
    {code:numbered(`void sbuf_insert(sbuf_t *sp, int item)
{
    Sem_wait(&sp->slots);
    Sem_wait(&sp->mutex);
    sp->buf[(++sp->rear) % sp->n] = item;
    Sem_post(&sp->mutex);
    Sem_post(&sp->items);
}
int sbuf_remove(sbuf_t *sp)
{
    int item;
    Sem_wait(&sp->items);
    Sem_wait(&sp->mutex);
    item = sp->buf[(++sp->front) % sp->n];
    Sem_post(&sp->mutex);
    Sem_post(&sp->slots);
    return item;
}`)});

  homework(10,sem,"多个线程对同一信号量调用 sem_post 时不会丢失增量，普通共享变量的 cnt++ 却可能丢失更新。原因是（　）。",
    ["cnt 在线程间共享，信号量不共享。","sem_post 对信号量的增量操作具有原子性。","信号量变量会自动保护自己，任何修改都不会竞争。","因为信号量加一没有放在循环里，而 cnt++ 在循环里。"],"B",
    "一行代码可能包含多步操作",
    "按课件模型，cnt++ 分成读、加一、写回。sem_post 对同一信号量的更新具有原子语义。",
    "两个线程若先后都读到 0，再各写回 1，计数器只增加一次。对初值 0 的计数信号量连续成功 post 两次，期间没有 wait，最终为 2。原子性约束其他线程能观察到的效果，并不要求整段函数运行时关闭调度。",
    ["信号量本来就能在线程间共享。","增量操作对其他线程表现为不可分割。","保证来自规定的同步操作。","各做一次 cnt++ 也能出现覆盖。"],
    "别把原子操作理解为整个线程都不会被切换。",[pv,sync(11,"错误的交错顺序","找出两个线程都读到旧值的时刻。")]);
  const number = (label,n)=>({label,mode:"number",answers:[String(n)]});
  const explain = (label,answer)=>({label,mode:"self",answers:[answer]});
  function practice(id,example,group,prompt,code,fields,concept,basics,explanation,tip,focus,review,solutionCode,extra={}) {
    const page = example<3?60:61;
    t.questions.push({
      id:"conc-review-"+id,concReview:example,group,prompt,code,fields,concept,
      type:"long",classroom:true,codePractice:true,allowCorrection:true,explanation,tip,
      source:"《计算机系统基础2 期末总复习》第 "+page+" 页例 "+example+"，分问改编。",
      lesson:{concept,basics,review:[recap(page,"例 "+example+" · "+concept,focus),...review],solutionCode},...extra
    });
  }
  practice("01",1,threads,"主线程创建两个工作线程。两者各调用一次 worker，且同时停在注释处，k 的地址未传给其他线程。考虑主线程接下来的两种退出方式。",
    `void *worker(void *arg) {
    static int cnt = 0;
    int k = 0;
    /* 两个线程均在此处，尚未返回 */
    P(&mutex);
    ++cnt;
    V(&mutex);
    return NULL;
}`,
    [explain("① 主线程调用 exit(0) 或 pthread_exit(NULL)，分别会怎样？","exit(0) 结束整个进程，工作线程也终止。pthread_exit(NULL) 只结束主线程，另外两个线程可以继续执行。"),
     number("② 此刻静态局部变量 cnt 共有几个实例？",1),number("③ 两次调用的自动局部变量 k 共有几个实例？",2),
     explain("④ 谁共享哪一个变量？保护 cnt 的锁初值为 1，能否由此断言 worker 可重入？","两个线程引用同一个 cnt，k 各一份。互斥可以保护共享更新，不能推出可重入。持锁时重入可能在同一把锁上自阻塞。")],
    "线程退出、变量实例与可重入","先区分进程和线程，再区分名字的作用域与对象的存储期。static 只初始化一次，自动局部量在每次调用时各自建立。",
    "进程结束时其中的线程都不能再执行。主线程调用 pthread_exit 后，其他线程可独立完成工作，它并没有调用 join。两个 worker 对 cnt 的更新串行进行，但每次调用仍会碰到同一个共享对象和同一把锁。",
    "计数时不要把主线程算成第三次 worker 调用。","将三小问分别对应到退出范围、实例数和可重入性。",[share,reentrant]);
  practice("02",2,shared,"按课件的 L、U、S 模型，cnt 初值为 0。两个线程各执行一次 cnt++。补全一条丢失更新的轨迹，再写互斥修复。",
    `Lᵢ : rᵢ = cnt
Uᵢ : rᵢ = rᵢ + 1
Sᵢ : cnt = rᵢ
// r₁、r₂ 分别属于两个线程`,
    [explain("① 写出使最终 cnt = 1 的六步顺序，并说明进度图上经过了什么区域。","如 L1 → L2 → U1 → U2 → S1 → S2。两次读都在第一次写回前完成，轨迹穿过不安全区。其他满足条件的顺序也可以。"),
     number("② 为保证最终 cnt = 2，二元信号量 mutex 的初值应为多少？",1),
     explain("③ 写出初始化及每个线程的 P、V 代码，说明保护范围。","创建线程前统一 Sem_init(&mutex, 0, 1)。每个线程执行 P(&mutex); cnt++; V(&mutex);，保护从读取到写回的全过程。")],
    "临界区交错与互斥","只在 S 步骤修改共享的 cnt。U 操作改的是本线程寄存器，另一线程看不到它。",
    "两次 L 都取到 0，于是两个寄存器各算出 1。两次 S 都写入 1，第二次覆盖第一次。若从 L 前就拿锁，另一个线程最早只能在第一次写回后读取 1，第二次写回必为 2。此时禁止区覆盖了原来的不安全区。",
    "仅给写回加锁仍允许同时读到 0。题目按指令交错模型推演，实际 C 程序应避免未同步的数据竞争。","遮住答案，手写一条交错序列和一段修复代码。",
    [sync(15,"不安全区","找两个线程同时处在读写区间的状态。"),sync(23,"禁止区","看互斥锁如何排除不安全轨迹。")],
    `// 共享的 mutex，只在创建两个线程之前初始化一次
Sem_init(&mutex, 0, 1);

// 每个工作线程
P(&mutex);
cnt++;
V(&mutex);`);
  practice("03a",3,buffer,"缓冲区容量为 3，起初已满。消费者按 P(items)、P(mutex)、取出、V(mutex)、V(slots) 执行。生产者先运行以下代码，指出隐患并改正。",
    `Sem_wait(&sp->mutex);
Sem_wait(&sp->slots);
sp->buf[(++sp->rear) % sp->n] = item;
Sem_post(&sp->mutex);
Sem_post(&sp->items);`,
    [number("① 生产者拿锁后，尚未取走任何产品，slots 的值是多少？",0),
     explain("② 生产者和消费者分别会停在哪一步？为什么不能推进？","生产者持 mutex 等 slots。消费者能通过 P(items)，但卡在 P(mutex)，无法取走产品并 V(slots)，形成循环等待。"),
     explain("③ 只改前两行，写出正确的申请顺序。","先 Sem_wait(&sp->slots); 再 Sem_wait(&sp->mutex);。等待空位时不占用消费者需要的锁。")],
    "满队列上的死锁","slots 是空位，items 是已有产品，mutex 是唯一的队列钥匙。阻塞会让出 CPU，但不会自动归还已经取得的钥匙。",
    "初始三者分别为 0、3、1。错误代码先把 mutex 减为 0，再等待 slots。消费者即使预订了一件产品也进不去。先等空位后，生产者在第一步就停下，消费者仍可拿锁、取走产品并归还空位。",
    "也可以换成空队列检查消费者。要拿到产品许可，再进入临界区。","给出队满时的具体阻塞顺序。",[sbuf],
    `Sem_wait(&sp->slots);
Sem_wait(&sp->mutex);
sp->buf[(++sp->rear) % sp->n] = item;
Sem_post(&sp->mutex);
Sem_post(&sp->items);`);
  practice("03b",3,safety,"s₀、s₁ 初值均为 1，cnt 初值为 0。两个线程各执行一轮。判断以下代码的隐患，再用统一的加锁顺序修复。",
    `T0: P(s0); P(s1); cnt++; V(s0); V(s1);
T1: P(s1); P(s0); cnt++; V(s1); V(s0);`,
    [explain("① 写出一条导致死锁的执行顺序。是否每次都会死锁？","T0 拿 s0，T1 拿 s1，T0 等 s1，T1 等 s0。双方都走不到 V。若一个线程先拿齐两锁并完成，则不会死锁。"),
     explain("② 保持 T0 不变，写出修正后的 T1。两个 V 的顺序也必须和 T0 相同吗？","T1 改为 P(s0); P(s1); cnt++; V(s1); V(s0);。本例的 V 不需要等另一把锁，释放顺序可以不同。"),
     number("③ 修复后两线程均完成一轮，cnt 为多少？",2)],
    "双锁顺序与进度图","若双方各拿一件餐具，还要拿到另一件才能吃饭，谁也不能先归还。统一先拿碗之后，没拿到碗的线程无法抢先拿勺。",
    "反序时，T0 和 T1 可能各自持有第一把锁并等对方释放第二把。改成同序后，即使 T0 先放碗、T1 马上取碗，T0 接下来只需放勺，仍能前进。两个线程各加一次，所以结果为 2。",
    "两个线程各持一把锁时，先看它们下一步是 P 还是 V。只有互相等待才会卡死。","比较两个 P 的顺序与两个 V 的顺序。",[graph,order],
    `T0: P(s0); P(s1); cnt++; V(s0); V(s1);
T1: P(s0); P(s1); cnt++; V(s1); V(s0);`,{lockDemo:"opposite"});
  practice("04",4,shared,"race.c 希望每个线程各打印一个不同编号。假设创建成功，主线程最后逐一 join。解释问题，并按课件的堆分配方法修复。",
    `for (i = 0; i < N; ++i)
    Pthread_create(&tid[i], NULL, thread, &i);

void *thread(void *vargp) {
    int id = *(int *)vargp;
    printf("%d\\n", id);
    return NULL;
}`,
    [explain("① 传入 &i 为什么会发生竞争？循环后再 join 能解决吗？","各线程得到同一个 i 的地址。主线程写 i 与工作线程读 i 之间缺少同步。循环后再 join 不能保证读取发生在下一次递增之前。"),
     explain("② 补写循环体，确保每个线程有独立编号。","循环内 int *p = Malloc(sizeof *p); *p = i; Pthread_create(&tid[i], NULL, thread, p);。每轮分配独立对象并先写值。"),
     explain("③ 在线程函数里谁负责释放参数，何时释放？修复后一定按编号顺序打印吗？","工作线程先执行 int id = *(int *)vargp; 再 Free(vargp);，此后使用 id。线程调度顺序仍不确定。")],
    "给每个新线程独立的参数","创建时复制的是指针值。若每轮都传 &i，复制很多次仍指向同一对象。",
    "主线程可能先进入下一轮，工作线程才开始读。把编号在创建前写入独立堆对象，交给对应工作线程。线程复制到局部变量后释放该对象。这样编号不会相互覆盖，输出先后仍由调度决定。",
    "创建者传 p，不能传 &p。也别在创建返回后立即释放，工作线程可能还没读。","核对分配、写值、传指针、读取、释放的先后次序。",[advanced(29,"race.c","跟踪多个线程收到的地址。"),advanced(32,"消除竞争","查看线程函数中释放参数的位置。")],
    `for (i = 0; i < N; ++i) {
    int *p = Malloc(sizeof *p);
    *p = i;
    Pthread_create(&tid[i], NULL, thread, p);
}
// 主线程继续执行原有的 join 循环

void *thread(void *vargp) {
    int id = *(int *)vargp;
    Free(vargp);
    printf("%d\\n", id);
    return NULL;
}`);
})();
