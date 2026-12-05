// 2026-12-05 网络专题逐题改版。仅替换 net 的当前题目；旧题保留供历史自测读取。
(() => {
  const N="课件PPT/10. 网络.pdf", S="课件PPT/11. 套接字.pdf";
  const groups=["网络与客户端服务器","地址、字节序与域名","连接与套接字流程","地址转换与辅助函数","Echo 客户端与服务器","HTTP 与 Tiny 静态服务"];
  const f=(label,answer,mode="text",extra=[])=>({label,mode,answers:[String(answer),...extra]});
  const num=(label,answer)=>f(label,answer,"number");
  const self=(label,answer)=>f(label,answer,"self");
  const ref=(file,number,title,focus)=>({file,number,title,focus});
  const n=(number,title,focus)=>ref(N,number,title,focus);
  const s=(number,title,focus)=>ref(S,number,title,focus);
  const questions=[];
  function add(i,group,type,prompt,body,concept,basics,explanation,tip,review,extra={}) {
    questions.push({id:"net-v2-"+String(i).padStart(2,"0"),previousId:"net-"+String(i).padStart(2,"0"),group:groups[group],type,prompt,...body,
      classroom:true,...(type==="long"?{codePractice:true}:{}),explanation,tip,
      source:review.map(r=>r.file+"，PDF 第 "+r.number+" 页").join("；")+"。依据课件精简、变式或设置错误，不是往年原题。",
      lesson:{concept,basics,review,...extra}});
  }
  function choice(i,g,prompt,choices,correct,concept,basics,explanation,tip,review,options){add(i,g,"choice",prompt,{choices,correct},concept,basics,explanation,tip,review,{options});}
  function fill(i,g,prompt,fields,concept,basics,explanation,tip,review,code){add(i,g,"fill",prompt,{fields,...(code?{code}:{})},concept,basics,explanation,tip,review);}
  function code(i,g,prompt,code,fields,concept,basics,explanation,tip,review,extra){add(i,g,"long",prompt,{code,fields},concept,basics,explanation,tip,review,extra);}

  choice(1,0,"关于客户端—服务器模型，下列说法正确的是（　）。",
    ["客户端和服务器必须位于两台不同计算机上。","客户端和服务器是进程承担的角色，可以运行在同一台主机上。","客户端只能接收数据，不能发送请求。","服务器每次都必须主动向客户端发起请求。"],1,
    "先分清进程角色，再看主机位置","客户端发起请求，服务器处理请求并返回响应。客户端与服务器描述进程的作用，并非固定指某种机器。",
    "答案：B。\n① 课件的交互顺序是客户端发请求、服务器处理、服务器发响应、客户端处理响应。\n② 两个进程可以在不同主机，也可以在同一台主机。角色由谁请求、谁服务来区分。\n③ 后面学套接字时，正是这些进程通过读写描述符交换数据。",
    "不要把“客户端/服务器”直接等同于“笔记本/机房机器”；先问程序在做什么。",
    [n(2,"客户端服务器模型","按四个箭头复述一次请求—响应过程。")],
    ["A：主机不必不同，同机进程也可通信。","B：这是课件对角色的定义。","C：客户端首先要发送请求。","D：此模型由客户端请求激活服务。"]);
  choice(2,0,"按照课件的设备分工，连接不同局域网并转发 IP 数据报的设备是（　）。",
    ["集线器", "路由器", "文件描述符", "DNS 数据库"],1,
    "跨网络转发与应用接口分开理解","互联网由多个互联的网络组成。路由器连接这些网络，并把数据报向目的地转发。",
    "答案：B。\n① 题目强调不同局域网之间的传输，对应课件的互联网与路由器。\n② 集线器在以太网段内复制信号；文件描述符是程序访问 I/O 的编号；DNS 负责名称与地址的映射。\n③ 这道题只检查基本职责，不需要额外推导逐跳 MAC、NAT 或路由算法。",
    "看到“跨网络转发”想到路由器；看到“名字查地址”想到 DNS。",
    [n(8,"下一级别：互联网","看两个 LAN 之间的 router。")],
    ["A：集线器不是这里的跨网转发设备。","B：路由器连接不同网络。","C：描述符是应用接口中的编号，不是转发设备。","D：DNS 不是数据报转发设备。"]);
  fill(3,0,"填写常见地址的长度：IPv4 地址____位，IPv6 地址____位，以太网 MAC 地址____位。",
    [num("IPv4 地址位数",32),num("IPv6 地址位数",128),num("MAC 地址位数",48)],
    "区分地址种类与位数","IP 地址用于互联网络中的寻址；以太网 MAC 地址用于相应链路中的帧传输。它们不属于同一种地址。",
    "答案：32、128、48。\n① IPv4 为 4 B，即 4×8=32 位。IPv6 为 16 B，即 128 位。\n② 课件以太网适配器地址为 6 B，即 48 位。\n③ 先确认问的是哪类地址，再区分字节 B 与位 bit；不要把端口号的 16 位混入地址长度。",
    "4、16、6 是字节数，32、128、48 才是本题要求的位数。",
    [n(19,"IPv4 和 IPv6","只记地址宽度，不照搬课件中的历史流量比例。"),n(5,"最低级别：以太网段","找到适配器的 48 位地址。")]);
  choice(4,0,"关于 IP 与 TCP 的基本职责，下列说法正确的是（　）。",
    ["IP 本身保证所有数据可靠、有序地到达。","TCP 把域名直接翻译为 IP 地址。","TCP 在 IP 的基础上提供进程间可靠、有序的字节流传输。","IP 地址与 TCP 端口号是同一个量。"],2,
    "IP 负责基本数据报传输，TCP 提供字节流服务","课件把 IP 描述为基本的主机间数据报传输机制；TCP 在其基础上向应用提供连接与可靠字节流。",
    "答案：C。\n① IP 传输的单位是数据报，本身不提供应用所需的可靠、有序字节流保证。\n② TCP 在此基础上向进程提供字节流服务。域名解析属于 DNS 等名称服务，端口用于区分传输端点。\n③ “可靠”也不等于连接永远不会失败，程序仍需处理 I/O 错误。",
    "不要把 DNS、IP、TCP 分别解决的“找名字、传数据报、提供字节流”混在一起。",
    [n(14,"全球 IP 因特网","对照 IP、UDP、TCP 的三条职责说明。")],
    ["A：把 TCP 提供的可靠传输特征误加给了 IP。","B：TCP 不是域名查询服务。","C：对应课件的协议分工。","D：地址与端口共同标识端点，但不是同一个字段。"]);

  choice(5,1,"关于域名和 IP 地址的对应关系，下列说法正确的是（　）。",
    ["一个域名永远只能对应一个 IP 地址。","不同域名绝不能对应同一个 IP 地址。","DNS 的作用是建立 TCP 连接。","一个域名可以对应多个 IP 地址，不同域名也可以对应同一个 IP 地址。"],3,
    "DNS 映射不一定一一对应","DNS 维护域名与地址等信息的映射。得到地址后，客户端还要通过套接字接口尝试建立连接。",
    "答案：D。\n① 课件列出了一个域名对应多个地址、多个域名对应同一地址等情况。\n② 因而 getaddrinfo 可能返回候选地址链表，客户端常需要逐个尝试。\n③ 名称解析成功只解决“有哪些地址可试”，不意味着连接已经建立。后续仍需要 socket 和 connect。",
    "解析出 IP 与成功连接是两步；名字也不是地址的唯一别名。",
    [n(24,"DNS","先看名称映射的作用。"),n(26,"DNS 映射（2）","观察多个域名指向同一地址。"),n(27,"DNS 映射（3）","观察一个服务可能对应多个地址。")],
    ["A：可能有多个候选地址。","B：不同名字可以指向同一地址。","C：建立连接是 connect 的工作。","D：涵盖了课件展示的映射形式。"]);
  fill(6,1,"某 IPv4 地址的四个字节按网络顺序依次为 C0、00、02、21（十六进制）。写出点分十进制地址。",
    [f("点分十进制地址","192.0.2.33")],
    "按字节转换点分十进制","IPv4 点分十进制表示把四个地址字节分别写成十进制，再用点分隔。",
    "答案：192.0.2.33。\n① C0=12×16=192；00=0；02=2；21=2×16+1=33。\n② 题目已给出网络顺序，直接保持四个字节的先后次序。\n③ 这不是把整个 32 位数先转成一个十进制整数，也不需要因为本机是小端就把题目字节倒过来。",
    "以两个十六进制数位为一组，每组独立转成 0～255 的十进制数。",
    [n(21,"点分十进制表示法","对照四个字节分别转换的示例。")]);
  choice(7,1,"把主机字节序的 16 位端口号 port 写入 sockaddr_in.sin_port，正确的表达式是（　）。",
    ["addr.sin_port = htons(port);","addr.sin_port = ntohs(port);","addr.sin_port = htonl(port);","addr.sin_port = strlen(port);"],0,
    "转换方向与字段宽度都要匹配","h 表示 host，n 表示 network，s 对应 16 位量，l 对应 32 位量。sin_port 要求网络字节序。",
    "答案：A。\n① 输入是主机序，目标是网络序，所以方向是 h to n。\n② 端口字段为 16 位，选择 s，因此使用 htons。网络字节序为大端。\n③ ntohs 是相反方向；htonl 对应 32 位量。即使某台主机本来是大端，也应保留正确的转换调用以便移植。",
    "先选 hton/ntoh 的方向，再选 s/l 的宽度，别只凭函数名熟悉程度作答。",
    [n(20,"IP 地址与网络字节序","核对主机序到网络序的转换。"),s(5,"套接字地址结构体","找 sin_port 的 network byte order 注释。")],
    ["A：方向和宽度都正确。","B：这是网络序转主机序。","C：这是 32 位转换，不能替代端口的 16 位转换。","D：strlen 用于字符串长度，不进行字节序转换。"]);
  code(8,1,"端口号 4660=0x1234。补全 IPv4 地址结构中的两个空，再写出 sin_port 在内存中按地址递增排列的两个字节。其他字段已正确设置。",
    'struct sockaddr_in addr = {0};\naddr.sin_family = ____①____;\naddr.sin_port = ____②____(4660);',
    [f("① 地址族常量","AF_INET"),f("② 转换函数名","htons"),f("③ 较低地址处的字节（十六进制）","12","hex"),f("③ 较高地址处的字节（十六进制）","34","hex")],
    "把结构体字段与实际字节连接起来","sockaddr_in 是 IPv4 套接字地址结构。sin_family 标识地址族，sin_port 用网络序保存端口。",
    "① AF_INET，对应 IPv4。不要把 AF_INET6 填进 IPv4 的 sockaddr_in。\n② htons，将 16 位主机序端口转换为网络序。\n③ 两字节依次是 0x12、0x34。网络序是大端，高有效字节放在较低地址处。\n题目问的是内存中的字节，不是转换结果在小端 CPU 上被当成普通整数打印时的数值。写代码时用转换函数，不手工猜测应该交换几次。",
    "把“这个值是多少”和“它的字节怎样排列”分开。",
    [s(5,"套接字地址结构体","对应 sin_family、sin_port 两个字段。"),n(20,"IP 地址与网络字节序","检查大端表示与转换函数。")],
    {solutionCode:'addr.sin_family = AF_INET;\naddr.sin_port = htons(4660); /* 字节依次为 0x12、0x34 */'});

  choice(9,2,"TCP 客户端先写入 2 字节，再写入 3 字节。服务器对读取方式的理解，正确的是（　）。",
    ["一次 read 一定只返回第一次写入的 2 字节。","两次 write 必须对应服务器恰好两次 read。","TCP 是字节流，应用需按自己的规则判断一条消息何时完整。","TCP 会自动在两次写入之间添加换行符。"],2,
    "有序字节流不保留应用的写调用边界","TCP 保证字节顺序，但应用不能把发送方一次 write 当成接收方一次 read 的边界。常见消息规则有固定长度或行结束符。",
    "答案：C。\n① 接收方可能一次收到多个写调用的数据，也可能分多次读到一次写出的数据；程序应以每次读取的返回值为准。\n② 如果协议约定一行是一条消息，就应累计到换行符；如果约定固定长度，就应累计到所需长度。\n③ 课件 Echo 采用按行读取的 RIO 接口。行边界来自应用约定，不是 TCP 自动插入的。",
    "TCP 保留的是字节顺序，不是函数调用次数。",
    [n(28,"因特网连接","看“字节流、全双工、可靠”三个特点。"),s(36,"Echo 服务器：echo 函数","看它如何按行读取并按 n 回送。")],
    ["A：read 没有这种与 write 一一对应的保证。","B：读取次数不必等于写入次数。","C：消息边界由应用协议决定。","D：换行符由应用写入，TCP 不添加。"]);
  fill(10,2,"某 TCP 连接的客户端端点为 192.0.2.10:51000，服务器端点为 192.0.2.20:8000。填写本连接的四个标识字段。",
    [f("客户端 IP","192.0.2.10"),num("客户端端口",51000),f("服务器 IP","192.0.2.20"),num("服务器端口",8000)],
    "连接由两个端点共同标识","每个套接字地址包含 IP 地址和端口。固定 TCP 协议后，客户端与服务器两个地址组成标识连接的四元组。",
    "答案依次为 192.0.2.10、51000、192.0.2.20、8000。\n① 先按冒号拆出每个端点的 IP 与端口。\n② 不能只用服务器端口 8000 区分连接，多个客户端可以连接同一服务端口。\n③ 文件描述符是进程内的编号，例如 3 或 7；它不是这里的端口号，也不属于网络上的四元组。",
    "端口号用于标识端点，描述符用于本进程访问 socket；两种整数不要混用。",
    [n(30,"连接的结构","按 (cliaddr:cliport, servaddr:servport) 拆四项。")]);
  choice(11,2,"TCP 服务器已成功调用 socket，随后绑定地址、进入监听并取出一个连接的顺序是（　）。",
    ["connect → listen → bind","accept → bind → listen","listen → connect → accept","bind → listen → accept"],3,
    "三个调用分别完成三个阶段","bind 关联本地地址，listen 把 socket 置为监听状态，accept 从监听 socket 接受连接并返回新的已连接描述符。",
    "答案：D。\n① 服务器先确定在哪个本地地址和端口提供服务，调用 bind。\n② listen 让这个 socket 等待连接请求。\n③ accept 返回用于本次客户通信的 connfd；原来的 listenfd 继续用于接受后续连接。客户端通常使用 connect 主动建立连接。",
    "绑定地址、准备监听、接受连接，按这三个动作记顺序。",
    [s(6,"套接字接口流程图","分别沿客户端列和服务器列读图，不要把两边调用混成一列。")],
    ["A：connect 属于这里的客户端连接路径，且绑定顺序不对。","B：还未绑定、监听就不能按该流程 accept。","C：混合了客户端与服务器的职责。","D：符合课堂服务器流程。"]);
  code(12,2,"下面迭代式服务器已经成功监听。假定 accept 成功，echo(fd) 会读写 fd 并在客户结束时返回。代码误用了两个描述符，指出并改正。",
    'int listenfd = open_listenfd(port);\nwhile (1) {\n    int connfd = accept(listenfd, NULL, NULL);\n    echo(listenfd);\n    close(listenfd);\n}',
    [self("（1）echo 应使用哪个描述符？为什么？","应为 connfd。它代表与当前客户的已建立连接；listenfd 用于接受连接，不用于读写本次客户的应用数据。"),self("（2）本轮服务结束应关闭哪个描述符？为什么保留另一个？","关闭 connfd，释放本次连接；保留 listenfd，以便下一轮继续 accept。")],
    "监听入口与本次数据通道各有职责","accept 成功后，原监听描述符继续接受连接，新连接描述符负责与这个客户读写数据。",
    "（1）改为 echo(connfd)。accept 产生一个新的已连接 socket，不会把 listenfd 变成当前客户的数据通道。\n（2）改为 close(connfd)。本次客户结束只结束这条连接；如果关闭 listenfd，下一轮就无法继续在它上面接受新连接，而且本轮 connfd 还没有被正确关闭。\n把 listenfd 理解为一直保留的接待入口，connfd 是每次 accept 建立的会话入口。这个类比对应两种不同 socket 的职责，不是同一个 socket 的两个名字。",
    "检查循环里谁创建、谁使用、谁关闭：connfd 每轮产生并关闭，listenfd 在循环外创建。",
    [s(25,"监听描述符和已连接描述符","对比两个描述符各自的生存期。"),s(35,"Echo 服务器 main 函数","对应 Accept、echo(connfd)、Close(connfd) 三行。")],
    {solutionCode:'int listenfd = open_listenfd(port); /* 已确认成功 */\nwhile (1) {\n    int connfd = accept(listenfd, NULL, NULL);\n    if (connfd < 0) continue; /* 教学示例；完整程序区分错误 */\n    echo(connfd);\n    close(connfd);\n}',trace:{title:"一轮服务中两个描述符的状态",columns:["对象","状态"],frames:[
      {label:"open_listenfd 后",note:"服务器已准备接受连接。",rows:[["listenfd","监听，等待 accept"],["connfd","尚未产生"]]},
      {label:"accept 成功后",note:"两个 socket 同时存在，各司其职。",rows:[["listenfd","仍然监听"],["connfd","本次客户的双向数据通道"]]},
      {label:"echo 返回并 close(connfd)",note:"下一轮继续使用原 listenfd 接受新连接。",rows:[["listenfd","保留，可再次 accept"],["connfd","本次连接已关闭"]]}
    ]}});

  choice(13,3,"主机名与服务名转换为候选套接字地址，以及套接字地址转换为可打印的主机/服务字符串，分别使用（　）。",
    ["getaddrinfo；getnameinfo","getnameinfo；getaddrinfo","socket；close","listen；accept"],0,
    "先辨认转换方向","getaddrinfo 从主机和服务的表示得到地址结构；getnameinfo 从地址结构得到名称或数值字符串，具体形式受参数标志影响。",
    "答案：A。\n① 主动连接前，已知主机名与端口字符串，需要得到可传给 socket/connect 的参数，使用 getaddrinfo。\n② accept 后已有对端地址结构，若想打印对端信息，可用 getnameinfo。\n③ 两者都不代替 connect 或 accept。转换结果是否使用名称或数值形式，还取决于对应标志。",
    "把输入、输出各写在箭头两端，方向就不会记反。",
    [s(9,"主机和服务转换：getaddrinfo（2）","看 host/service 输入与 result 链表输出。"),s(12,"主机和服务转换：getnameinfo","看地址输入与 host/serv 输出缓冲区。")],
    ["A：两个方向都正确。","B：把方向颠倒了。","C：这组函数创建/关闭描述符。","D：这组函数处理监听与接受连接。"]);
  fill(14,3,"按教材辅助函数接口补全下面两行，填写函数名（可使用课件的大写首字母包装版本）。",
    [f("① 返回已连接客户端描述符的函数","open_clientfd","text",["Open_clientfd"]),f("② 返回监听描述符的函数","open_listenfd","text",["Open_listenfd"])],
    "辅助函数把连接前的多步操作封装起来","open_clientfd 尝试连接远端服务；open_listenfd 建立本地监听 socket。后者返回时还没有取得某个客户的 connfd，仍需 accept。",
    "① open_clientfd(host,port)。内部通过 getaddrinfo 得到候选地址，再尝试 socket 和 connect。\n② open_listenfd(port)。内部尝试 socket、bind，随后 listen；返回监听描述符。\n课件以首字母大写的包装函数统一处理错误，接口职责仍对应小写辅助函数。",
    "open_listenfd 不是 accept；创建监听入口与取得本次客户连接是两步。",
    [s(28,"open_clientfd","看 hostname、port 两个参数。"),s(31,"open_listenfd","看它创建监听描述符的目标。"),s(33,"open_listenfd（3）","看返回前必须执行 listen。")],
    'int clientfd = ____①____(host, port);\nint listenfd = ____②____(port);');
  code(15,3,"getaddrinfo 已成功返回候选地址链表 listp。下列客户端连接尝试漏了一步。假定某次 socket 成功、connect 失败，需要继续尝试下一个地址，补全空白并解释资源管理。",
    'int clientfd = -1;\nfor (p = listp; p; p = p->ai_next) {\n    clientfd = socket(p->ai_family, p->ai_socktype, p->ai_protocol);\n    if (clientfd < 0) continue;\n    if (connect(clientfd, p->ai_addr, p->ai_addrlen) == 0)\n        break;\n    ____①____(clientfd);\n}\n____②____(listp);',
    [f("① 函数名","close","text",["Close"]),f("② 释放候选链表的函数名","freeaddrinfo","text",["Freeaddrinfo"]),self("（3）为什么两处释放都需要？成功连接的描述符是否也应在这里关闭？","close 释放本次失败尝试创建的 socket 描述符，freeaddrinfo 释放地址链表内存，是两类不同资源。成功 connect 后 break 跳过 close，连接描述符应返回给调用者继续读写。")],
    "失败尝试要关闭描述符，地址链表要单独释放","socket 创建内核通信资源，getaddrinfo 分配地址信息。成功和失败路径分别决定哪些资源还需要保留。",
    "① close。即使 connect 失败，之前成功的 socket 调用仍产生了描述符；继续尝试前应把它关闭，避免泄漏。\n② freeaddrinfo。它释放 getaddrinfo 创建的整条候选链表，不会替你关闭那些 socket。\n③ 成功时执行 break，故不会进入本轮失败清理。最终需区分“找到连接”和“全部失败”，再决定返回 clientfd 还是 −1。参考代码在释放链表前保存成功状态，之后不再使用链表中的指针。",
    "地址链表内存和内核 socket 描述符是两类资源，一次 freeaddrinfo 不能包办两者。",
    [s(29,"open_clientfd（2）","找到 connect 失败后的 Close，以及循环后的 Freeaddrinfo。")],
    {solutionCode:'int connected = 0;\nfor (p = listp; p; p = p->ai_next) {\n    clientfd = socket(p->ai_family, p->ai_socktype, p->ai_protocol);\n    if (clientfd < 0) continue;\n    if (connect(clientfd, p->ai_addr, p->ai_addrlen) == 0) {\n        connected = 1;\n        break;\n    }\n    close(clientfd);\n}\nfreeaddrinfo(listp);\nreturn connected ? clientfd : -1;'});
  code(16,3,"服务器已经成功执行 socket 和 bind。下面辅助函数想返回可用于 accept 的监听描述符，但漏掉一步。补全并分析失败路径。",
    '/* listenfd 已成功绑定本地地址 */\nif (____①____(listenfd, LISTENQ) < 0) {\n    close(listenfd);\n    return -1;\n}\nreturn listenfd;',
    [f("① 函数名","listen"),self("（2）bind 已成功，为什么仍然需要这一步？","bind 只关联本地地址；listen 将 socket 设置为监听状态，为接受客户端连接作准备。绑定成功不等于已经处于监听状态。"),self("（3）调用失败后为什么先 close 再返回 −1？","当前 socket 已经创建，失败后不再用于服务，应关闭避免泄漏。返回 −1 告诉调用者没有可用的监听描述符。")],
    "bind 不等于 listen，失败结果不能当成功返回","服务器先绑定本地地址，再设置监听状态；建立监听失败时，关闭已创建的 socket 并向调用者报告失败。",
    "① listen。LISTENQ 是传给 listen 的 backlog 参数，不是要接收的应用字节数。\n② bind 解决“绑定哪个本地端点”，listen 解决“准备接收连接请求”，accept 才取出一条连接并给出 connfd。\n③ 失败时不能把仍未成功监听的描述符当作正常结果交给主循环；应关闭它并报告失败。\n这一题只检查服务器建立监听的最后一步，不要求背整段地址候选遍历。",
    "三个阶段要分开：绑定、监听、接受。返回了一个整数并不意味着它已经能 accept。",
    [s(19,"listen","看主动 socket 转为监听 socket 的作用。"),s(33,"open_listenfd（3）","对照监听失败的 Close 和 return −1。")],
    {solutionCode:'if (listen(listenfd, LISTENQ) < 0) {\n    close(listenfd);\n    return -1;\n}\nreturn listenfd;'});

  choice(17,4,"课件的迭代式 Echo 服务器正在 echo(connfd) 中等待客户 A 的下一行。客户 B 此时请求连接，下列说法正确的是（　）。",
    ["主循环会自动产生线程立即处理 B 的数据。","accept 必须把 A 的描述符改成 B 的描述符。","A 不发送数据，服务器就必然把监听 socket 关闭。","即使 B 的连接请求已进入内核队列，主循环也要等 echo 返回后才继续 accept 并处理 B。"],3,
    "内核接收连接请求与应用处理请求不是同一时刻","迭代服务器在一个循环中先 accept，再完整服务当前客户，随后关闭当前连接并回到下一轮。它没有自动创建并发执行流。",
    "答案：D。\n① 主流程执行 echo(A) 时尚未返回下一次 accept，因此不能同时在同一控制流中处理 B 的应用数据。\n② B 的 TCP 连接是否已在内核层建立或排队，与服务器应用是否已经开始为 B 读写是不同问题；不能简单说“B 的 connect 必定失败”。\n③ 本题只读懂课件的顺序执行结构，不要求使用线程、fork 或事件驱动改造它。",
    "分清连接在内核中排队，与服务器代码已经走进本次客户的 echo。",
    [s(35,"Echo 服务器 main 函数","按 Accept→echo→Close→下一轮追踪唯一主流程。"),s(36,"echo 函数","注意它会持续读当前客户，直到结束条件。")],
    ["A：这份迭代代码没有创建线程。","B：每次 accept 返回新连接描述符，不替换旧连接。","C：等待当前客户不会自动关闭监听 socket。","D：描述了应用主循环的实际先后顺序。"]);
  fill(18,4,"按课件的 RIO 行回显结构补全函数名。connfd 已连接，buf 容量为 MAXLINE；本题只讨论正常读写及 EOF，不发生 I/O 错误。",
    [f("① 初始化缓冲读状态","rio_readinitb","text",["Rio_readinitb"]),f("② 读取一行","rio_readlineb","text",["Rio_readlineb"]),f("③ 可靠地回送 n 字节","rio_writen","text",["Rio_writen"])],
    "初始化一次，循环按行读，再按实际长度写","rio_t 保存当前连接的缓冲读取状态。初始化把它关联到 connfd；readlineb 读取一行，writen 按实际读取量回送。",
    "① rio_readinitb(&rio,connfd)，在进入本连接的读取循环前初始化一次。\n② rio_readlineb(&rio,buf,MAXLINE)，正常 EOF 返回 0，循环结束。\n③ rio_writen(connfd,buf,n)，回送本次实际读取的 n 字节；不是把整个 MAXLINE 大小的缓冲区都发送。\n注意第一次读使用 rio 对象，写函数使用连接描述符 connfd，参数对象不同。",
    "先看函数的第一个参数：&rio 是缓冲状态，connfd 是实际连接。",
    [s(36,"Echo 服务器：echo 函数","按初始化、循环读、按 n 回送三步对照。")],
    'rio_t rio;\nssize_t n;\n____①____(&rio, connfd);\nwhile ((n = ____②____(&rio, buf, MAXLINE)) > 0)\n    ____③____(connfd, buf, n);');
  code(19,4,"下面回显循环把客户发来的完整文本行 Hi\\n 读入 buf，本次 n=3，buf 容量为 128 B，rio 已正确初始化。找出回送长度的错误并改正。所有读写成功。",
    'char buf[128];\nssize_t n;\nwhile ((n = rio_readlineb(&rio, buf, sizeof(buf))) > 0) {\n    rio_writen(connfd, buf, sizeof(buf));\n}',
    [num("（1）错误代码本轮要求回送几字节？",128),num("（2）正确应回送几字节？",3),self("（3）写出修正的回送语句，并解释为什么不额外发送字符串结尾的 NUL。","改为 rio_writen(connfd,buf,n)。n 是实际收到的行数据长度，含该行的换行但不含库附加的 NUL；回显的是客户发送的数据，不是 C 字符串存储所需的终止符。")],
    "按实际读取长度回送，不按缓冲区容量回送","RIO 的返回值表示本次读到的有效数据字节数。缓冲区可能更大，字符串处理还可能附加 NUL，但这些都不改变实际数据长度。",
    "（1）128。sizeof(buf) 只是分配的空间大小。\n（2）3。H、i、换行各占 1 B，所以本次有效行数据为 3 B。\n（3）按 n 回送。rio_readlineb 为方便 C 字符串处理附加 NUL，但这个附加字节不属于读到的行数据，不应回传。按 128 发送会连同无关或旧缓冲内容一起发送。\n这与系统级 I/O 中“使用实际返回长度”的原则完全相同，只是这里的描述符连接到网络。",
    "把“缓冲区容量、收到的字节数、字符串结束符”分成三个量。",
    [s(36,"Echo 服务器：echo 函数","看 Rio_writen 的第三个参数为什么是 n。")],
    {solutionCode:'while ((n = rio_readlineb(&rio, buf, sizeof(buf))) > 0) {\n    if (rio_writen(connfd, buf, (size_t)n) < 0) break;\n}\n/* 完整程序还应处理读错误；此题只分析正常回显长度。 */'});
  code(20,4,"客户与服务器使用课件的“按行回显”协议，RIO 状态均已正确初始化，缓冲区足够大。客户只发送 hi（没有换行）后就等待一行响应；双方均未关闭连接，也没有后续发送。为什么可能一直等？怎样修正客户代码？",
    'rio_writen(clientfd, "hi", 2);\nrio_readlineb(&rio, buf, MAXLINE);',
    [self("（1）服务器和客户端分别在等什么？","服务器的行读取已经取得 hi，但还在等换行、EOF 或其他完成条件；客户端在等服务器回送一行。题设没有后续数据或关闭，因此双方都可能保持等待。"),self("（2）按既定行协议给出修改，并解释为什么单纯增大缓冲区无效。","发送 hi 加换行，共 3 字节，再读响应。缺少的是协议约定的行结束符，不是缓冲空间，所以增大缓冲区无效。")],
    "消息结束标志决定读取何时完成","按行协议用换行标记一条消息的结束。TCP 交付若干字节，并不保证接收方的行读取已经完成。",
    "（1）TCP 可以已经把 h、i 交付给服务器，问题仍会发生：rio_readlineb 要凑齐一行，不能凭“暂时没有新字节”认定行结束。服务器尚未回送，客户端又在等响应。\n（2）发送 hi\\n 共 3 字节，使服务器读取一行后能够回送。本题的修正依据是双方约定的行协议。\n并非所有网络消息都必须带换行；固定长度或显式长度协议可以采用不同边界。这里不需要通过新建线程或盲目重试来解决。",
    "一次 write 完成不代表一条应用消息已经完整；先检查协议的结束标志。",
    [s(34,"Echo 客户端","Fgets 读取的正常完整行会保留换行，随后发送该行。"),s(36,"Echo 服务器：echo 函数","它等待的是 readlineb 的完成条件。")],
    {solutionCode:'rio_writen(clientfd, "hi\\n", 3);\nrio_readlineb(&rio, buf, MAXLINE);',trace:{title:"缺少换行时，数据到达仍可能等待",columns:["参与者","当前动作"],frames:[
      {label:"客户发送 hi",note:"两字节可以正常通过 TCP 到达，不是地址或端口出错。",rows:[["客户端","write 已完成，准备读响应"],["服务器","行缓冲已有 hi"]]},
      {label:"双方进入读取",note:"本题缓冲区未满、没有换行和 EOF。",rows:[["客户端","等待响应行"],["服务器","等待请求行的结束"]]},
      {label:"改为发送 hi\\n",note:"请求行完整后，服务器可回显；客户端随后取得响应行。",rows:[["客户端","发送 3 字节，再读取"],["服务器","行读取返回 n=3，回送这 3 字节"]]}
    ]}});

  choice(21,5,"按照课件对 Web 内容的分类，下列属于提供静态内容的是（　）。",
    ["服务器运行计算程序生成这次响应正文。","服务器把磁盘上已有的 logo.png 内容发给客户端。","浏览器每隔一秒重新发起请求，所以内容一定是动态的。","只要 HTML 含有颜色和图片，就属于服务器动态生成。"],1,
    "静态/动态看服务器如何产生正文","静态服务读取已有文件；动态服务运行程序生成输出。分类依据不是画面是否运动，也不是文件是否好看。",
    "答案：B。\n① 已有图片文件的字节直接作为正文发送，是静态内容。\n② 按本次请求执行程序产生输出，是课件所说的动态内容。\n③ 页面刷新频率、浏览器中的视觉效果都不能单独决定服务器采用哪种生成方式。提纲将 CGI 实现标星，本轮只要求分清这项基本概念。",
    "看服务器是在取已有文件，还是运行程序生成结果。",
    [s(41,"Web 内容：静态和动态","对照内容来源的两种方式。")],
    ["A：这是动态生成内容的情形。","B：读取已有文件，属于静态服务。","C：请求频率不决定内容生成方式。","D：显示效果不决定服务器内容的来源。"]);
  fill(22,5,"读取下面 HTTP 请求行，填写三个组成部分。",
    [f("方法","GET"),f("请求的 URI","/notes/a.html"),f("HTTP 版本","HTTP/1.1")],
    "请求行是方法、URI、版本","请求行用空格分隔三个字段。后续请求首部是另外的行，响应状态码也不属于请求行。",
    "答案：GET；/notes/a.html；HTTP/1.1。\n① GET 指明请求方法；URI 表明所请求的资源；最后是使用的 HTTP 版本。\n② 比如 HTTP/1.1 200 OK 是响应的状态行，其中 200 是状态码；不能把这套格式套到请求行上。\n③ 实际 HTTP/1.1 请求还应带 Host 等所需首部及结束首部的空行。本题只让你拆分请求行，不把这一行当作完整请求。",
    "先问“这是请求还是响应”，再拆字段。",
    [s(43,"HTTP 请求","对应 method、uri、version 三个位置。"),s(44,"HTTP 响应","比较响应状态行的字段含义。")],
    'GET /notes/a.html HTTP/1.1');
  code(23,5,"服务器要返回正文 OK\\n（3 个 ASCII 字节）。下面 HTTP/1.0 响应头有两处问题，请指出并修正；发送函数均成功。",
    'const char body[] = "OK\\n";\nconst char head[] =\n    "HTTP/1.0 200 OK\\r\\n"\n    "Content-Type: text/plain\\r\\n"\n    "Content-Length: 128\\r\\n";\nrio_writen(connfd, head, strlen(head));\nrio_writen(connfd, body, 3);',
    [num("（1）Content-Length 应填写多少？",3),self("（2）首部末尾缺少什么？它的作用是什么？","缺少结束首部的空行，应在最后一个首部行的 CRLF 后再添加一个 CRLF，告诉接收方接下来是正文。"),self("（3）Content-Type、Content-Length 分别帮助接收方判断什么？","Content-Type 说明正文的媒体类型，此处为 text/plain；Content-Length 给出正文的字节长度，不包括状态行、首部或字符串终止 NUL。")],
    "HTTP 首部需要正确长度与明确的结束空行","Content-Length 统计正文的字节数；首部每行以 CRLF 结束，另一个 CRLF 形成首部与正文之间的空行。",
    "（1）3。正文 O、K、换行各占 1 字节；不能把某个缓冲区容量 128 当成正文长度。\n（2）还需一个空行。现有最后的 \\r\\n 只结束 Content-Length 这一行，再补一个 \\r\\n 才结束整个首部。\n（3）媒体类型告诉客户端如何理解正文；长度说明这里发送的正文有多少字节。错误长度可能让客户端把正文当作未收完整；缺少空行会破坏首部与正文的分界。\n参考代码一次构造头部常量，避免照搬课件中对同一缓冲区重叠 sprintf 的写法。",
    "行末 CRLF 结束一行；连续的 CRLF CRLF 才形成首部结束的空行。",
    [s(44,"HTTP 响应","找首部和内容之间的空行。"),s(45,"HTTP 响应（2）","分别理解 Content-Type 与 Content-Length。"),s(51,"Tiny Web 静态内容服务","观察头部末尾的双 CRLF。")],
    {solutionCode:'const char head[] =\n    "HTTP/1.0 200 OK\\r\\n"\n    "Content-Type: text/plain\\r\\n"\n    "Content-Length: 3\\r\\n\\r\\n";\nrio_writen(connfd, head, strlen(head));\nrio_writen(connfd, "OK\\n", 3);'});
  code(24,5,"Tiny 静态服务要发送一个 6 B 文件，其字节依次为 41 00 42 43 44 45（十六进制）。文件已成功映射，响应头已发送且声明正文长 6 B。下面发送正文的语句有误，分析并修正。",
    'srcfd = open(filename, O_RDONLY);\nsrcp = mmap(NULL, filesize, PROT_READ, MAP_PRIVATE, srcfd, 0);\nclose(srcfd);\nrio_writen(connfd, srcp, strlen(srcp));\nmunmap(srcp, filesize);',
    [num("（1）这里 strlen(srcp) 得到多少？",1),self("（2）正文应按什么长度发送？写出正确语句。","应按文件字节数 filesize=6 发送，改为 rio_writen(connfd,srcp,filesize)。文件可能含零字节，不能当作 NUL 结尾的字符串确定长度。"),self("（3）close(srcfd) 会立即使映射失效吗？为什么 munmap 在发送后？","不会。成功建立的映射在关闭原文件描述符后仍有效；munmap 才撤销该映射。应在发送函数使用完 srcp 指向的数据之后再解除映射。")],
    "文件正文按文件长度发送，映射有独立生存期","静态服务可以把文件映射到内存后发送。任意文件不是 C 字符串，文件描述符关闭也不等于映射被撤销。",
    "（1）1。strlen 从开头计数，看到第二字节 0x00 就停止，只数到前面的 0x41。\n（2）正文是 6 个文件字节，应传入 filesize。字符串函数不适合任意二进制正文；如果文件内没有 NUL，strlen 还可能越过应读取的范围。响应头写 6 而只发 1，也造成长度不一致。\n（3）文件描述符和映射的生存期不同。close(srcfd) 释放描述符，映射仍可访问；发送完成后再 munmap 释放映射。\n这道题把网络中的正文发送，与前面学过的文件 I/O 和虚拟内存联系起来，不涉及 CGI 程序实现。",
    "HTTP 头部是程序构造的字符串，正文可能是任意文件字节；二者不能一律用 strlen。",
    [s(51,"Tiny Web 静态内容服务","逐行对比头部用 strlen、正文用 filesize，以及 Close/Munmap 的位置。")],
    {solutionCode:'/* 文件非空且映射成功，其他错误处理略 */\nsrcfd = open(filename, O_RDONLY);\nsrcp = mmap(NULL, filesize, PROT_READ, MAP_PRIVATE, srcfd, 0);\nclose(srcfd);\nrio_writen(connfd, srcp, filesize);\nmunmap(srcp, filesize);'});

  const topic=topics.find(t=>t.id==="net");
  topic.archivedQuestions=topic.questions;
  topic.groups=groups;
  topic.questions=questions;
})();
