'use strict';
/* ===== utilities ===== */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)]
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
const motionPref=matchMedia('(prefers-reduced-motion: reduce)')
let reduced=motionPref.matches||sessionStorage.getItem('expai-scroll')==='normal'
const nav=$('#nav'), burger=$('.burger')
function setMenu(on){
  nav.classList.toggle('open',on)
  burger.setAttribute('aria-expanded',on)
  burger.setAttribute('aria-label',on?'메뉴 닫기':'메뉴 열기')
}
burger.onclick=()=>setMenu(!nav.classList.contains('open'))
document.addEventListener('click',e=>{if(!e.target.closest('.burger'))setMenu(false)})
document.addEventListener('focusin',e=>{if(!nav.contains(e.target))setMenu(false)})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&nav.classList.contains('open')){setMenu(false);burger.focus()}
})
const sections=$$('main>section')
if(sections.length){
  document.documentElement.classList.toggle('motion',!reduced)
  const normal=$('#normal')
  normal.textContent=reduced?'섹션 전환 켜기':'일반 스크롤로 보기'
  normal.setAttribute('aria-pressed',reduced)
  if(motionPref.matches)normal.hidden=true
  normal.onclick=()=>{sessionStorage.setItem('expai-scroll',reduced?'snap':'normal');location.reload()}
  motionPref.addEventListener('change',()=>location.reload())
  setupStory()
  setupFilms()
  setupHero()
  const loadDemo=new IntersectionObserver(entries=>entries.forEach(e=>{
    if(e.isIntersecting){loadDemo.unobserve(e.target);setupDemo(e.target)}
  }),{rootMargin:'600px'})
  $$('.lab').forEach(el=>loadDemo.observe(el))
  const nearby=new IntersectionObserver(entries=>entries.forEach(e=>{
    if(!e.isIntersecting)return
    nearby.unobserve(e.target)
    e.target.classList.add('measured')
  }),{rootMargin:'220px'})
  sections.forEach(s=>nearby.observe(s))
  if(location.hash){
    // Land on a deep link before enabling smooth in-page navigation.
    document.documentElement.style.scrollBehavior='auto'
    sections.forEach(s=>s.classList.add('measured'))
    addEventListener('load',()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
      document.documentElement.style.scrollBehavior=''
    })),{once:true})
  }
  document.addEventListener('click',e=>{
    if(e.target.closest('a[href^="#"]')) sections.forEach(s=>s.classList.add('measured'))
  })
  const clips=new IntersectionObserver(entries=>entries.forEach(e=>{
    const v=e.target
    if(e.isIntersecting){
      if(!v.src){v.poster=v.dataset.poster;v.src=v.dataset.src}
      if(!reduced)v.play().catch(()=>{})
    }else v.pause()
  }))
  $$('video[data-poster]').forEach(v=>clips.observe(v))

  const story=document.createElement('script')
  story.src='assets/story.js'
  const startStory=()=>{if(!story.isConnected)document.head.append(story)}
  if(location.hash||innerWidth>1024)startStory()
  else {
    addEventListener('scroll',startStory,{once:true,passive:true})
    addEventListener('focusin',startStory,{once:true})
    addEventListener('load',()=>setTimeout(startStory,1350),{once:true})
  }
}
function setupStory(){
  const side=$('#sidenav'), pbar=$('#pbar')
  const names=['홈','현장의 문제','Episode Brain','Episode Mining','AMI','에이전트','공장기술','공장관리','정비 상담','도입 사례','벤치마크','영상','차별점','성과와 도입','거점과 MOU','언론 보도','문의']
  const number=n=>String(n).padStart(2,'0')
  const mark=document.createElement('b')
  mark.setAttribute('aria-hidden','true')
  side.append(mark)
  const dots=sections.map((s,i)=>{
    s.setAttribute('aria-labelledby',s.querySelector('h1,h2').id='heading-'+s.id)
    const a=document.createElement('a')
    a.href='#'+s.id
    a.innerHTML='<span>'+number(i+1)+' · '+names[i]+'</span>'
    side.append(a)
    return a
  })
  const total=document.createElement('small')
  total.textContent=number(sections.length)
  side.append(total)
  let cur=-1,lock=0,queued=false
  const desktop=matchMedia('(min-width:1025px) and (pointer:fine)')
  addEventListener('touchstart',()=>document.documentElement.classList.add('scrolling'),{once:true,passive:true})
  function sync(){
    queued=false
    const y=scrollY+innerHeight*.41
    let k=0
    while(k+1<sections.length&&sections[k+1].offsetTop<=y)k++
    nav.classList.toggle('sc',scrollY>22)
    pbar.style.transform='scaleX('+clamp(scrollY/(document.documentElement.scrollHeight-innerHeight),0,1)+')'
    if(k!==cur){
      cur=k
      const s=sections[k], dark=s.classList.contains('dark')
      mark.textContent=number(k+1)
      side.classList.toggle('dk',dark)
      window.__bgTheme?.(dark?1:0)
      dots.forEach((a,i)=>i===k?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'))
      sections.forEach(t=>t.classList.toggle('current',t===s))
      const group=({ 'cs-live':'reflex-live','cortex-live':'reflex-live',mining:'brain',growth:'locations',why:'locations' })[s.id]||s.id
      $$('#menu a').forEach(a=>a.classList.toggle('on',a.hash==='#'+group))
    }
    if(!reduced&&desktop.matches){
      const s=sections[k], v=clamp((s.offsetTop-scrollY)/innerHeight,-1,1)
      s.style.setProperty('--shift',(v*30).toFixed(1)+'px')
    }
  }
  if(scrollY)sync();else{cur=0;mark.textContent='01';dots[0].setAttribute('aria-current','location');sections[0].classList.add('current')}
  addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(sync)}},{passive:true})
  addEventListener('resize',sync)
  // Article rows arrive asynchronously and can shift the last two section boundaries.
  new ResizeObserver(()=>{
    if(scrollY&&!queued){queued=true;requestAnimationFrame(sync)}
  }).observe($('#news'))
  if(reduced)return
  function jump(e,dy){
    if(!desktop.matches||document.querySelector('dialog[open]')||e.ctrlKey||e.metaKey||e.altKey||!dy)return
    if(e.target.closest?.('input,textarea,select,video,[contenteditable=true],#menu'))return
    if(e.type==='keydown'&&e.target.closest?.('a,button,[role=tab]')&&e.key===' ')return
    const inner=e.target.closest?.('.rf-right,.cx-chat,.cx-left,.chap,.bn-stage')
    if(inner&&(dy>0?inner.scrollTop+inner.clientHeight<inner.scrollHeight-3:inner.scrollTop>3))return
    const now=performance.now()
    if(now<lock){e.preventDefault();return}
    const s=sections[cur], rect=s.getBoundingClientRect()
    if(dy>0?rect.bottom>innerHeight+5:rect.top< -5&&!(cur===sections.length-1&&scrollY+innerHeight>=document.documentElement.scrollHeight-3))return
    const next=sections[cur+Math.sign(dy)]
    if(!next)return
    e.preventDefault()
    lock=now+760
    scrollTo({top:next.offsetTop,behavior:'smooth'})
  }
  addEventListener('wheel',e=>{
    if(Math.abs(e.deltaX)>Math.abs(e.deltaY)||e.shiftKey)return
    if(Math.abs(e.deltaY)<6&&!e.deltaMode){if(performance.now()<lock)e.preventDefault();return}
    jump(e,e.deltaY)
  },{passive:false})
  addEventListener('keydown',e=>{
    if(e.defaultPrevented)return
    jump(e,{ArrowDown:1,PageDown:1,' ':e.shiftKey?-1:1,ArrowUp:-1,PageUp:-1}[e.key])
  })
}
function setupHero(){
  const v=$('#experience'), toggle=$('.pause')
  let pause=reduced||!!navigator.connection?.saveData, visible=false,ready=false
  const tick=()=>{
    toggle.textContent=pause?'▶':'Ⅱ'
    toggle.setAttribute('aria-label',pause?'배경 영상 재생':'배경 영상 일시정지')
    if(pause||!visible||!ready||document.hidden||$('dialog[open]')){v.pause();return}
    if(!v.src)v.src=innerWidth<=760?'assets/experience-sm.mp4':v.dataset.src
    v.play().catch(()=>{if(visible&&!document.hidden&&v.paused){toggle.textContent='▶';pause=true;toggle.setAttribute('aria-label','배경 영상 재생')}})
  }
  toggle.onclick=()=>{pause=!pause;ready=true;tick()}
  v.onplaying=()=>v.classList.add('playing')
  v.ontimeupdate=()=>{
    const phase=v.currentTime<2.9||v.currentTime>7.6?0:v.currentTime<5?1:2
    $('.cue b').textContent='0'+(phase+1)
    $('.cue span').textContent=['전문가의 판단','현장의 기록','Agent의 근거'][phase]
    $('.cue i').style.setProperty('--time',v.currentTime/9)
    $('.hv').dataset.phase=phase
  }
  const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;tick()})
  io.observe(v)
  document.addEventListener('visibilitychange',tick)
  new MutationObserver(tick).observe(document.body,{attributes:true,subtree:true,attributeFilter:['open']})
  window.addEventListener('load',()=>setTimeout(()=>{ready=true;tick()},1500),{once:true})
}
const films={
  intro:['ExpertX 소개','assets/overview.mp4',[[0,'소개'],[6,'현장의 판단'],[12,'Episode Brain'],[18,'공장기술'],[24,'공장관리'],[30,'CS'],[36,'마무리']]],
  benchmark:['실제 서비스 비교','media/bench_compare.mp4',[[0,'비교 조건'],[12,'P사식 온톨로지'],[35,'최상위 LLM'],[53,'EXPAI'],[78,'비교표']]],
  concept:['현장 맥락과 답변 근거','assets/comparison.mp4',[[0,'작업 이력'],[6,'온톨로지'],[12,'언어모델'],[18,'Episode Brain'],[24,'조건']]]
}
function setupFilms(){
  const modal=$('#viewer'),video=$('#viewer video')
  $$('dialog').forEach(d=>{
    $('.close',d).onclick=()=>d.close()
    d.addEventListener('click',e=>{if(e.target===d)d.close()})
  })
  $$('[data-film]').forEach(b=>b.onclick=()=>{
    const [name,src,chapters]=films[b.dataset.film]
    $('#film-name').textContent=name
    video.src=src
    video.setAttribute('aria-label',name)
    $('.chapters').replaceChildren(...chapters.map(([t,label])=>{
      const a=document.createElement('button')
      a.textContent=Math.floor(t/60)+':'+String(t%60).padStart(2,'0')+' '+label
      a.onclick=()=>{video.currentTime=t;video.play().catch(()=>{})}
      return a
    }))
    video.ontimeupdate=()=>$$('.chapters button').forEach((a,i)=>a.classList.toggle('active',video.currentTime>=chapters[i][0]&&video.currentTime<(chapters[i+1]?.[0]??Infinity)))
    modal.showModal()
    video.play().catch(()=>{})
  })
  modal.onclose=()=>{video.pause();video.removeAttribute('src');video.load()}
}
function openEmail(kind){$('#em-kind').textContent=kind||'문의하기';$('#mail').showModal();$('#em-name').focus()}
function closeEmail(){$('#mail').close()}
function sendEmail(e){
  e.preventDefault()
  const subject='[EXPAI '+$('#em-kind').textContent+'] '+$('#em-name').value
  const body='회신 주소 '+$('#em-mail').value+'\n\n'+$('#em-body').value
  location.href='mailto:exp-ai@exp-ai.io?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body)
}

