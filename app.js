"use strict"
const $ = selector => document.querySelector(selector)
const $$ = selector => [...document.querySelectorAll(selector)]
const icon = name => `<svg class="icon" aria-hidden="true"><use href="#icon-${name}"/></svg>`
const link = (url,label) => `<a href="${url}" target="_blank" rel="noopener">${label}</a>`
const here = new URL(location.href)
let lang = here.searchParams.get("lang")==="zh" ? "zh" : "en"
const T = pair => pair[lang==="zh" ? 1 : 0]
const t = (en,zh) => T([en,zh])
const dialog=$("#modal"), detail=$("#detail")
const clock = {preview:null,lab:null}
let preview = 0, time = 5, budget = 3, policy = "latest", question = 0
let activeDetail = null, opener = null
function frame(i,attrs="",extra=""){
  const x = [0.4,50,99.6][i%3], y= i<3 ? 0.7 : 99.3
  return `<button aria-label="${t('Frame','画面')} ${i+1}. ${T(scenes[i])}" class="frame" style="--x:${x}%;--y:${y}%" ${attrs}>${extra}</button>`
}
function renderContent(){
  document.documentElement.lang=lang
  $$("[data-en]").forEach(el=>el.textContent=el.dataset[lang])
  $$(".bio p").forEach(p=>p.hidden=p.lang!==lang)
  $("#cv").href=window.embeddedCV?.[lang] || "assets/cv/Zhizhi-Yu-"+lang+".pdf"
  $("#menu").ariaLabel=t("Menu","导航菜单")
  $("#preview-time").ariaLabel=t("Preview frame","预览画面")
  $(".close").ariaLabel=t("Close","关闭")
  $("#interests").innerHTML=interests.map(x=>`<article><h3>${T(x.title)}</h3><p>${T(x.body)}</p></article>`).join("")
  $("#papers").innerHTML=papers.map(p=>{
    const url=p.url || "https://doi.org/"+p.doi
    const who=p.authors.map(a=>a==="Zhizhi Yu"?`<strong>${a}</strong>`:a).join(", ")
    return `<article><div class="venue">${p.short}<small>${p.year}</small></div>
      <div><h3>${link(url,p.title)}</h3><p>${who}</p>
      <div class="paper-links">${link(url,t("Paper","论文")+" "+icon("up"))}
      ${p.pdf?link(p.pdf,"PDF "+icon("up")):""}
      <button class="text-btn" data-open="${p.slug}">BibTeX ${icon("copy")}</button></div></div></article>`
  }).join("")
  $("#repos").innerHTML=projects.map(p=>`<article><h3>${link("https://github.com/Valdemar-Yu/"+p.path,icon("github")+p.name+icon("up"))}</h3><p>${T(p.body)}</p></article>`).join("")
  $("#essays").innerHTML=notes.map(n=>`<button class="note-link" data-open="${n.slug}"><span>${T(n.tag)}</span>${T(n.title)} ${icon("right")}</button>`).join("")
  renderPreview()
  updateNav()
}
function slider(id,n,max){
  const el=$("#"+id)
  el.value=n
  el.style.setProperty("--pc",(n/(max||1))*100+"%")
  el.setAttribute("aria-valuetext",t("Frame "+(n+1)+" of "+(max+1),"第 "+(n+1)+" 帧，共 "+(max+1)+" 帧"))
}
function playButton(scope){
  const el=$("#"+scope+"-play")
  if(!el)return
  el.ariaLabel=clock[scope]?t("Pause","暂停"):t("Play","播放")
  el.innerHTML=icon(clock[scope]?"pause":"play")
}
function stop(scope){
  clearInterval(clock[scope])
  clock[scope]=null
  playButton(scope)
}
function togglePlay(scope){
  if(clock[scope])return stop(scope)
  const getTime=()=>scope==="preview"?preview:time
  const goTo=i=>{
    if(scope==="preview"){preview=i;renderPreview()}
    else{time=i;updateLab()}
  }
  if(getTime()===5) goTo(0)
  clock[scope]=setInterval(()=>{
    goTo(Math.min(5,getTime()+1))
    if(getTime()===5)stop(scope)
  },1150)
  playButton(scope)
  if(scope==="preview")renderPreview()
}
function renderPreview(){
  // A still overview at rest, a chronological strip during playback.
  const start=Math.max(0,Math.min(preview-1,3))
  const ids=preview===0&&!clock.preview?[0,2,5]:[start,start+1,start+2]
  $("#strip").innerHTML=ids.map(i=>frame(i,`data-open="lab" data-at="${i}"`,`<small class="time">00:0${i}</small>`)).join("")
  if(preview || clock.preview) $$("#strip .frame")[preview-start].classList.add("playing")
  slider("preview-time",preview,5)
  $("#preview-counter").textContent="0"+(preview+1)+" / 06"
  playButton("preview")
}
$("#preview-play").onclick=()=>togglePlay("preview")
$("#preview-time").oninput=e=>{stop("preview");preview=+e.target.value;renderPreview()}

