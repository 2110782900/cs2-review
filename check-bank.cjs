// 维护题库后，在站点目录运行 node check-bank.cjs。只使用 Node 标准库。
"use strict";
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const context = vm.createContext({});
const read = name => fs.readFileSync(path.join(__dirname,name),"utf8");
const scripts = [...read("index.html").matchAll(/<script src="([^"]+)"><\/script>/g)].map(match=>match[1].split("?")[0]);
for(const name of scripts) {
  const compiled = new vm.Script(read(name), {filename:name});
  if(name !== "app.js") compiled.runInContext(context);
}
const {topics,fieldMatches} = vm.runInContext("({topics,fieldMatches})",context);
const ids = new Set();
const numbers = new Set();
const types = ["choice","fill","long"];
const hasText = value => typeof value === "string" && value.trim().length > 0;
for(const topic of topics) {
  assert(!numbers.has(topic.number),"专题编号重复："+topic.number);
  numbers.add(topic.number);
  const counts = {choice:0,fill:0,long:0};
  const groups = new Map(topic.groups.map(g=>[g,0]));
  for(const q of topic.questions) {
    const id = q.id;
    assert(hasText(id) && !ids.has(id),"题号为空或重复："+id);
    ids.add(id);
    assert([q.prompt,q.explanation,q.source].every(hasText),id+" 题干、解析或出处缺失");
    assert(hasText(q.tip),id+" 缺少逐题易错提醒 tip");
    if(["ecf","vm","io","net","conc"].includes(topic.id)) assert(q.lesson,id+" 缺少逐题知识回顾");
    if(q.lesson) {
      assert(hasText(q.lesson.concept) && hasText(q.lesson.basics),id+" 知识回顾缺失");
      assert(q.lesson.review.length>0 && q.lesson.review.every(p=>Number.isInteger(p.number) && p.number>0 && hasText(p.file) && hasText(p.title) && hasText(p.focus)),id+" 课件定位不完整");
      if(q.type==="choice")assert(Array.isArray(q.lesson.options) && q.lesson.options.length===q.choices.length && q.lesson.options.every(hasText),id+" 选项辨析缺失");
      if(q.lesson.solutionCode)assert(hasText(q.lesson.solutionCode),id+" 参考代码为空");
      if(q.lesson.trace) {
        const trace=q.lesson.trace;
        assert(hasText(trace.title) && trace.columns.length>0 && trace.columns.every(hasText),id+" 分步表格表头不完整");
        assert(trace.frames.length>=2 && trace.frames.every(s=>hasText(s.label) && hasText(s.note) && s.rows.length && s.rows.every(row=>row.length===trace.columns.length && row.every(hasText))),id+" 分步状态不完整");
      }
    }
    if(q.codePractice)assert(q.classroom && hasText(q.code) && q.type==="long",id+" 代码练习配置不一致");
    if(q.textbookSelected) {
      const b=q.lesson?.textbook;
      assert(b && [b.edition,b.exercise,b.kind,b.task,b.adaptation].every(hasText),id+" 教材题源或改编说明缺失");
      assert(Number.isInteger(b.printedPage) && b.printedPage>0 && Number.isInteger(b.pdfPage) && b.pdfPage>0,id+" 教材页码缺失");
    }
    if(q.examSelected) {
      const s=q.examSource;
      assert(s && [s.document,s.kind,s.question,s.adaptation].every(hasText),id+" 题单来源或整理说明缺失");
      assert(Number.isInteger(s.page) && s.page>0,id+" 原资料页序缺失");
      assert(q.lesson && q.lesson.review.length,id+" 选编题缺少课件定位");
    }
    assert(groups.has(q.group),id+" 知识点未在 groups 中登记");
    groups.set(q.group, groups.get(q.group)+1);
    assert(types.includes(q.type),id+" 题型不支持");
    if(q.tables) {
      assert(hasText(q.context),id+" 缺少查表条件");
      for(const t of q.tables) {
        assert(hasText(t.title) && t.columns.every(hasText),id+" 查表标题或列名缺失");
        assert(t.rows.length && t.rows.every(row=>row.length===t.columns.length && row.every(hasText)),id+" 查表数据与表头不匹配");
      }
    }
    counts[q.type]++;
    if(q.type === "choice") {
      assert(q.choices.length>=2 && q.choices.every(hasText),id+" 选项不完整");
      const keys=Array.isArray(q.correct)?q.correct:[q.correct];
      assert(keys.length && new Set(keys).size===keys.length && keys.every(i=>Number.isInteger(i) && i>=0 && i<q.choices.length),id+" 答案索引越界或重复");
    } else {
      assert(q.fields.length>0,id+" 缺少小问");
      for(const f of q.fields) {
        assert(hasText(f.label) && ["text","hex","number","self"].includes(f.mode),id+" 小问配置异常");
        assert(f.answers.length>0 && f.answers.every(a=>String(a).trim()),id+" 缺少答案");
        if(f.mode!=="self") {
          for(const answer of f.answers) assert(fieldMatches(f,answer),id+" 参考答案未通过判分："+answer);
          assert(!fieldMatches(f,""),id+" 接受空白作答");
        }
      }
    }
  }
  for(const [group,count] of groups) assert(count>=3,topic.title+"的「"+group+"」不足 3 道题");
  for(const type of types) assert(counts[type]>=3,topic.title+"的 "+type+" 不足 3 道题");
  console.log(topic.number,topic.title,topic.questions.length+" 题",counts);
}
console.log("校验通过："+topics.length+" 个专题，"+ids.size+" 个独立题号。");
// 作业题原号有缺口，答题卡与深链接依赖它们的顺序。
for(const [id,expected] of Object.entries({
  ecf:[1,2,3,4,5,6,7,8,9,10,12],vm:[3,4,5,6,7,8,9,10,11,12],io:[1,2,3,4,5,6,7,8,9,10]
})){
  const questions=topics.find(t=>t.id===id).questions.filter(q=>q.homeworkNo);
  assert.deepEqual(Array.from(questions,q=>q.homeworkNo),expected,id+" 作业原号不符");
  for(const q of questions)assert.equal(q.id,id+"-zhs-"+String(q.homeworkNo).padStart(2,"0"));
}
const vmHomework=topics.find(t=>t.id==="vm").questions.filter(q=>q.homeworkNo);
assert.equal(vmHomework.find(q=>q.homeworkNo===10).correct.join(","),"0,3");
assert.equal(vmHomework.find(q=>q.homeworkNo===11).correct.join(","),"0,1,2");
const lookup=vmHomework.find(q=>q.homeworkNo===12);
assert.equal(lookup.fields.length,16);
const [tlb,pt,cache]=lookup.tables;
const va=0x36a, vpn=va>>6, offset=va&63;
const hit=tlb.rows[vpn&3].slice(1).map(s=>s.split(" / ")).find(([tag,,v])=>v==="1" && parseInt(tag,16)===(vpn>>2));
const ppn=parseInt(hit[1],16), pa=(ppn<<6)|offset, ci=(pa>>2)&15, co=pa&3;
assert.equal(pt.rows[vpn][1],hit[1]);
const row=cache.rows[ci];
assert.equal(row[2],"1");
assert.equal(parseInt(row[1],16),pa>>6);
[8,6,6,6,vpn,offset,vpn&3,vpn>>2,"命中",ppn,pa,pa>>6,ci,co,"命中",row[3+co]+row[4+co]].forEach((value,i)=>{
  assert(fieldMatches(lookup.fields[i],value.toString(16)),"虚拟内存第 12 题第 "+(i+1)+" 空不符");
});
const concurrent=topics.find(t=>t.id==="conc").questions;
const hw=concurrent.filter(q=>q.concHomework);
const review=concurrent.filter(q=>q.concReview);
assert.equal(hw.map(q=>q.concHomework).join(","),"1,2,3,4,5,6,7,8,9,10");
assert.equal(review.map(q=>q.concReview).join(","),"1,2,3,3,4");
assert(hw[3].lockMap && hw[3].lockDemo==="route" && review[3].lockDemo==="opposite");
assert(hw.every(q=>q.type==="choice" && q.lesson?.options.length===4));
assert(review.every(q=>q.type==="long" && q.lesson?.review[0].number===(q.concReview<3?60:61)));
const codeReferences=[
  [7,15,"Close(connfd)"],[7,18,"Close(connfd)"],[8,6,"msgs"],[8,17,"myid"],
  [9,3,"slots"],[9,4,"mutex"],[9,6,"mutex"],[9,7,"items"],[9,12,"items"],[9,13,"mutex"]
];
for(const [no,line,token] of codeReferences){
  assert(hw[no-1].code.split("\n")[line-1].includes(token),"并发作业第 "+no+" 题第 "+line+" 行与选项不符");
}
const archivedIds=new Set();
for(const topic of topics) {
  for(const q of topic.archivedQuestions || []) {
    assert(!ids.has(q.id) && !archivedIds.has(q.id),"历史题号冲突："+q.id);
    archivedIds.add(q.id);
  }
  for(const q of topic.questions)if(q.previousId)assert((topic.archivedQuestions || []).some(old=>old.id===q.previousId),q.id+" 旧版题位不存在");
}