function setupDemo(el){
  const root=q=>el.querySelector(q),idx=Number(el.dataset.demo)
  const data=[
    ['설비 신호 추이','조립 셀','토크 변동','DETECT','사이클 신호가 범위를 벗어났습니다','설비의 반복 동작 중 토크가 평소보다 높습니다. 정지 여부는 담당자가 판단합니다.','비슷한 신호를 보인 정비 이력','과거 정비에서 같은 동작 구간의 진동을 확인했습니다. 당시 기록과 현재 파형을 비교합니다.','체결부부터 점검을 제안합니다','정상 범위와 다른 구간이 이전 정비 기록의 이탈 구간과 겹칩니다. 원인 후보와 점검 항목을 검토하세요.','점검 계획을 승인할까요?','담당자가 점검 범위를 확인하면 조치와 그 근거를 보고서에 남깁니다.','설비 신호 · 작업 기록','체결부 점검 후 신호 안정','점검 계획 승인 · 보고서 기록'],
    ['공정별 재공 추이','생산 관리','검사 대기','BRIEF','검사 대기 물량이 늘었습니다','생산계획을 따라가지 못하는 공정이 있습니다. 납기 위험이 있는 작업의 이력을 확인합니다.','검사 인원을 조정했던 날','비슷한 재공 증가가 있었던 날의 작업 기록에서 검사 대기가 길어진 이유를 찾았습니다.','계획 대비 달성률은 76.1%입니다','실적 913개를 계획 1,200개로 나눈 값입니다. 설비 온도는 기록이 없어 추가 자료가 필요합니다.','검사 인원 조정을 승인할까요?','생산 담당자의 의견과 교대 기록을 확인합니다. 변경 후 같은 지연이 반복되는지도 확인합니다.','MES 완료 보고 · 생산계획','검사 인원 조정 후 대기 해소','생산 계획 변경 승인 · 의견 기록'],
    ['정비 상담 · 시동 신호','정비 상담','시동 지연','ASK','“시동이 걸리지 않아요”','시동이 지연됐다는 문의입니다. 계기판의 경고등과 오류 표시가 있었는지 먼저 확인합니다.','비슷한 증상의 정비 사례','경고등이 켜지지 않은 사례에서 과거 정비 담당자가 확인한 항목을 찾았습니다.','확인된 작업 순서를 제안합니다','정비 이력과 검증된 안내서에 공통으로 남은 점검 항목입니다. 기록이 없는 증상은 추가 자료를 요청합니다.','정비 안내를 승인할까요?','담당자가 고객의 증상과 가이드가 맞는지 확인하고 상담 기록과 교육 사례에 반영합니다.','정비 이력 · 검증된 작업 안내서','전원 연결 상태 확인 후 정상 시동','정비 안내 승인 · 교육 사례 기록']
  ][idx]
  const canvas=root('canvas'),c=canvas.getContext('2d'),steps=[...el.querySelectorAll('.steps-live button')]
  const auto=root('.autoplay'),sign=root('.sign'),alt=root('.alternate')
  let k=0,t=0,elapsed=0,run=!reduced,shown=false,active=false,approved=false,raf=0,last=0
  canvas.setAttribute('aria-label',data[0]+'에서 평소 범위를 벗어난 구간을 강조한 합성 데이터')
  root('.plot-label b').textContent=data[0]
  function render(){
    steps.forEach((b,i)=>{b.setAttribute('aria-pressed',i===k);b.classList.toggle('done',i<k||approved)})
    auto.textContent=run?'Ⅱ　일시정지':'▶　자동 재생'
    root('.console').dataset.stage=k
    root('.live-status').textContent=approved?'승인 완료':['이상 감지','유사 사례 검색','근거 확인','승인 대기'][k]
    root('.eyebrow').textContent='0'+(k+1)+'　/　'+[data[3],'EPISODE SEARCH','EVIDENCE','HUMAN REVIEW'][k]
    root('h3').textContent=approved?data[14]:data[4+k*2]
    root('.detail').textContent=approved?'검토 결과가 예시 기록에 남았습니다. 실제 설비나 업무 시스템으로 전송되지 않습니다.':data[5+k*2]
    root('.trace').innerHTML='<span>관찰 대상<b>'+data[1]+'</b></span><span>이상 징후<b>'+data[2]+'</b></span><span>확인 상태<b>'+['탐지','검색','검증',approved?'승인':'검토'][k]+'</b></span>'
    const rows=[
      ['관찰 기록',data[12]],
      ['EP-00'+(idx+1),data[13]],
      ['확인 근거',data[12]],
      ['담당자 검토',approved?'승인 완료':data[13]]
    ]
    root('.evidence').innerHTML=rows.slice(k>1?1:0,k+1).slice(-2).map(([a,b])=>'<div><b>'+a+'</b><span>'+b+'</span></div>').join('')
    sign.hidden=k!==3
    sign.textContent=approved?'처음부터 다시 보기':'예시 승인하기　✓'
    const result=root('.result')
    result.classList.remove('arrive')
    if(!reduced)requestAnimationFrame(()=>result.classList.add('arrive'))
    draw()
  }
  function draw(){
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h)return
    const d=Math.min(devicePixelRatio,2)
    if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
    c.setTransform(d,0,0,d,0,0)
    c.clearRect(0,0,w,h)
    const band=c.createLinearGradient(0,0,w,0)
    band.addColorStop(0,'#408cfa0c');band.addColorStop(1,'#409afe33')
    c.fillStyle=band;c.fillRect(0,h*.43,w,h*.36)
    c.lineWidth=1;c.strokeStyle='#6c97c226'
    c.beginPath()
    for(let j=1;j<9;j++){c.moveTo(w*j/9,0);c.lineTo(w*j/9,h)}
    for(let j=1;j<6;j++){c.moveTo(0,h*j/6);c.lineTo(w,h*j/6)}
    c.stroke()
    let peakX=.79-.27*Math.min(1,t/11)
    const range=(x)=>Math.exp(-(((x-peakX)/.047)**2))
    function level(x,offset){
      const u=x*9+t*.46+offset
      const wave=[Math.sin(6*u)*.088+Math.sin(17*u)*.025,Math.sin(u*2)*.06+Math.cos(6*u)*.035,Math.sin(3*u)*.085+.028*Math.cos(20*u)][idx]
      return h*(.61+wave+.018*Math.sin(54*u)-range(x)*.41)
    }
    c.fillStyle='#fa6c7e1c';c.fillRect((peakX-.054)*w,0,.108*w,h)
    for(const prev of (k?[1,0]:[0])){
      c.beginPath()
      for(let i=0;i<=w;i+=2)c.lineTo(i,level(i/w,prev*.32))
      const g=c.createLinearGradient(0,0,w,0)
      for(const [x,color] of [[0,'#4792ff'],[peakX-.06,'#50dcff'],[peakX-.035,'#ff707f'],[peakX+.035,'#ff707f'],[peakX+.06,'#50dcff'],[1,'#5cb8ff']])g.addColorStop(x,color)
      c.setLineDash(prev?[4,5]:[]);c.lineWidth=prev?1.5:2.3;c.strokeStyle=prev?'#b29affac':g;c.stroke()
    }
    c.setLineDash([]);c.beginPath();c.arc(w*peakX,level(peakX,0),5,0,Math.PI*2);c.fillStyle='#ff7b87';c.fill()
    c.lineWidth=5;c.strokeStyle='#ff7b8744';c.stroke()
  }
  function step(i){k=i;elapsed=0;approved=false;render()}
  function tick(now){
    if(!active||!run||document.hidden||$('dialog[open]')){raf=0;last=0;return}
    raf=requestAnimationFrame(tick)
    if(last&&now-last<42)return
    const dt=last?Math.min((now-last)/1000,.1):0
    last=now;t=(t+dt)%16;elapsed+=dt
    if(elapsed>=(k===3?5:3.55)){if(k===3)t=0;step((k+1)%4)}
    draw()
  }
  function resume(){if(!raf&&active&&run)raf=requestAnimationFrame(tick)}
  function change(i){run=false;step(i)}
  steps.forEach((b,i)=>b.onclick=()=>change(i))
  auto.onclick=()=>{run=!run;approved=false;render();resume()}
  sign.onclick=()=>{run=false;if(approved){t=0;step(0);steps[0].focus()}else{approved=true;render()}}
  if(alt){
    const label=alt.textContent,original=root('.original-demo')
    alt.onclick=()=>{
      shown=!shown
      original.hidden=!shown
      root('.console').hidden=shown;auto.hidden=shown
      alt.textContent=shown?'단계별 시연으로 ↩':label
      if(shown)window.dispatchEvent(new Event('resize'))
    }
  }
  new ResizeObserver(draw).observe(canvas)
  new IntersectionObserver(([e])=>{active=e.isIntersecting;resume()},{threshold:.16}).observe(root('.console'))
  document.addEventListener('visibilitychange',resume)
  $$('dialog').forEach(d=>d.addEventListener('close',resume))
  render()
}

