// 2026-12-06：新增套接字入门同步练习，原题与记录不变。
(() => {
  const topic = topics.find(t => t.id === "net");
  topic.groups.push(...["套接字入门·对象与地址", "套接字入门·连接与接待", "套接字入门·读写与收尾"]);
  topic.questions.push(...[
  {
    "id": "net-socket-01",
    "type": "choice",
    "group": "套接字入门·对象与地址",
    "classroom": true,
    "socketBasics": true,
    "prompt": "在本题的 IPv4 TCP 程序中，socket(AF_INET, SOCK_STREAM, 0) 已成功返回 5，尚未调用 connect 或其他连接操作。此时可以确定的是（　）。",
    "explanation": "答案：B。\n① socket 返回的 5 是本进程的描述符，表示可以通过这个编号操作刚创建的 socket。\n② 这行代码没有给出服务器 IP 和端口，也未发起 connect，不能据此说已连接。\n③ 后面通常把 5 作为 connect 的第一个参数；连接成功后再用同一个描述符读写。先在纸上写下“5：本进程的 socket 入口”，再看下一行，就不必把整数和网络地址混在一起。",
    "tip": "socket 成功，只确认端点已创建；连接状态要看后续 connect 的结果。",
    "source": "依据《11. 套接字》PDF 第 3、6 页拆分改编；不是往年原题。",
    "lesson": {
      "concept": "先创建通信端点，再建立连接",
      "basics": "内核管理 socket 对象；应用通过一个非负整数描述符访问它。创建 socket 与连接某个服务器是两个步骤。",
      "review": [
        {
          "file": "课件PPT/11. 套接字.pdf",
          "number": 3,
          "title": "套接字",
          "focus": "对照内核端点与应用描述符两种视角。"
        },
        {
          "file": "课件PPT/11. 套接字.pdf",
          "number": 6,
          "title": "套接字接口流程图",
          "focus": "沿客户端一列看 socket 后还有 connect。"
        }
      ],
      "options": [
        "A：5 是描述符，不是端口；此时还未连接。",
        "B：区分了创建端点与建立连接。",
        "C：socket 的返回值不是读取字节数。",
        "D：描述符是进程内编号，不是网络地址。"
      ]
    },
    "choices": [
      "已经连接服务器的 5 号端口。",
      "本进程获得了一个 socket 描述符 5，但尚未建立题设 TCP 连接。",
      "已经收到服务器的 5 个字节。",
      "socket 返回的是服务器 IP 地址。"
    ],
    "correct": 1
  },
  {
    "id": "net-socket-02",
    "type": "fill",
    "group": "套接字入门·对象与地址",
    "classroom": true,
    "socketBasics": true,
    "prompt": "客户端在自己的进程中使用 clientfd=5，准备连接服务器 192.0.2.20:8000。分别填写：程序读写用的描述符、目标服务器端口、目标服务器 IP。",
    "explanation": "答案：5；8000；192.0.2.20。\n① read/write 的第一个参数接收描述符，因此连接成功后的读写用 clientfd，也就是 5。\n② 8000 是目标服务端口，参与寻址，不能直接把 read(8000,...) 当成读服务器。\n③ IP 和端口共同描述目标端点；服务器程序自己的描述符可能是别的数字，客户端无需知道它。",
    "tip": "看到一个整数，先标注它的身份：fd、端口，还是字节数。",
    "source": "依据《11. 套接字》PDF 第 3、5 页拆分改编；不是往年原题。",
    "lesson": {
      "concept": "描述符是本进程的操作入口，地址说明目标在哪里",
      "basics": "fd、IP、端口可能一起出现在代码中：fd 用于访问本地 socket，目标 IP 与端口放在服务器地址结构中。",
      "review": [
        {
          "file": "课件PPT/11. 套接字.pdf",
          "number": 3,
          "title": "套接字",
          "focus": "应用通过描述符读写。"
        },
        {
          "file": "课件PPT/11. 套接字.pdf",
          "number": 5,
          "title": "套接字地址结构体",
          "focus": "IP 与端口位于地址结构，而不是描述符本身。"
        }
      ]
    },
    "fields": [
      {
        "label": "本进程用于读写的描述符",
        "mode": "number",
        "answers": [
          "5"
        ]
      },
      {
        "label": "目标服务器端口",
        "mode": "number",
        "answers": [
          "8000"
        ]
      },
      {
        "label": "目标服务器 IP",
        "mode": "text",
        "answers": [
          "192.0.2.20"
        ]
      }
    ]
  },
  {
    "id": "net-socket-03",
    "type": "choice",
    "group": "套接字入门·对象与地址",
    "classroom": true,
    "socketBasics": true,
    "prompt": "getaddrinfo(host, service, &hints, &listp) 成功后，listp 指向候选地址链表。下列理解正确的是（　）。",
    "explanation": "答案：C。\n① 候选项给出地址族、socket 类型、协议，以及目标地址和地址长度。\n② 应用取出这些参数，先 socket，再 connect；失败时还可能换下一个候选项。\n③ listp 是指向地址信息的指针，clientfd 是 socket 返回的整数。两者不是同一类对象，也不能互相代替。",
    "tip": "查到地址后，程序仍要创建 socket 并尝试连接。",
    "source": "依据《11. 套接字》PDF 第 9、29 页拆分改编；不是往年原题。",
    "lesson": {
      "concept": "地址信息提供连接参数，不等于已有连接",
      "basics": "getaddrinfo 返回地址结构及配套参数；socket 创建端点，connect 使用目标地址发起连接。可以把候选项理解为下一步尝试连接所需的一组资料。",
      "review": [
        {
          "file": "课件PPT/11. 套接字.pdf",
          "number": 9,
          "title": "getaddrinfo（2）",
          "focus": "注意 result 是地址链表输出。"
        },
        {
          "file": "课件PPT/11. 套接字.pdf",
          "number": 29,
          "title": "open_clientfd（2）",
          "focus": "看候选项怎样分别传给 socket 和 connect。"
        }
      ],
      "options": [
        "A：listp 是地址信息指针，不能当描述符。",
        "B：名称/地址解析没有发送本题的应用正文。",
        "C：准确区分了参数准备和连接操作。",
        "D：地址链表与 socket 是不同资源，释放方式不同。"
      ]
    },
    "choices": [
      "listp 本身就是可传给 read 的文件描述符。",
      "解析成功说明服务器已经接收了请求正文。",
      "候选地址提供 socket/connect 所需参数，但还没有替应用完成连接。",
      "释放地址链表就会自动关闭客户端 socket。"
    ],
    "correct": 2
  },
  {
    "id": "net-socket-04",
    "type": "long",
    "group": "套接字入门·对象与地址",
    "classroom": true,
    "socketBasics": true,
    "codePractice": true,
    "prompt": "某候选项 p 有效。下面 socket 返回 5，connect 成功返回 0；服务器随后发送数据。最后一行用错了读取对象。填写两个返回值，再改正读取语句。仅分析本次成功路径。",
    "explanation": "（1）clientfd=5，rc=0。\n（2）改为 read(clientfd,buf,sizeof(buf))。连接成功后仍用原来的 clientfd 访问通信端点。\n（3）read(rc,...) 在本题等价于 read(0,...)，读取的是编号 0 当前对应的对象，通常是标准输入；不能因为 rc 表示连接成功就把它当成网络描述符。\n读代码时可给每个变量写一句标签：clientfd 是“操作哪个对象”，rc 是“这次操作成功没有”。",
    "tip": "成功返回 0 与返回一个非负描述符，是两种不同接口约定。",
    "source": "依据《11. 套接字》PDF 第 23、29 页拆分改编；不是往年原题。",
    "lesson": {
      "concept": "区分“资源编号”和“操作成功状态”",
      "basics": "socket 成功时返回描述符；connect 成功时返回 0，表示已有描述符对应的 socket 连接成功。connect 不会再返回一个供读写使用的新描述符。",
      "review": [
        {
          "file": "课件PPT/11. 套接字.pdf",
          "number": 23,
          "title": "connect",
          "focus": "成功后 clientfd 可用于读写。"
        },
        {
          "file": "课件PPT/11. 套接字.pdf",
          "number": 29,
          "title": "open_clientfd（2）",
          "focus": "观察 connect 的结果用于判断，而最终返回 clientfd。"
        }
      ],
      "solutionCode": "/* 题设已给出 socket 和 connect 均成功 */\nssize_t n = read(clientfd, buf, sizeof(buf));"
    },
    "code": "int clientfd = socket(p->ai_family, p->ai_socktype, p->ai_protocol);\nint rc = connect(clientfd, p->ai_addr, p->ai_addrlen);\nssize_t n = read(rc, buf, sizeof(buf)); /* 错误在第一个参数 */",
    "fields": [
      {
        "label": "（1）clientfd 的值",
        "mode": "number",
        "answers": [
          "5"
        ]
      },
      {
        "label": "（1）rc 的值",
        "mode": "number",
        "answers": [
          "0"
        ]
      },
      {
        "label": "（2）改正读取语句，并说明两个变量为何不能混用。",
        "mode": "self",
        "answers": [
          "read(clientfd,buf,sizeof(buf))；clientfd 是描述符，rc 是 connect 的成功/失败状态。本次 rc=0 并不是服务器连接描述符。"
        ]
      }
    ]
  },
  {
    "id": "net-socket-05",
    "type": "fill",
    "group": "套接字入门·连接与接待",
    "classroom": true,
    "socketBasics": true,
    "prompt": "沿服务器一侧补全流程中的函数名。socket 已创建，srvaddr 是正确的本地地址，所有调用成功。最后一步不需要保存客户端地址。",
    "explanation": "① bind；② listen；③ accept。\nbind 说明服务使用哪个本地地址与端口。listen 让这个 socket 进入监听状态。accept 从监听 socket 接收一条连接，返回 connfd 供读写。\n最后两个 NULL 表示不需要取出客户端地址信息，不表示没有客户端，也不影响取得 connfd。",
    "tip": "按每行的作用记顺序：绑定位置、开始监听、取得一次连接。",
    "source": "依据《11. 套接字》PDF 第 6、17、19、21 页拆分改编；不是往年原题。",
    "lesson": {
      "concept": "服务器准备工作分成绑定、监听、接收连接",
      "basics": "bind 关联本地地址；listen 设置监听状态；accept 返回某个客户连接的新描述符。这三步在服务器同一条执行路径上依次进行。",
      "review": [
        {
          "file": "课件PPT/11. 套接字.pdf",
          "number": 6,
          "title": "套接字接口流程图",
          "focus": "只沿服务器一列向下读。"
        },
        {
          "file": "课件PPT/11. 套接字.pdf",
          "number": 17,
          "title": "bind",
          "focus": "关联本地地址。"
        },
        {
          "file": "课件PPT/11. 套接字.pdf",
          "number": 19,
          "title": "listen",
          "focus": "转为监听状态。"
        },
        {
          "file": "课件PPT/11. 套接字.pdf",
          "number": 21,
          "title": "accept",
          "focus": "返回新的连接描述符。"
        }
      ]
    },
    "code": "____①____(listenfd, (struct sockaddr *)&srvaddr, sizeof(srvaddr));\n____②____(listenfd, LISTENQ);\nint connfd = ____③____(listenfd, NULL, NULL);",
    "fields": [
      {
        "label": "① 绑定函数",
        "mode": "text",
        "answers": [
          "bind"
        ]
      },
      {
        "label": "② 监听函数",
        "mode": "text",
        "answers": [
          "listen"
        ]
      },
      {
        "label": "③ 接受连接函数",
        "mode": "text",
        "answers": [
          "accept"
        ]
      }
    ]
  },
  {
    "id": "net-socket-06",
    "type": "choice",
    "group": "套接字入门·连接与接待",
    "classroom": true,
    "socketBasics": true,
    "prompt": "课件的 TCP 客户端调用 open_clientfd(host,\"8000\") 连接服务端，未显式调用 bind。下列说法正确的是（　）。",
    "explanation": "答案：A。\n① 参数 \"8000\" 指目标服务器服务端口，不要求客户端也用 8000。\n② 课件客户端辅助函数的主要路径是 getaddrinfo、socket、connect；没有要求应用先显式 bind。\n③ 内核为未绑定的普通客户端选择本地端点。示意连接可以是客户端 192.0.2.10:51000 到服务器 192.0.2.20:8000，其中 51000 仅是例子，不能从程序固定推出来。",
    "tip": "把本地端点和远端端点分别写下来，别把同一个端口数字填到两边。",
    "source": "依据《11. 套接字》PDF 第 23、28、29 页拆分改编；不是往年原题。",
    "lesson": {
      "concept": "两端各有端口，目标服务端口不是客户端端口",
      "basics": "connect 使用服务器地址确定远端；普通 TCP 客户端未显式绑定时，内核会为连接选择合适的本地地址和可用临时端口。",
      "review": [
        {
          "file": "课件PPT/11. 套接字.pdf",
          "number": 23,
          "title": "connect",
          "focus": "看连接结构中客户端临时端口与服务器端口。"
        },
        {
          "file": "课件PPT/11. 套接字.pdf",
          "number": 28,
          "title": "open_clientfd",
          "focus": "port 参数表示要连接的服务。"
        },
        {
          "file": "课件PPT/11. 套接字.pdf",
          "number": 29,
          "title": "open_clientfd（2）",
          "focus": "顺着实际调用核对是否有显式 bind。"
        }
      ],
      "options": [
        "A：符合普通未绑定 TCP 客户端的连接过程。",
        "B：两端端口无需相同。",
        "C：把服务器常见的显式绑定要求套到了普通客户端。",
        "D：辅助函数返回连接描述符，不是端口号。"
      ]
    },
    "choices": [
      "客户端可由内核选择临时端口，8000 表示目标服务端口。",
      "客户端必须也使用本地端口 8000，否则不能通信。",
      "未显式 bind，任何 TCP 客户端都不可能连接成功。",
      "open_clientfd 返回的整数就是客户端临时端口。"
    ],
    "correct": 0
  },
  {
    "id": "net-socket-07",
    "type": "long",
    "group": "套接字入门·连接与接待",
    "classroom": true,
    "socketBasics": true,
    "codePractice": true,
    "prompt": "服务器 listenfd=3，在端口 8000 上服务。题设给定：先 accept 客户 A 得到 7，服务并关闭 7；之后 accept 客户 B 得到 9。填写本轮调用对象，并解释为什么不用给 B 再建一个监听端口。编号均为题设，不要求推导系统怎样分配 fd。",
    "explanation": "① 3；② 7；③ 9。\n第一次和第二次 accept 都在 listenfd=3 上执行。A 的通信由 7 表示，B 的通信由 9 表示；结束 A 的连接不会关闭监听 socket。\n服务端可以在同一服务端口接受多个不同连接。各连接由两端地址/端口等信息区分，应用通过各自的连接描述符访问。\n这里的 7、9 是给定结果。真实程序中已关闭的描述符编号可以复用，不能仅凭“下一位客户”就推断编号必然递增。",
    "tip": "保持监听入口，按连接使用和释放 connfd；不要把 connfd 当作新的服务端口。",
    "source": "依据《11. 套接字》PDF 第 25、35 页拆分改编；不是往年原题。",
    "lesson": {
      "concept": "一份监听入口可以依次接受多个客户",
      "basics": "监听 socket 持续存在，每次 accept 获得一个用于当前客户的连接 socket。端口和描述符属于不同层面的编号。",
      "review": [
        {
          "file": "课件PPT/11. 套接字.pdf",
          "number": 25,
          "title": "监听描述符和已连接描述符",
          "focus": "对照一次创建和每次 accept 创建。"
        },
        {
          "file": "课件PPT/11. 套接字.pdf",
          "number": 35,
          "title": "Echo 服务器 main 函数",
          "focus": "看循环里只关闭 connfd。"
        }
      ],
      "solutionCode": "int a = accept(listenfd, NULL, NULL); /* 已确认成功，a=7 */\necho(a);\nclose(a);\nint b = accept(listenfd, NULL, NULL); /* 已确认成功，b=9 */\necho(b);\nclose(b);",
      "trace": {
        "title": "同一个服务端口，依次接待 A 和 B",
        "columns": [
          "服务端对象",
          "状态"
        ],
        "frames": [
          {
            "label": "服务 A",
            "note": "3 和 7 同时存在，职责不同。",
            "rows": [
              [
                "fd 3",
                "端口 8000 的监听入口"
              ],
              [
                "fd 7",
                "与 A 读写数据"
              ]
            ]
          },
          {
            "label": "关闭 A 的连接",
            "note": "关闭连接不等于关闭整个服务。",
            "rows": [
              [
                "fd 3",
                "继续监听"
              ],
              [
                "fd 7",
                "已关闭"
              ]
            ]
          },
          {
            "label": "接待 B",
            "note": "题设本次得到 9；实际分配时也可能复用空闲编号。",
            "rows": [
              [
                "fd 3",
                "仍是原监听入口"
              ],
              [
                "fd 9",
                "与 B 读写数据"
              ]
            ]
          }
        ]
      }
    },
    "code": "int a = accept(____①____, NULL, NULL); /* 返回 7 */\necho(a);\nclose(____②____);\nint b = accept(listenfd, NULL, NULL); /* 返回 9 */\necho(____③____);\nclose(b);",
    "fields": [
      {
        "label": "① 本次 accept 使用的描述符",
        "mode": "number",
        "answers": [
          "3"
        ]
      },
      {
        "label": "② 服务完 A 应关闭的描述符",
        "mode": "number",
        "answers": [
          "7"
        ]
      },
      {
        "label": "③ 服务 B 应读写的描述符",
        "mode": "number",
        "answers": [
          "9"
        ]
      },
      {
        "label": "（4）为什么 B 仍可连接端口 8000？",
        "mode": "self",
        "answers": [
          "关闭 A 的连接描述符 7，不会关闭监听描述符 3。监听 socket 仍在端口 8000 上接受连接，B 获得自己的连接描述符 9。"
        ]
      }
    ]
  },
  {
    "id": "net-socket-08",
    "type": "choice",
    "group": "套接字入门·连接与接待",
    "classroom": true,
    "socketBasics": true,
    "prompt": "一个普通阻塞式监听 socket 当前没有待接受的连接。无信号打断，也无其他错误。服务器执行 accept(listenfd,NULL,NULL)，通常会怎样？",
    "explanation": "答案：D。\n① 没有待接受连接时，题设的阻塞式 accept 等待。\n② 客户连接到来、accept 成功返回之后，服务器才获得对应 connfd，继续后面的读写。\n③ 此处讨论连接到来；后面的 read 等待数据是另一个阶段。连接已存在也可能暂时没有应用数据，不能把两种等待混为一谈。",
    "tip": "先问当前在等“连接”还是等“数据”，再判断是哪一行停住。",
    "source": "依据《11. 套接字》PDF 第 21、35 页拆分改编；不是往年原题。",
    "lesson": {
      "concept": "阻塞意味着等待条件满足",
      "basics": "程序调用 accept 后，要等到能接受一条连接，才能正常返回 connfd。等待时，这条执行流程不会自动继续到下一行 echo。",
      "review": [
        {
          "file": "课件PPT/11. 套接字.pdf",
          "number": 21,
          "title": "accept",
          "focus": "等待连接并返回连接描述符。"
        },
        {
          "file": "课件PPT/11. 套接字.pdf",
          "number": 35,
          "title": "Echo 服务器 main 函数",
          "focus": "accept 返回后才执行 echo。"
        }
      ],
      "options": [
        "A：accept 返回整数描述符或错误，不返回字符串。",
        "B：阻塞调用未返回，当前执行流程不会越过它。",
        "C：这里没有“返回 0 表示无客户”的约定。",
        "D：符合题设的阻塞式、无错误条件。"
      ]
    },
    "choices": [
      "立即返回空字符串表示没有连接。",
      "自动跳过这一行，先执行后面的 echo。",
      "每次都返回 0，表示暂时没有客户。",
      "等待可接受的连接，成功后返回连接描述符。"
    ],
    "correct": 3
  },
  {
    "id": "net-socket-09",
    "type": "fill",
    "group": "套接字入门·读写与收尾",
    "classroom": true,
    "socketBasics": true,
    "prompt": "同一条已建立的 TCP 连接，在客户端进程中用 clientfd=5，在服务器进程中用 connfd=7；服务器另有 listenfd=3。填写每次网络读写在各自进程中应使用的描述符数字。",
    "explanation": "答案依次为 5、7、7、5。\n客户端发送→服务器接收：write(5,...) 对应服务器 read(7,...)。服务器回送→客户端接收：服务器 write(7,...)，客户端 read(5,...)。\n这不是把数字 5 发送给服务器使用，也不要求两端描述符相等。监听描述符 3 不参加本次应用数据读写。",
    "tip": "给每个 fd 加上所属进程标签：“客户端的 5”“服务器的 7”。",
    "source": "依据《11. 套接字》PDF 第 3、6 页拆分改编；不是往年原题。",
    "lesson": {
      "concept": "一条连接两端各有自己的描述符，并且可双向读写",
      "basics": "描述符编号只在所在进程中有意义。TCP 全双工连接允许客户端和服务器各自用本端连接描述符发送和接收。",
      "review": [
        {
          "file": "课件PPT/11. 套接字.pdf",
          "number": 3,
          "title": "套接字",
          "focus": "看 clientfd/serverfd 分别位于哪一端。"
        },
        {
          "file": "课件PPT/11. 套接字.pdf",
          "number": 6,
          "title": "套接字接口流程图",
          "focus": "沿两条数据箭头判断谁写谁读。"
        }
      ]
    },
    "fields": [
      {
        "label": "客户端发送请求时用哪个 fd？",
        "mode": "number",
        "answers": [
          "5"
        ]
      },
      {
        "label": "服务器读取请求时用哪个 fd？",
        "mode": "number",
        "answers": [
          "7"
        ]
      },
      {
        "label": "服务器回送数据时用哪个 fd？",
        "mode": "number",
        "answers": [
          "7"
        ]
      },
      {
        "label": "客户端读取回送时用哪个 fd？",
        "mode": "number",
        "answers": [
          "5"
        ]
      }
    ]
  },
  {
    "id": "net-socket-10",
    "type": "choice",
    "group": "套接字入门·读写与收尾",
    "classroom": true,
    "socketBasics": true,
    "prompt": "在已连接 TCP socket 上调用 read(connfd,buf,100)。对端已正常关闭发送方向，先前发送的数据也全部读完；没有错误。此时返回 0 表示（　）。",
    "explanation": "答案：B。\n① 0 是本次返回的字节数，表示已经到达本题连接接收方向的末尾。\n② 它不是收到了一个值为 0 的字节。若实际读到一个 0x00 字节，返回的字节数应为 1。\n③ 在课件 Echo 中，客户端正常结束并关闭后，服务器最终读到 EOF，退出这次 echo；主循环随后关闭 connfd，再接受下一位客户。\n题设已排除尚未读完的数据和错误，不能把任意连接关闭都简化为立刻返回 0。",
    "tip": "分清返回值 n 和 buf 中的字节：n=0，不是 buf[0]=0。",
    "source": "依据《11. 套接字》PDF 第 6、36 页拆分改编；不是往年原题。",
    "lesson": {
      "concept": "EOF 与暂时没有数据、读到零字节的值是不同情况",
      "basics": "本题读取请求长度为正。流连接的有序结束并耗尽已有数据后，read 返回 0 表示 EOF；连接仍打开而暂无数据时，阻塞式 read 通常等待。",
      "review": [
        {
          "file": "课件PPT/11. 套接字.pdf",
          "number": 6,
          "title": "套接字接口流程图",
          "focus": "看客户 close 后的 EOF 路径。"
        },
        {
          "file": "课件PPT/11. 套接字.pdf",
          "number": 36,
          "title": "echo 函数",
          "focus": "看返回 0 如何使循环结束。"
        }
      ],
      "options": [
        "A：一个实际字节对应正的读取数量。",
        "B：符合正常结束且已无待读数据的条件。",
        "C：暂时无数据不等于 EOF，阻塞式 read 通常会等待。",
        "D：当前连接的 EOF 不会自动删除监听 socket。"
      ]
    },
    "choices": [
      "读到了一个内容为 0x00 的字节。",
      "题设接收方向已经到达 EOF。",
      "当前没有数据，但下一次肯定会有。",
      "监听 socket 被自动删除了。"
    ],
    "correct": 1
  },
  {
    "id": "net-socket-11",
    "type": "long",
    "group": "套接字入门·读写与收尾",
    "classroom": true,
    "socketBasics": true,
    "codePractice": true,
    "prompt": "客户已成功发送 hello 共 5 字节。服务器某次 read 的给定结果是 n=2，buf 前两字节为 he；这次读取没有错误。下面回送语句有什么问题？本题只回显本次读到的数据，不要求本次读满 5 字节。",
    "explanation": "（1）2 字节。现在只能把 buf 前两字节当作本次有效数据。\n（2）回送长度改成 n：rio_writen(connfd,buf,(size_t)n)。直接写 5 会把本次尚未读入的缓冲区内容也发送出去。\n（3）n=2 本身不是错误，也不说明 llo 已丢失。应用可以继续读；TCP 不把一次发送自动变成一次等长的读取。\n若应用需要完整 5 字节再处理，应另行采用累计读取的规则；课件按行 Echo 则使用行边界。先确定协议要求，再选读取方式。",
    "tip": "本次只读取 2 字节，就只能根据这 2 字节处理；请求上限 5 不是实际收到量。",
    "source": "依据《11. 套接字》PDF 第 3、36 页拆分改编；不是往年原题。",
    "lesson": {
      "concept": "一次读取的返回长度决定本次有效数据范围",
      "basics": "TCP 按顺序传输字节，但一次 read 不必取完发送方一次写出的全部数据。调用者必须使用实际返回值。",
      "review": [
        {
          "file": "课件PPT/11. 套接字.pdf",
          "number": 3,
          "title": "套接字",
          "focus": "连接后的读写遵循 Unix I/O 接口。"
        },
        {
          "file": "课件PPT/11. 套接字.pdf",
          "number": 36,
          "title": "echo 函数",
          "focus": "注意回送使用实际返回量 n。"
        }
      ],
      "solutionCode": "ssize_t n = read(connfd, buf, 5);\nif (n > 0)\n    rio_writen(connfd, buf, (size_t)n);\n/* 完整回显还要循环读取，并处理 EOF、读写错误。 */"
    },
    "code": "char buf[16];\nssize_t n = read(connfd, buf, 5); /* 本次返回 2 */\nif (n > 0)\n    rio_writen(connfd, buf, 5); /* 待修正 */",
    "fields": [
      {
        "label": "（1）本次 buf 中有几字节是新读到的有效数据？",
        "mode": "number",
        "answers": [
          "2"
        ]
      },
      {
        "label": "（2）改正回送语句，并说明使用该长度的原因。",
        "mode": "self",
        "answers": [
          "rio_writen(connfd,buf,(size_t)n)，本次有效数据只有 n=2 字节，不能按请求上限 5 发送。"
        ]
      },
      {
        "label": "（3）n=2 能证明剩余 llo 丢失了吗？为什么？",
        "mode": "self",
        "answers": [
          "不能。TCP 不保证一次 read 对应一次 write 的全部数据，应用应继续读取；本次返回 2 不代表其余字节丢失。"
        ]
      }
    ]
  },
  {
    "id": "net-socket-12",
    "type": "long",
    "group": "套接字入门·读写与收尾",
    "classroom": true,
    "socketBasics": true,
    "codePractice": true,
    "prompt": "把下面两端的代码连成一次按行回显。假定地址和监听状态正确，所有调用成功，缓冲区足够大。客户发送 ping 加换行，服务器回送同一行。填写客户端的连接函数、服务器接受连接的函数，以及本次回送的字节数，再解释如何结束本次服务。",
    "explanation": "① connect；② accept；③ 5。p、i、n、g、换行各 1 字节，库为字符串处理附加的 NUL 不算收到的数据。\n客户端拿 clientfd 连接，随后使用同一描述符发送和接收。服务器拿 listenfd 接受连接，得到 connfd 后初始化 rio 并读取，再用 connfd 回送。\n客户读完响应后正常 close(clientfd)，且不存在其他保留连接的副本；服务器读尽数据后获得 EOF，退出循环并 close(connfd)。listenfd 继续保留，为下一次 accept 服务。\n状态表展示一种便于理解的执行顺序，不规定两端调用的唯一精确调度；例如 connect 成功不要求服务器应用已经读到请求。",
    "tip": "按“连接哪一端—谁先写—谁再读—谁关闭”追踪，不必先背下整段程序。",
    "source": "依据《11. 套接字》PDF 第 6、34、35、36 页拆分改编；不是往年原题。",
    "lesson": {
      "concept": "把连接准备、双向读写和结束串成一条执行过程",
      "basics": "客户端先连接再发送；服务器接受后从 connfd 读请求并回送。读写发生在已有连接上，客户端正常结束后，服务器读到 EOF 才退出本次回显循环。",
      "review": [
        {
          "file": "课件PPT/11. 套接字.pdf",
          "number": 6,
          "title": "套接字接口流程图",
          "focus": "把请求、响应、EOF 三条箭头分别画出来。"
        },
        {
          "file": "课件PPT/11. 套接字.pdf",
          "number": 34,
          "title": "Echo 客户端",
          "focus": "连接、初始化、发一行、读回显、关闭。"
        },
        {
          "file": "课件PPT/11. 套接字.pdf",
          "number": 35,
          "title": "Echo 服务器 main 函数",
          "focus": "监听入口保留，关闭本次连接。"
        },
        {
          "file": "课件PPT/11. 套接字.pdf",
          "number": 36,
          "title": "echo 函数",
          "focus": "实际长度 n 与 EOF 控制循环。"
        }
      ],
      "solutionCode": "/* 题设保证调用成功 */\nconnect(clientfd, (struct sockaddr *)&srvaddr, sizeof(srvaddr));\n/* 客户端后续仍使用 clientfd */\nint connfd = accept(listenfd, NULL, NULL);\n/* 服务器后续使用 connfd 读写，本次 n=5 */",
      "trace": {
        "title": "一次回显：两端各在执行哪一步",
        "columns": [
          "客户端",
          "服务器"
        ],
        "frames": [
          {
            "label": "准备连接",
            "note": "这是一个可能的执行顺序；服务器已先完成监听。",
            "rows": [
              [
                "socket 已创建，准备 connect",
                "accept 等待连接"
              ]
            ]
          },
          {
            "label": "连接可用",
            "note": "双方分别使用自己进程中的描述符。",
            "rows": [
              [
                "connect 成功，保留 clientfd",
                "accept 成功，得到 connfd"
              ]
            ]
          },
          {
            "label": "发送请求",
            "note": "换行满足按行协议；发送 5 字节。",
            "rows": [
              [
                "通过 clientfd 发送 ping 加换行",
                "从 connfd 读取一行，n=5"
              ]
            ]
          },
          {
            "label": "接收回显",
            "note": "同一条 TCP 连接可以双向传输。",
            "rows": [
              [
                "从 clientfd 读取回显",
                "通过 connfd 回送 n=5 字节"
              ]
            ]
          },
          {
            "label": "本次结束",
            "note": "题设正常关闭，数据读尽，且没有保留连接的其他副本。",
            "rows": [
              [
                "读完回显后 close(clientfd)",
                "读到 EOF，close(connfd)，保留 listenfd"
              ]
            ]
          }
        ]
      }
    },
    "code": "/* 客户端：clientfd 和服务器地址 srvaddr 已准备好 */\n____①____(clientfd, (struct sockaddr *)&srvaddr, sizeof(srvaddr));\nrio_readinitb(&crio, clientfd);\nrio_writen(clientfd, \"ping\\n\", 5);\nrio_readlineb(&crio, cbuf, MAXLINE);\nclose(clientfd);\n\n/* 服务器：listenfd 已处于监听状态 */\nint connfd = ____②____(listenfd, NULL, NULL);\nrio_readinitb(&srio, connfd);\nwhile ((n = rio_readlineb(&srio, sbuf, MAXLINE)) > 0)\n    rio_writen(connfd, sbuf, n);\nclose(connfd); /* 外层循环随后再次 accept */",
    "fields": [
      {
        "label": "① 客户端函数名",
        "mode": "text",
        "answers": [
          "connect"
        ]
      },
      {
        "label": "② 服务器函数名",
        "mode": "text",
        "answers": [
          "accept"
        ]
      },
      {
        "label": "③ 本次 ping 加换行应回送几字节？",
        "mode": "number",
        "answers": [
          "5"
        ]
      },
      {
        "label": "（4）客户正常关闭后，服务器为什么能退出读取循环？为什么保留 listenfd？",
        "mode": "self",
        "answers": [
          "在没有其他连接副本、没有待读数据且正常关闭的题设下，服务器读取返回 0 表示 EOF，循环条件不成立。关闭本次 connfd，保留 listenfd 继续接受其他客户。"
        ]
      }
    ]
  }
]);
})();
