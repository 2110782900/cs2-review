// 2026-12-06：逐页核对用户提供的 CSAPP 原书第3版中文版后选编。
(() => {
  const topic=topics.find(t=>t.id==="net");
  topic.questions.push(...[
  {
    "id": "net-book-01",
    "type": "fill",
    "group": "地址、字节序与域名",
    "prompt": "将下面三个 IPv4 十六进制地址写成点分十进制。按地址字节从高到低分组，不把它们当作主机内存的小端转储。",
    "textbookSelected": true,
    "classroom": true,
    "lesson": {
      "concept": "先分成四个字节，再分别转十进制",
      "basics": "IPv4 有四个地址字节；点分十进制按相同顺序写出每个字节的十进制值。",
      "review": [
        {
          "file": "课件PPT/10. 网络.pdf",
          "number": 21,
          "title": "点分十进制表示法",
          "focus": "逐个地址字节转换。"
        }
      ],
      "textbook": {
        "edition": "《深入理解计算机系统》原书第 3 版（中文版）",
        "exercise": "11.1",
        "kind": "练习题",
        "printedPage": 648,
        "pdfPage": 683,
        "task": "补全十六进制地址与点分十进制地址之间的对应表。",
        "adaptation": "保留原题前三项，拆成独立填空；不增加地址合法性或路由用途判断。"
      }
    },
    "explanation": "① 0.0.0.0；② 255.255.255.255；③ 127.0.0.1。\n先把值补足八位十六进制数，再分组：00 00 00 00、FF FF FF FF、7F 00 00 01。\n每组两位：FF=15×16+15=255，7F=7×16+15=127。按原来的字节次序用点连接。\n本题只练表示转换；无需进一步判断这些特殊地址用于什么场景。",
    "tip": "不要漏掉中间的 0，也不要在未给内存转储条件时自行倒序。",
    "source": "CSAPP 原书第 3 版（中文版）练习题 11.1，书页 648 / 所供 PDF 第 683 页；保留原题前三项，拆成独立填空；不增加地址合法性或路由用途判断。",
    "fields": [
      {
        "label": "0x0 对应的地址",
        "mode": "text",
        "answers": [
          "0.0.0.0"
        ]
      },
      {
        "label": "0xffffffff 对应的地址",
        "mode": "text",
        "answers": [
          "255.255.255.255"
        ]
      },
      {
        "label": "0x7f000001 对应的地址",
        "mode": "text",
        "answers": [
          "127.0.0.1"
        ]
      }
    ]
  },
  {
    "id": "net-book-02",
    "type": "fill",
    "group": "地址、字节序与域名",
    "prompt": "继续教材 11.1 的另一方向：把下面三个点分十进制 IPv4 地址写成八位十六进制地址。可以带 0x 前缀。",
    "textbookSelected": true,
    "classroom": true,
    "lesson": {
      "concept": "每个十进制分量必须对应两位十六进制",
      "basics": "四个十进制分量分别转为 00～FF，再按原顺序拼成八位十六进制地址。",
      "review": [
        {
          "file": "课件PPT/10. 网络.pdf",
          "number": 21,
          "title": "点分十进制表示法",
          "focus": "用四个独立字节核查反向转换。"
        }
      ],
      "textbook": {
        "edition": "《深入理解计算机系统》原书第 3 版（中文版）",
        "exercise": "11.1",
        "kind": "练习题",
        "printedPage": 648,
        "pdfPage": 683,
        "task": "补全同一张地址转换表的反方向。",
        "adaptation": "保留原题后三项，与前题形成双向练习。"
      }
    },
    "explanation": "① 0xcdbca079；② 0x400c950d；③ 0xcdbc9217。\n205=CD，188=BC，160=A0，121=79。\n64=40，12=0C，149=95，13=0D。注意 12 和 13 转换后都需要保留前导 0。\n第三项前两组相同，146=92、23=17，因此为 CD BC 92 17。\n可把结果每两位拆开转回十进制，检查是否得到原地址。",
    "tip": "漏掉 0C 或 0D 中的前导零，会让后面的字节位置全部错位。",
    "source": "CSAPP 原书第 3 版（中文版）练习题 11.1，书页 648 / 所供 PDF 第 683 页；保留原题后三项，与前题形成双向练习。",
    "fields": [
      {
        "label": "205.188.160.121",
        "mode": "hex",
        "answers": [
          "cdbca079"
        ]
      },
      {
        "label": "64.12.149.13",
        "mode": "hex",
        "answers": [
          "400c950d"
        ]
      },
      {
        "label": "205.188.146.23",
        "mode": "hex",
        "answers": [
          "cdbc9217"
        ]
      }
    ]
  },
  {
    "id": "net-book-03",
    "type": "fill",
    "group": "HTTP 与 Tiny 静态服务",
    "prompt": "教材 11.6 要观察浏览器发给 Tiny 的请求。这里给出一份教学请求记录，填写请求方法、资源 URI 和浏览器在请求行中声明的 HTTP 版本。末尾另有一个空行。",
    "textbookSelected": true,
    "classroom": true,
    "lesson": {
      "concept": "观察请求行，就能把浏览器操作与协议文本对应起来",
      "basics": "请求行包含方法、URI、版本。后续 Host、User-Agent 等是请求首部，不属于这三个字段。",
      "review": [
        {
          "file": "课件PPT/11. 套接字.pdf",
          "number": 43,
          "title": "HTTP 请求",
          "focus": "对照 method、uri、version 三个位置。"
        },
        {
          "file": "课件PPT/11. 套接字.pdf",
          "number": 46,
          "title": "示例：HTTP 事务",
          "focus": "观察请求行、Host 与空行。"
        }
      ],
      "textbook": {
        "edition": "《深入理解计算机系统》原书第 3 版（中文版）",
        "exercise": "11.6",
        "kind": "家庭作业",
        "printedPage": 678,
        "pdfPage": 713,
        "task": "让 Tiny 打印收到的请求行与首部，访问静态内容，观察浏览器版本和首部含义。",
        "adaptation": "将原题的实际观察步骤改为分析给定记录；地址和路径为自拟数据，不是声称抓取了你的浏览器流量。"
      }
    },
    "explanation": "答案：GET；/notes/vm.html；HTTP/1.1。\n第一行说明这次请求想获取 /notes/vm.html，并以 HTTP/1.1 格式声明请求版本。\nHost 指定目标主机及本例服务端口；User-Agent 是客户端标识字段。二者不改变请求行的三个位置。\n教材让你从 Tiny 的日志看真实请求，这里先用固定记录练阅读。以后实际观察时以捕获的请求为准，不根据浏览器名称猜测它一定用某个版本。",
    "tip": "先定位记录是请求还是响应；请求版本应从请求行读取。",
    "source": "CSAPP 原书第 3 版（中文版）家庭作业 11.6，书页 678 / 所供 PDF 第 713 页；将原题的实际观察步骤改为分析给定记录；地址和路径为自拟数据，不是声称抓取了你的浏览器流量。",
    "code": "GET /notes/vm.html HTTP/1.1\nHost: study.example:8000\nUser-Agent: StudyClient/1.0\nConnection: close\n",
    "fields": [
      {
        "label": "请求方法",
        "mode": "text",
        "answers": [
          "GET"
        ]
      },
      {
        "label": "请求 URI",
        "mode": "text",
        "answers": [
          "/notes/vm.html"
        ]
      },
      {
        "label": "请求行中的 HTTP 版本",
        "mode": "text",
        "answers": [
          "HTTP/1.1"
        ]
      }
    ]
  },
  {
    "id": "net-book-04",
    "type": "choice",
    "group": "HTTP 与 Tiny 静态服务",
    "prompt": "读取教材 11.6 所关注的请求首部时，RIO 已读到一行，其字符串内容恰好是 \"\\r\\n\"。在本题规范的 HTTP/1.x 请求中，这意味着什么？",
    "textbookSelected": true,
    "classroom": true,
    "lesson": {
      "concept": "空行结束首部，不等于连接结束",
      "basics": "每一行以 CRLF 结束。只含 CRLF 的一行是分隔空行，标记首部部分结束；网络连接 EOF 是另一种条件。",
      "review": [
        {
          "file": "课件PPT/11. 套接字.pdf",
          "number": 43,
          "title": "HTTP 请求",
          "focus": "区分请求行与首部。"
        },
        {
          "file": "课件PPT/11. 套接字.pdf",
          "number": 46,
          "title": "示例：HTTP 事务",
          "focus": "找到客户端用空行结束首部的位置。"
        }
      ],
      "textbook": {
        "edition": "《深入理解计算机系统》原书第 3 版（中文版）",
        "exercise": "11.6",
        "kind": "家庭作业",
        "printedPage": 678,
        "pdfPage": 713,
        "task": "观察请求行和每个首部，理解请求的文本结构。",
        "adaptation": "从原题观察任务拆出“首部何时结束”；限于规范 CRLF 行结束格式。"
      },
      "options": [
        "A：该行没有方法和资源路径。",
        "B：字符串含 CR、LF 两个字符，之后才是 NUL。",
        "C：空行提供首部边界，EOF 提供另一类信息。",
        "D：空行不是断开连接的标志，也不应关闭监听入口。"
      ]
    },
    "explanation": "答案：C。\n① \"\\r\\n\" 是两个实际字节，不是空字符串 \"\"；正常读取它会得到正的返回值。\n② 它表示首部已结束。程序应结束首部读取循环，继续按请求和协议处理。\n③ 它并不表示 TCP 连接已关闭。若把“等到连接关闭”当作首部结束条件，客户端等待响应时服务器可能还在等更多输入。",
    "tip": "比较空行用 strcmp(buf,\"\\r\\n\")==0；不要把首部空行当成 read 返回 0。",
    "source": "CSAPP 原书第 3 版（中文版）家庭作业 11.6，书页 678 / 所供 PDF 第 713 页；从原题观察任务拆出“首部何时结束”；限于规范 CRLF 行结束格式。",
    "choices": [
      "服务器应把它当作一个新请求的资源路径。",
      "它是长度为零的 C 字符串，buf[0] 一定是 NUL。",
      "请求首部结束了，但不能据此判断连接已经关闭。",
      "客户端已经关闭连接，监听描述符也应立即关闭。"
    ],
    "correct": 2
  },
  {
    "id": "net-book-05",
    "type": "long",
    "group": "HTTP 与 Tiny 静态服务",
    "prompt": "为完成教材 11.6 的请求观察，服务器想在自己的标准输出打印已收到的请求行和首部。第一行已经读入 buf，后面的首部尚未读。假定每行都能装入缓冲区，且不发生 I/O 错误。下面程序漏印请求行，并把首部结束条件写错了，请改正。",
    "textbookSelected": true,
    "classroom": true,
    "codePractice": true,
    "lesson": {
      "concept": "保留已读的第一行，再逐行打印到首部空行",
      "basics": "首行与首部读取的顺序不同。若在打印首行前就读下一行，旧 buf 会被覆盖；结束首部应检测 CRLF 空行。",
      "review": [
        {
          "file": "课件PPT/11. 套接字.pdf",
          "number": 43,
          "title": "HTTP 请求",
          "focus": "请求行与首部的组织。"
        },
        {
          "file": "课件PPT/11. 套接字.pdf",
          "number": 46,
          "title": "示例：HTTP 事务",
          "focus": "空行是首部边界。"
        },
        {
          "file": "课件PPT/11. 套接字.pdf",
          "number": 36,
          "title": "echo 函数",
          "focus": "复习逐行读取和读取返回值。"
        }
      ],
      "textbook": {
        "edition": "《深入理解计算机系统》原书第 3 版（中文版）",
        "exercise": "11.6",
        "kind": "家庭作业",
        "printedPage": 678,
        "pdfPage": 713,
        "task": "修改 Tiny 以显示收到的请求行和首部，并据此观察浏览器请求。",
        "adaptation": "把完整 Tiny 修改缩小为日志打印与循环边界的改错题；stdout 是服务端日志，不是给浏览器的 HTTP 响应正文。"
      },
      "solutionCode": "/* buf 已保存请求行；这里只记录请求行及首部 */\nfputs(buf, stdout);\nwhile (rio_readlineb(&rio, buf, MAXLINE) > 0) {\n    fputs(buf, stdout);\n    if (strcmp(buf, \"\\r\\n\") == 0)\n        break;\n}"
    },
    "explanation": "（1）在循环前执行 fputs(buf,stdout)，打印已经读到的请求行。\n（2）循环中每次读取成功后打印该行，再判断 strcmp(buf,\"\\r\\n\")==0 并退出。buf[0]==0 判断的是空字符串，读到 CRLF 空行时并不成立。\n（3）日志输出到服务器标准输出；网络响应另由服务器按照 HTTP 格式发送到连接描述符。把日志直接当作响应发给浏览器，会混淆两个输出用途。\n本题只处理首部，不把后续可能存在的请求正文当作更多首部。完整程序还需处理过长行、提前 EOF 和错误。",
    "tip": "先检查“当前 buf 里是哪一行”，再决定打印、覆盖或结束。",
    "source": "CSAPP 原书第 3 版（中文版）家庭作业 11.6，书页 678 / 所供 PDF 第 713 页；把完整 Tiny 修改缩小为日志打印与循环边界的改错题；stdout 是服务端日志，不是给浏览器的 HTTP 响应正文。",
    "code": "/* buf 目前保存已读到的请求行 */\nwhile (rio_readlineb(&rio, buf, MAXLINE) > 0) {\n    fputs(buf, stdout);\n    if (buf[0] == 0) break; /* 错误的结束条件 */\n}",
    "fields": [
      {
        "label": "（1）如何避免漏印已经读入 buf 的请求行？",
        "mode": "self",
        "answers": [
          "在进入循环、再次读取前执行 fputs(buf,stdout)。否则下一次读取会覆盖请求行。"
        ]
      },
      {
        "label": "（2）写出正确的首部结束判断。",
        "mode": "self",
        "answers": [
          "if (strcmp(buf,\"\\r\\n\")==0) break; 检测只有 CRLF 的空行。"
        ]
      },
      {
        "label": "（3）本题的 stdout 日志与发给浏览器的响应有什么区别？",
        "mode": "self",
        "answers": [
          "stdout 是服务器端的观察日志；给浏览器的响应应按 HTTP 格式发送到连接描述符，不能把日志当成响应正文。"
        ]
      }
    ]
  },
  {
    "id": "net-book-06",
    "type": "choice",
    "group": "HTTP 与 Tiny 静态服务",
    "prompt": "教材 11.7 要让 Tiny 能提供 MPG 视频文件。这里已给定媒体类型为 video/mpeg。若只是把磁盘上已有的 lesson.mpg 文件作为响应正文发送，下列方案正确的是（　）。",
    "textbookSelected": true,
    "classroom": true,
    "lesson": {
      "concept": "正文类型由 MIME 说明，静态/动态取决于服务器如何生成内容",
      "basics": "已有文件可以是文本、图片或视频；服务器直接取文件字节发送仍属于静态服务。Content-Type 告诉接收方怎样理解正文。",
      "review": [
        {
          "file": "课件PPT/11. 套接字.pdf",
          "number": 40,
          "title": "Web 内容",
          "focus": "不同内容用不同 MIME 类型。"
        },
        {
          "file": "课件PPT/11. 套接字.pdf",
          "number": 41,
          "title": "静态和动态内容",
          "focus": "按服务器生成方式分类。"
        },
        {
          "file": "课件PPT/11. 套接字.pdf",
          "number": 51,
          "title": "Tiny 静态服务",
          "focus": "头部类型与正文文件长度分别处理。"
        }
      ],
      "textbook": {
        "edition": "《深入理解计算机系统》原书第 3 版（中文版）",
        "exercise": "11.7",
        "kind": "家庭作业",
        "printedPage": 678,
        "pdfPage": 713,
        "task": "扩展 Tiny 支持 MPG 文件，并用真实浏览器检验服务。",
        "adaptation": "只练 PPT 范围内的 MIME 和静态文件服务；媒体类型已给出，不要求记忆额外格式，也不要求完成播放器兼容测试。"
      },
      "options": [
        "A：已有视频文件也可以直接提供静态服务。",
        "B：类型、内容来源与长度处理都符合题设。",
        "C：应使用与正文匹配的媒体类型。",
        "D：网络可发送任意字节，strlen 不适合任意二进制正文。"
      ]
    },
    "explanation": "答案：B。\n① 本题正文来自已有文件，按 PPT 的定义属于静态内容。视频画面会动，不代表服务器在动态生成正文。\n② Content-Type 使用题设给定的 video/mpeg，Content-Length 应按实际文件字节数确定。\n③ 不能把它一律标成 text/html，也不能用 strlen 计算可能包含零字节的二进制文件长度。真实浏览器能否播放还涉及编码等条件，原作业要求实际检验；本题仅完成其中的协议与文件发送判断。",
    "tip": "媒体在屏幕上会动，与服务器动态生成内容，是两个不同问题。",
    "source": "CSAPP 原书第 3 版（中文版）家庭作业 11.7，书页 678 / 所供 PDF 第 713 页；只练 PPT 范围内的 MIME 和静态文件服务；媒体类型已给出，不要求记忆额外格式，也不要求完成播放器兼容测试。",
    "choices": [
      "任何视频都必须通过 CGI 动态生成。",
      "按静态文件发送，设置 Content-Type: video/mpeg，并使用真实正文长度。",
      "把 Content-Type 固定成 text/html，浏览器总能自动纠正。",
      "用 strlen 确定视频长度，因为网络只能发送字符串。"
    ],
    "correct": 1
  },
  {
    "id": "net-book-07",
    "type": "long",
    "group": "HTTP 与 Tiny 静态服务",
    "prompt": "按教材 11.9 的思路，将 Tiny 的文件映射发送改成“分配缓冲区—读文件—写连接”。文件恰有 6 字节：41 00 42 43 44 45。srcfd 是文件描述符，connfd 是连接描述符，filesize=6。文件不变且所有调用成功，补全三个空。",
    "textbookSelected": true,
    "classroom": true,
    "codePractice": true,
    "lesson": {
      "concept": "先从文件读到内存，再把相同字节写到连接",
      "basics": "同一段缓冲区连接两次 I/O：rio_readn 的来源是文件，rio_writen 的去向是网络连接。二进制文件长度不由 NUL 决定。",
      "review": [
        {
          "file": "课件PPT/11. 套接字.pdf",
          "number": 51,
          "title": "Tiny 静态内容服务",
          "focus": "定位 mmap 与发送正文的代码段。"
        },
        {
          "file": "小肥鱼的ppt/08. 用户空间IO(3).pdf",
          "number": 19,
          "title": "rio_readn 的实现",
          "focus": "读取指定数量，EOF/错误另行处理。"
        }
      ],
      "textbook": {
        "edition": "《深入理解计算机系统》原书第 3 版（中文版）",
        "exercise": "11.9",
        "kind": "家庭作业",
        "printedPage": 679,
        "pdfPage": 714,
        "task": "用 malloc、rio_readn、rio_writen 替代 mmap 方式来提供静态内容。",
        "adaptation": "保留原题核心调用关系，给定非空短文件，拆成描述符方向和有效长度；省略 HTTP 头部，头部已正确声明 6 字节。"
      },
      "solutionCode": "/* 题设保证非空文件、分配和 I/O 成功，且 n==filesize */\nchar *buf = malloc(filesize);\nssize_t n = rio_readn(srcfd, buf, filesize);\nrio_writen(connfd, buf, (size_t)n);\nfree(buf);\nclose(srcfd);"
    },
    "explanation": "① srcfd；② connfd；③ 6（实际变量 n 也为 6）。\n第一步 malloc 得到能容纳文件的缓冲区，第二步从文件描述符读 filesize 字节；题设文件稳定且调用成功，因此 n=6。第三步向客户连接写回这 6 字节。\n第二字节 0x00 是文件内容，不能用 strlen(buf) 把正文截成 1 字节。\n原映射方式让 srcp 指向文件映射，本题改为显式把文件读入堆缓冲区；HTTP 正文应保持同样的 6 个字节。",
    "tip": "先给两个 fd 写标签：“从文件读”“向客户写”，再填写参数。",
    "source": "CSAPP 原书第 3 版（中文版）家庭作业 11.9，书页 679 / 所供 PDF 第 714 页；保留原题核心调用关系，给定非空短文件，拆成描述符方向和有效长度；省略 HTTP 头部，头部已正确声明 6 字节。",
    "code": "char *buf = malloc(filesize); /* 题设成功 */\nssize_t n = rio_readn(____①____, buf, filesize);\nrio_writen(____②____, buf, ____③____);\nfree(buf);\nclose(srcfd);",
    "fields": [
      {
        "label": "① 读取来源的变量名",
        "mode": "text",
        "answers": [
          "srcfd"
        ]
      },
      {
        "label": "② 发送目标的变量名",
        "mode": "text",
        "answers": [
          "connfd"
        ]
      },
      {
        "label": "③ 本题应发送的字节数",
        "mode": "number",
        "answers": [
          "6"
        ]
      },
      {
        "label": "（4）为什么不能把发送长度改成 strlen(buf)？",
        "mode": "self",
        "answers": [
          "文件含 0x00，strlen 在第二字节停止，只得到 1；应按实际文件数据长度 6 发送，而不是按字符串长度。"
        ]
      }
    ]
  },
  {
    "id": "net-book-08",
    "type": "long",
    "group": "HTTP 与 Tiny 静态服务",
    "prompt": "继续教材 11.9 的缓冲区版本。假定 malloc 与 rio_readn 均成功，n>0。下面先释放缓冲区，再发送正文，随后又用 munmap 清理。指出两处资源使用错误，并写出正确的收尾顺序。",
    "textbookSelected": true,
    "classroom": true,
    "codePractice": true,
    "lesson": {
      "concept": "资源由谁创建，决定用什么释放；先使用完，再释放",
      "basics": "malloc 得到的堆空间应配对 free。发送函数在执行期间仍要读取 buf 指向的数据，因此不能在发送前释放。",
      "review": [
        {
          "file": "课件PPT/11. 套接字.pdf",
          "number": 51,
          "title": "Tiny 静态内容服务",
          "focus": "对照原版文件描述符与映射的生命周期。"
        },
        {
          "file": "课件PPT/07. 动态内存分配.pdf",
          "number": 4,
          "title": "动态内存分配",
          "focus": "复习显式分配和释放的对象。"
        }
      ],
      "textbook": {
        "edition": "《深入理解计算机系统》原书第 3 版（中文版）",
        "exercise": "11.9",
        "kind": "家庭作业",
        "printedPage": 679,
        "pdfPage": 714,
        "task": "用堆缓冲区读写替代文件映射发送。",
        "adaptation": "从原题实现中拆出资源配对与使用顺序，明确设置错误供改正；不扩展内存分配器内部算法。"
      },
      "solutionCode": "/* 题设保证非空文件、内存分配和 I/O 成功 */\nchar *buf = malloc(filesize);\nssize_t n = rio_readn(srcfd, buf, filesize);\nclose(srcfd);\nrio_writen(connfd, buf, (size_t)n);\nfree(buf);"
    },
    "explanation": "（1）free(buf) 发生得太早。后面的 rio_writen 将访问已释放的存储，程序行为没有可靠保证；不能因为 buf 变量里还留着原地址就继续读它。\n（2）malloc 得到的空间应使用 free 释放，而不是 munmap。原版 mmap/munmap 的配对不能机械搬到 malloc 版本。\n正确顺序可以是：读取完成后 close(srcfd)，使用 buf 发送，最后 free(buf)。也可以发送后再 close 文件描述符；关键是每种资源清理一次，且在最后一次使用之后清理。\n网络连接 connfd 由外层服务流程管理，不把文件描述符的关闭和连接关闭混为一谈。",
    "tip": "用两行表记住：文件描述符 open/close，堆缓冲区 malloc/free。",
    "source": "CSAPP 原书第 3 版（中文版）家庭作业 11.9，书页 679 / 所供 PDF 第 714 页；从原题实现中拆出资源配对与使用顺序，明确设置错误供改正；不扩展内存分配器内部算法。",
    "code": "char *buf = malloc(filesize);\nssize_t n = rio_readn(srcfd, buf, filesize);\nfree(buf);\nrio_writen(connfd, buf, n);\nmunmap(buf, filesize);\nclose(srcfd);",
    "fields": [
      {
        "label": "（1）为什么第一次 free 不能放在这里？",
        "mode": "self",
        "answers": [
          "发送函数还要读取 buf 指向的数据，提前 free 会使后续发送访问已释放存储。"
        ]
      },
      {
        "label": "（2）这里为何不能沿用 munmap？",
        "mode": "self",
        "answers": [
          "buf 来自 malloc，应配对 free；munmap 用于解除映射，不是 malloc 的对应释放接口。"
        ]
      },
      {
        "label": "（3）给出一组正确的发送与释放顺序。",
        "mode": "self",
        "answers": [
          "rio_readn 完成后，可先 close(srcfd)，再 rio_writen(connfd,buf,n)，最后 free(buf)。也可发送后关闭 srcfd；保证先完成各资源的最后一次使用，再各释放一次。"
        ]
      }
    ]
  }
]);
})();