async function showNews() {
  const list = $('#news');
  try {
    const response = await fetch('content/news.json', {cache:'no-cache'});
    if (!response.ok) throw new Error();
    const {items} = await response.json();
    const articles = items.filter(item => item?.publish === true &&
      [item.title, item.outlet, item.url].every(value => typeof value === 'string' && value.trim()) &&
      /^\d{4}-\d{2}-\d{2}$/.test(item.date) && /^https:\/\//i.test(item.url))
      .sort((a,b) => b.date.localeCompare(a.date));
    const count = $('#article-count');
    if (count) count.textContent = articles.length + '건';
    if (!articles.length) {
      list.innerHTML = '<p>새 소식을 준비하고 있습니다.</p>';
      return;
    }
    const limit = Number(list.dataset.limit) || articles.length;
    list.replaceChildren(...articles.slice(0, limit).map(item => {
      const link = document.createElement('a');
      link.href = item.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.innerHTML = '<time></time><span></span><b></b><i aria-hidden="true">↗</i><span class="sr">원문 보기 (새 창)</span>';
      const time = link.querySelector('time');
      time.dateTime = item.date;
      time.textContent = item.date.replaceAll('-', '.');
      link.querySelector('span').textContent = item.outlet;
      link.querySelector('b').textContent = item.title;
      return link;
    }));
  } catch {
    list.innerHTML = '<p>언론 보도를 불러오지 못했습니다. <button type="button" class="text-link">다시 시도</button></p>';
    list.querySelector('button').onclick = showNews;
  }
}
showNews();
