"use strict";
// 坐标到达 P 的刻度时，许可可能还未取得。越过刻度表示 P 已成功。
// 每帧依次为横纵进度、两把锁的持有者、共享值、当前事件。
function lockFigure(mode="same") {
  const start=[[0,0,'空闲','空闲',0,'两把锁都空闲，两个线程都需要碗和勺。'],[1.5,0,'主人','空闲',0,'主人 P(s₀) 成功，拿到碗。']];
 const paths=[start.concat([
 [1.5,1,'主人','空闲',0,'鲸鲸 P(s₀) 等碗，手里什么都没有。'],
 [2.5,1,'主人','主人',0,'主人 P(s₁) 成功，勺子仍然可用。'],
 [3.5,1,'主人','主人',1,'主人执行 cnt++。'],
 [4.5,1,'空闲','主人',1,'主人 V(s₀) 先放碗，鲸鲸可以继续了。'],
 [4.5,1.5,'鲸鲸','主人',1,'鲸鲸拿到碗。此刻两人各拿一件。'],
 [4.5,2,'鲸鲸','主人',1,'鲸鲸 P(s₁) 等勺。主人下一步是放勺。'],
 [5.5,2,'鲸鲸','空闲',1,'主人 V(s₁) 放勺，本轮结束。'],
 [5.5,2.5,'鲸鲸','鲸鲸',1,'鲸鲸拿到勺。'],
 [5.5,3.5,'鲸鲸','鲸鲸',2,'鲸鲸执行 cnt++。'],
 [5.5,4.5,'鲸鲸','空闲',2,'鲸鲸 V(s₁) 先放勺。'],
 [5.5,5.5,'空闲','空闲',2,'鲸鲸 V(s₀) 放碗。两人都完成了这一轮。']
 ]),start.concat([
 [1.5,1.5,'主人','鲸鲸',0,'鲸鲸先 P(s₁)，拿到勺。两人接下来都要拿另一件。'],
 [2,1.5,'主人','鲸鲸',0,'主人 P(s₁) 等勺，仍拿着碗。'],
 [2,2,'主人','鲸鲸',0,'死锁！鲸鲸 P(s₀) 等碗，主人等勺，谁也走不到 V。']
 ])];
  const route = [
    [1.5,1,'主人','空闲',0,'X · T0 已持有碗。T1 到达 P(s₁)，还没有拿到勺。'],
    [2.5,1,'主人','主人',0,'经过 B · T0 先拿到勺，T1 只能等待。'],
    [3.5,1,'主人','主人',1,'T0 执行 cnt++，两把锁仍在手中。'],
    [4.5,1,'空闲','主人',1,'T0 放下碗。T1 在等勺，仍不能进入。'],
    [5.5,1,'空闲','空闲',1,'经过 C · T0 放下勺，T1 可以继续。'],
    [5.5,1.5,'空闲','鲸鲸',1,'T1 完成 P(s₁)，拿到勺。'],
    [5.5,2.5,'鲸鲸','鲸鲸',1,'T1 拿到碗。此时 T0 已经做完。'],
    [5.5,3.5,'鲸鲸','鲸鲸',2,'T1 执行 cnt++。'],
    [5.5,4.5,'鲸鲸','空闲',2,'T1 先放勺。'],
    [5.5,5.5,'空闲','空闲',2,'Z · T1 放碗。反序有死锁风险，这次调度仍能完成。']
  ];
  const modes={same:paths[0],opposite:paths[1],route};
  const question=mode==="question";
  const box=document.createElement("section");
  box.className="lock-figure"+(question?" lock-prompt":"");
  box.innerHTML=`
    <div class="lock-modes" role="group" aria-label="选择执行轨迹">
      <button data-mode="same">同序拿锁</button>
      <button data-mode="opposite">反序 · 死锁</button>
      <button data-mode="route">反序 · 从 X 到 Z</button>
    </div>
    <div class="lock-key"><span>s₀ 禁止区</span><span>s₁ 禁止区</span></div>
    <svg role="img"></svg>
    <div class="lock-live" aria-live="polite">
      <div class="lock-holders"></div><p></p>
    </div>
    <div class="lock-steps">
      <button class="secondary">上一步</button><span></span><button class="primary">下一步</button>
    </div>`;
  const svg=box.querySelector("svg");
  const [prev,next]=box.querySelectorAll(".lock-steps button");
  let step=0;
  function draw() {
    const marked=question||mode==="route",reverse=mode!=="same";
    const path=question?[route[0]]:modes[mode];
    const [a,b,c,d,e,f]=path[step],end=step===path.length-1;
    const xs=["P(s₀)","P(s₁)","cnt++","V(s₀)","V(s₁)"];
    const ys=reverse?[xs[1],xs[0],xs[2],xs[4],xs[3]]:[xs[0],xs[1],xs[2],xs[4],xs[3]];
    // 保持文字像素大小不变，只缩放坐标。窄屏下仍能读到每次 P、V。
    const x=t=>18+14*t, y=t=>83-13*t;
    const text=(u,v,s,anchor="middle",cls="")=>`<text x="${u}%" y="${v}%" text-anchor="${anchor}" class="${cls}">${s}</text>`;
    const line=(u,v,p,q,cls="")=>`<line x1="${u}%" y1="${v}%" x2="${p}%" y2="${q}%" class="${cls}"/>`;
    const zone=(i,j,k,l,r)=>`<rect x="${x(i)}%" y="${y(l)}%" width="${x(j)-x(i)}%" height="${y(k)-y(l)}%" class="zone${r}"/>`;
    let s=zone(1,4,reverse?2:1,5,0)+zone(2,5,reverse?1:2,4,1);
    if(reverse)s+=zone(1,2,1,2,2);
    box.querySelector(".lock-key").innerHTML="<span>s₀ 禁止区</span><span>s₁ 禁止区</span>"+(reverse&&!question?"<span>死锁区</span>":"");
    s+=line(18,83,99,83)+line(18,83,18,8);
    s+=text(1,5,question?"↑ T1":"↑ T1 鲸鲸","start")+text(99,98,question?"T0 →":"T0 主人 →","end");
    for(let i=1;i<=5;i++){
      s+=line(x(i),83,x(i),84)+text(x(i),90,xs[i-1]);
      s+=line(17,y(i),18,y(i))+text(16,y(i)+1.3,ys[i-1],"end");
    }
    if(marked){
      for(const [u,v,label] of [[1,1,"A"],[1.5,1,"X"],[2,1,"B"],[5,1,"C"],[1,2,"E"],[1,5,"D"],[5.5,5.5,"Z"]]){
        if(label!=="X")s+='<circle class="stop" cx="'+x(u)+'%" cy="'+y(v)+'%" r="3"/>';
        s+=text(x(u)-(u===1?3:0),y(v)+(v===1?6:v===5.5?-2.5:1),label,"middle","waypoint");
      }
    }
    if(!question) for(let i=1;i<=step;i++){
      const [u,v]=path[i-1],[p,q]=path[i];
      s+=line(x(u),y(v),x(p),y(q),"trail");
    }
    s+=`<circle cx="${x(a)}%" cy="${y(b)}%" r="5" class="${question||end&&mode==='opposite'?'stop':''}"/>`;
    svg.innerHTML=s;
    svg.setAttribute("aria-label","进度图。横轴 T0 依次 "+xs.join("、")+"。纵轴 T1 依次 "+ys.join("、")+
      (marked?"。A 在两线程第一次申请处，X 在 A 与 B 之间，B 位于 T0 第二次申请处，C 位于 T0 最后归还处。E、D 沿 A 上方依次为 T1 第二次申请、最后归还处。Z 在右上角。":""));
    if(question)return;
    box.querySelectorAll("[data-mode]").forEach(el=>el.setAttribute("aria-pressed",String(el.dataset.mode===mode)));
    box.querySelector(".lock-holders").textContent="碗 s₀ · "+c+"　勺 s₁ · "+d+"　cnt = "+e;
    box.querySelector(".lock-live p").textContent=f;
    prev.disabled=step===0;
    next.textContent=end?"再看一遍":"下一步";
    box.querySelector(".lock-steps span").textContent=step+" / "+(path.length-1);
  }
  if(question){
    for(const el of box.querySelectorAll(".lock-modes,.lock-live,.lock-steps"))el.remove();
  }else{
    for(const el of box.querySelectorAll("[data-mode]"))el.onclick=()=>{mode=el.dataset.mode;step=0;draw();};
    prev.onclick=()=>{step=Math.max(0,step-1);draw();};
    next.onclick=()=>{step=(step+1)%modes[mode].length;draw();};
  }
  draw();
  return box;
}
