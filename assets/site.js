'use strict'
const $=(s,p=document)=>p.querySelector(s)
const all=(s,p=document)=>[...p.querySelectorAll(s)]
const pref=matchMedia('(prefers-reduced-motion: reduce)')
let plain=false
try{plain=sessionStorage.getItem('expai-plain')==='1'}catch{}
const reduce=pref.matches||plain
const toggle=$('#toggle'),menu=$('#menu')
function showMenu(on){
  menu.classList.toggle('open',on)
  toggle.setAttribute('aria-expanded',on)
  toggle.setAttribute('aria-label',on?'메뉴 닫기':'메뉴 열기')
}
toggle.onclick=()=>showMenu(!menu.classList.contains('open'))
document.addEventListener('click',e=>{if(!toggle.contains(e.target))showMenu(false)})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&menu.classList.contains('open')){showMenu(false);toggle.focus()}
})
document.addEventListener('focusin',e=>{if(!$('header').contains(e.target))showMenu(false)})
async function news(){
  const el=$('#news')
  try{
    const r=await fetch('content/news.json',{cache:'no-cache'})
    if(!r.ok)throw Error()
    const data=(await r.json()).items.filter(i=>i.publish===true&&i.title&&i.outlet&&/^https:\/\//.test(i.url)&&/^\d{4}-\d{2}-\d{2}$/.test(i.date)).sort((a,b)=>b.date.localeCompare(a.date))
    if($('#count'))$('#count').textContent='전체 '+data.length+'건'
    el.replaceChildren(...data.slice(0,Number(el.dataset.limit)||data.length).map(i=>{
      const a=document.createElement('a')
      a.href=i.url
      a.target='_blank'
      a.rel='noopener noreferrer'
      a.innerHTML='<time></time><span></span><b></b><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>'
      $('time',a).dateTime=i.date
      $('time',a).textContent=i.date.replaceAll('-','.')
      $('span',a).textContent=i.outlet
      $('b',a).textContent=i.title
      a.setAttribute('aria-description','원문 보기, 새 창')
      return a
    }))
    if(!data.length)el.textContent='새 소식을 준비하고 있습니다.'
  }catch{
    el.innerHTML='언론 보도를 불러오지 못했습니다. <button class="link">다시 시도</button>'
    $('button',el).onclick=news
  }
}
news()
const sections=all('main>section')
if(sections.length){
  const normal=$('#normal')
  normal.hidden=pref.matches
  normal.textContent=plain?'섹션 전환 켜기':'일반 스크롤로 보기'
  normal.onclick=()=>{try{sessionStorage.setItem('expai-plain',plain?'0':'1');location.reload()}catch{document.documentElement.classList.remove('snap','motion')}}
  pref.addEventListener('change',()=>location.reload())
  const html=document.documentElement
  html.classList.toggle('motion',!reduce)
  const rail=$('#rail')
  const names=['홈','현장의 문제','플랫폼','제품 시연','도입 사례','벤치마크','성과와 특허','거점','언론 보도','문의']
  const number=document.createElement('b')
  number.setAttribute('aria-hidden','true')
  rail.append(number)
  const dots=sections.map((s,i)=>{
    const a=document.createElement('a')
    a.href='#'+s.id
    a.title=names[i]
    a.setAttribute('aria-label',(i+1)+' '+names[i])
    const h=$('h1,h2',s)
    h.id='title-'+s.id
    s.setAttribute('aria-labelledby',h.id)
    rail.append(a)
    return a
  })
  const total=document.createElement('span')
  total.textContent=sections.length
  total.setAttribute('aria-hidden','true')
  rail.append(total)
  if(matchMedia('(max-width:1050px)').matches&&!location.hash){
    const nearby=new IntersectionObserver(es=>{
      es.forEach(e=>{
        if(e.isIntersecting){e.target.classList.add('laid-out');nearby.unobserve(e.target)}
      })
    },{rootMargin:'250px'})
    sections.forEach(s=>nearby.observe(s))
    document.addEventListener('click',e=>{
      if(e.target.closest('a[href^="#"]'))html.classList.remove('lazy')
    },true)
    addEventListener('hashchange',()=>html.classList.remove('lazy'))
  }else html.classList.remove('lazy')
  const desktop=matchMedia('(min-width:1051px) and (pointer:fine)')
  let active=-1,busy=false,lock=0
  function update(){
    busy=false
    let i=0
    while(scrollY>0&&i+1<sections.length&&sections[i+1].getBoundingClientRect().top<innerHeight*.36)i++
    if(i===active)return
    active=i
    const id=sections[i].id
    number.textContent=String(i+1).padStart(2,'0')
    sections[i].classList.add('entered')
    dots.forEach((d,k)=>k===i?d.setAttribute('aria-current','location'):d.removeAttribute('aria-current'))
    all('#menu a').forEach(a=>a.classList.toggle('active',a.hash==='#'+(id==='locations'?'growth':id)||(id==='press'&&!a.hash)))
  }
  function schedule(){if(!busy){busy=true;requestAnimationFrame(update)}}
  schedule()
  addEventListener('scroll',schedule,{passive:true})
  addEventListener('resize',schedule)
  new ResizeObserver(schedule).observe($('#main'))
  const oldHashes={'reflex-live':'products','cortex-live':'products','cs-live':'products',rc:'products',ami:'locations',mining:'brain',why:'brain',film:'bench'}
  const hash=location.hash.slice(1)
  if(oldHashes[hash])document.getElementById(oldHashes[hash]).scrollIntoView({behavior:'instant'})
  if(!reduce){
    addEventListener('touchstart',()=>html.classList.add('snap'),{once:true,passive:true})
    function jump(e,dy){
      if(!desktop.matches||!dy||e.defaultPrevented||e.metaKey||e.altKey||e.ctrlKey||$('dialog[open]')||menu.classList.contains('open'))return
      if(e.target.closest?.('input,textarea,select,video,[contenteditable=true]'))return
      if(e.key===' '&&e.target.closest?.('a,button'))return
      if(performance.now()<lock){e.preventDefault();return}
      const box=sections[active].getBoundingClientRect()
      if(dy>0?box.bottom>innerHeight+5:box.top< -5)return
      const target=sections[active+Math.sign(dy)]
      if(!target)return
      e.preventDefault()
      lock=performance.now()+740
      target.scrollIntoView({behavior:'smooth'})
    }
    addEventListener('wheel',e=>{
      if(e.shiftKey||Math.abs(e.deltaY)<Math.abs(e.deltaX))return
      if(!e.deltaMode&&Math.abs(e.deltaY)<5){if(performance.now()<lock)e.preventDefault();return}
      jump(e,e.deltaY)
    },{passive:false})
    addEventListener('keydown',e=>jump(e,{ArrowDown:1,ArrowUp:-1,PageDown:1,PageUp:-1,' ':e.shiftKey?-1:1}[e.key]))
    document.addEventListener('click',e=>{
      const a=e.target.closest('a[href^="#"]')
      if(!a||e.metaKey||e.ctrlKey||e.shiftKey||a.classList.contains('skip'))return
      const target=document.getElementById(a.hash.slice(1))
      if(!target)return
      e.preventDefault()
      if(location.hash!==a.hash)history.pushState(null,'',a.hash)
      target.setAttribute('tabindex','-1')
      target.focus({preventScroll:true})
      target.scrollIntoView({behavior:'smooth'})
    })
  }
  all('[data-detail]').forEach(b=>b.onclick=()=>{
    const dialog=document.getElementById(b.dataset.detail)
    dialog.showModal()
    $('.reading',dialog).scrollTop=0
  })
  const viewer=$('#viewer'),video=$('video',viewer)
  const films={
    bench:['작업 이력 분석 방식 비교','media/bench_compare.mp4',[[0,'비교 조건'],[5,'온톨로지'],[10,'언어모델'],[15,'Episode Brain'],[20,'기능 비교']]],
    overview:['ExpertX 업무별 시연','assets/overview.mp4',[[0,'공장기술'],[6,'공장관리'],[12,'CS 정비']]]
  }
  all('[data-film]').forEach(b=>b.onclick=()=>{
    const [name,src,chapters]=films[b.dataset.film]
    $('#movie').textContent=name
    video.src=src
    video.setAttribute('aria-label',name)
    $('.chapters').replaceChildren(...chapters.map(([t,caption])=>{
      const a=document.createElement('button')
      a.textContent=caption
      a.onclick=()=>{video.currentTime=t;video.play().catch(()=>{})}
      return a
    }))
    video.ontimeupdate=()=>all('.chapters button').forEach((a,i)=>a.classList.toggle('active',video.currentTime>=chapters[i][0]&&video.currentTime<(chapters[i+1]?.[0]??Infinity)))
    viewer.showModal()
    video.play().catch(()=>{})
  })
  viewer.onclose=()=>{video.pause();video.removeAttribute('src');video.load()}
  all('dialog').forEach(d=>{
    $('.close',d).onclick=()=>d.close()
    d.onclick=e=>{if(e.target===d&&e.target.getBoundingClientRect().top>e.clientY)d.close()}
  })
  $('#consult').onclick=()=>$('#mail').showModal()
  $('#mail form').onsubmit=e=>{
    e.preventDefault()
    const form=new FormData(e.target)
    location.href='mailto:exp-ai@exp-ai.io?subject='+encodeURIComponent('ExpertX 도입 상담 요청')+'&body='+encodeURIComponent([form.get('who'),form.get('email'),'',form.get('question')].join('\n'))
  }
}