function lab(){
  detail.innerHTML=`
    <div class="kicker">${icon("flask")}${t("Interactive playground","交互实验室")}</div>
    <h2 id="modal-title">${t("What does a video model forget?","视频模型会忘记什么？")}</h2>
    <p class="lab-desc">${t("Choose how many frames to keep, then compare two ways of filling those slots.","选一个记忆容量，看看两种策略分别留下了哪些画面。")}</p>
    <div class="lab-grid">
      <div>
        <div id="live"></div>
        <div class="film-control">
          <button id="lab-play" class="play" aria-label="Play">${icon("play")}</button>
          <input type="range" id="lab-time" aria-label="${t("Frame","画面")}" min="0" max="5">
          <span class="counter" id="lab-counter"></span>
        </div>
      </div>
      <div class="settings">
        <label for="budget" class="label">${t("Memory budget","记忆容量")}<output id="amount"></output></label>
        <input type="range" id="budget" min="1" max="6" step="1" value="${budget}">
        <div class="label">${t("Memory policy","保留策略")}</div>
        <div class="segmented">
          <button data-policy="latest">${t("Recent only","只留最近帧")}</button>
          <button data-policy="anchor">${t("Keep first + recent","首帧 + 最近帧")}</button>
        </div>
        <label for="ask" class="label">${t("Test question","测试问题")}</label>
        <select id="ask">${questions.map((q,i)=>`<option value="${i}">${T(q.text)}</option>`).join("")}</select>
        <div id="answer" aria-live="polite"></div>
      </div>
    </div>
    <div class="label">${t("Memory timeline","记忆时间轴")}<span class="legend">${t("Highlighted frames are kept","高亮表示已保留")}</span></div>
    <div id="timeline"></div>
    <div class="lab-end"><p>${t("Illustrated simulation. Answers depend on visible clues in the retained frames. No model inference or benchmark scores.","插画模拟。答案取决于保留帧是否含有对应线索，不涉及模型推理或论文实测数据。")}</p>
    <button class="text-btn" id="reset">${t("Reset","重置")}</button></div>`
  $("#lab-play").onclick=()=>togglePlay("lab")
  $("#lab-time").oninput=e=>{stop("lab");time=+e.target.value;updateLab()}
  $("#budget").oninput=e=>{budget=+e.target.value;updateLab()}
  $("#ask").onchange=e=>{question=+e.target.value;updateLab()}
  $$("[data-policy]").forEach(b=>b.onclick=()=>{policy=b.dataset.policy;updateLab()})
  $("#reset").onclick=()=>{stop("lab");budget=3;time=5;policy="latest";question=0;updateLab()}
  updateLab()
}
function updateLab(){
  if(dialog.open && activeDetail==="lab"){
    // Each state links directly to the same evidence, including on GitHub project pages.
    const state=new URLSearchParams({frame:time+1,slots:budget,policy,question:question+1})
    history.replaceState(null,"","#lab?"+state)
  }
  const seen=Array.from({length:time+1},(_,i)=>i)
  const slots=policy==="latest" ? seen.slice(-budget) : budget===1 ? [0] : [0,...seen.slice(1).slice(-(budget-1))]
  const q=questions[question], retained=q.evidence.filter(i=>slots.includes(i))
  $("#live").innerHTML=frame(time,'tabindex="-1" disabled',`<span class="time">${T(scenes[time])}</span>`)
  $("#lab-counter").textContent="0"+(time+1)+" / 06"
  $("#amount").textContent=budget+t(budget===1?" frame":" frames"," 帧")
  $("#budget").value=budget
  $("#budget").style.setProperty("--pc",(budget-1)*20+"%")
  $("#ask").value=question
  slider("lab-time",time,5)
  playButton("lab")
  $$("[data-policy]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.policy===policy))
  let answer,why
  if(retained.length){
    answer=T(q.answer)
    why=t("Evidence in frame ","证据在第 ")+retained.map(x=>x+1).join(t(" and ","、"))+t("."," 帧。")
  }else if(time<Math.min(...q.evidence)){
    answer=t("Too early to tell.","还没有看到线索。")
    why=t("Continue the sequence.","请继续播放。")
  }else{
    answer=t("The evidence is gone.","线索已丢失。")
    why=question===0?t("Neither frame with the yarn is in memory.","保留的帧里找不到毛线球。"):t("Frame "+(q.evidence[0]+1)+" is missing from memory.","第 "+(q.evidence[0]+1)+" 帧已被丢弃。")
  }
  $("#answer").innerHTML=`<strong>${answer}</strong><br>${why}`
  $("#timeline").innerHTML=scenes.map((s,i)=>frame(i,`data-step="${i}"`,`<span class="time">0${i+1}</span>`)).join("")
  $$("#timeline .frame").forEach((el,i)=>{
    const state=slots.includes(i)?"kept":i>time?"future":"lost"
    el.classList.add(state)
    el.ariaLabel+=" "+({kept:t("Kept","保留"),lost:t("Forgotten","丢弃"),future:t("Future","尚未到达")})[state]
    if(i===time)el.setAttribute("aria-current","step")
    el.onclick=()=>{stop("lab");time=i;updateLab();$$("#timeline button")[i].focus({preventScroll:true})}
  })
}
function bibtex(p){
  const authors=p.authors.map(a=>a.split(" ").reverse().join(", ")).join(" and ")
  const info={title:"{"+p.title+"}",author:authors,journal:p.journal,booktitle:p.booktitle,year:p.year,volume:p.volume,number:p.number,pages:p.pages,doi:p.doi}
  return "@"+(p.journal?"article":"inproceedings")+"{"+p.slug+",\n"+Object.entries(info).filter(([,v])=>v).map(([k,v])=>"  "+k+" = {"+v+"}").join(",\n")+"\n}"
}
async function copyText(text,button){
  try{
    await navigator.clipboard.writeText(text)
    button.textContent=t("Copied","已复制")
    setTimeout(()=>{button.innerHTML=icon("copy")+" "+t("Copy BibTeX","复制 BibTeX")},1900)
  }catch{
    const r=document.createRange()
    r.selectNodeContents($("pre"))
    window.getSelection().removeAllRanges()
    window.getSelection().addRange(r)
    button.textContent=t("Selected. Press ⌘/Ctrl + C","已选中，请按 ⌘/Ctrl + C")
  }
}
function show(id){
  stop("preview")
  const paper=papers.find(p=>p.slug===id), note=notes.find(n=>n.slug===id)
  if(id==="lab")lab()
  else if(paper){
    detail.innerHTML=`<div class="kicker">${paper.short} · ${paper.year}</div><h2 id="modal-title">BibTeX</h2><pre></pre><button class="cta" id="copy">${icon("copy")} ${t("Copy BibTeX","复制 BibTeX")}</button>`
    $("pre").textContent=bibtex(paper)
    $("#copy").onclick=e=>copyText(bibtex(paper),e.currentTarget)
  }else if(note){
    detail.innerHTML=`<div class="kicker">${T(note.tag)}</div><h2 id="modal-title">${T(note.title)}</h2>
    <div class="prose">${note.paragraphs.map(p=>"<p>"+T(p)+"</p>").join("")}</div>`
  }else return
  activeDetail=id
  dialog.classList.toggle("experiment",id==="lab")
  dialog.showModal()
  dialog.scrollTop=0
}
function route(){
  const [hash,query]=location.hash.slice(1).split("?")
  if(hash==="lab" && query){
    const params=new URLSearchParams(query)
    const integer=(name,fallback,max)=>{
      const n=Number(params.get(name))
      return Number.isInteger(n)&&n>0&&n<=max?n:fallback
    }
    time=integer("frame",6,6)-1
    budget=integer("slots",3,6)
    policy=params.get("policy")==="anchor"?"anchor":"latest"
    question=integer("question",1,questions.length)-1
  }
  if(hash==="lab"||papers.some(p=>p.slug===hash)||notes.some(n=>n.slug===hash)){show(hash)}
  else if(dialog.open)dialog.close()
}
document.addEventListener("click",e=>{
  const button=e.target.closest("[data-open]")
  if(!button)return
  opener=button
  time=button.dataset.at===undefined?5:Number(button.dataset.at)
  if(location.hash==="#"+button.dataset.open)show(button.dataset.open)
  else if(button.dataset.open==="lab"){
    location.hash="lab?"+new URLSearchParams({frame:time+1,slots:budget,policy,question:question+1})
  }else location.hash=button.dataset.open
})
dialog.addEventListener("close",()=>{
  stop("lab")
  if(location.hash.split("?")[0]==="#"+activeDetail){
    const origin=opener?.closest("section")?.id
    history.replaceState(null,"",origin?"#"+origin:location.href.split("#")[0])
  }
  opener?.focus({preventScroll:true})
  opener=null
  activeDetail=null
  detail.replaceChildren()
})
$(".close").onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
window.addEventListener("hashchange",()=>{route();updateNav()})
$("#lang").onclick=()=>{
  lang=lang==="en"?"zh":"en"
  const u=new URL(location.href)
  u.searchParams.set("lang",lang)
  try{history.replaceState(null,"",u)}catch{}
  renderContent()
  menu(false)
}
function menu(open){
  $("header").classList.toggle("expanded",open)
  $("#menu").setAttribute("aria-expanded",open)
  $("#menu").innerHTML=icon(open?"close":"menu")
}
$("#menu").onclick=()=>menu($("#menu").getAttribute("aria-expanded")!=="true")
document.addEventListener("click",e=>{if(!e.composedPath().includes($("#menu")) && $("header").classList.contains("expanded"))menu(false)})
document.addEventListener("keydown",e=>{if(e.key==="Escape")menu(false)})
function updateNav(){
  const sections=$$("main>section")
  const dest=location.hash.slice(1)
  const bottom=window.scrollY+innerHeight>=document.documentElement.scrollHeight-4
  const current=bottom ? (dest==="projects"&&$("#projects").getBoundingClientRect().top>=75?"projects":"notes") :
    (sections.filter(s=>s.getBoundingClientRect().top<=130).pop()||sections[0]).id
  $$("nav a").forEach(a=>{
    a.classList.toggle("active",a.hash==="#"+current)
    if(a.hash==="#"+current)a.setAttribute("aria-current","location")
    else a.removeAttribute("aria-current")
  })
}
window.addEventListener("scroll",updateNav,{passive:true})
document.addEventListener("visibilitychange",()=>{if(document.hidden){stop("preview");stop("lab")}})
renderContent()
route()
