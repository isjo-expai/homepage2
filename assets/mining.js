// A2 가상 점검 기록. 화면에서 승인이나 실제 설비 조작을 실행하지 않는다.
(() => {
  const root = document.getElementById('mining-demo')
  const find = selector => root.querySelector(selector)
  const times = [...root.querySelectorAll('.em-times button')]
  const stages = [...root.querySelectorAll('.em-status button')]
  const record = find('.em-record')
  const summary = find('.em-summary')
  const play = find('.em-play')
  const next = find('.em-next')
  const prev = find('.em-prev')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')

  const entries = [
    {
      source:'13:55 · 순회 기록', title:'설비에서 소음이 들립니다',
      note:'정비팀이 순회 중 소음을 확인했습니다. 현장 영상에는 베어링 부근의 고음이 남았습니다.',
      heading:'소음이 기록된 정기 점검', row:['관찰','베어링 부근에서 고음이 들림'],
      message:'같은 작업의 진동 기록을 살펴보세요.', action:'진동 보기'
    },
    {
      source:'14:00 이후 · 센서 기록', title:'주기적인 진동이 커집니다',
      note:'센서에 진동 증가가 나타납니다. 지시서의 첫 점검 항목은 벨트 장력입니다.',
      heading:'소음과 진동이 함께 나타난 날', row:['센서','14:00 이후 주기적 진동 증가'],
      message:'숙련자는 어디부터 점검했을까요?', action:'조치 보기'
    },
    {
      source:'14:02 · 작업 로그', title:'베어링을 먼저 점검합니다',
      note:'숙련자는 벨트 장력보다 베어링을 먼저 확인하고 그리스를 보충했습니다.',
      heading:'베어링을 먼저 점검한 기록', row:['조치','베어링 우선 점검 후 그리스 보충'],
      message:'점검 순서를 바꾼 이유는 아직 알 수 없습니다.', action:'재측정 보기'
    },
    {
      source:'14:20 · 후속 관찰', title:'재가동 후 진동을 다시 잽니다',
      note:'재측정 기록은 있지만 그리스 보충 효과는 확인되지 않았습니다.',
      heading:'베어링을 먼저 점검한 기록', row:['후속','14:20 재측정 · 보충 효과 미확인'],
      message:'이 기록을 Event 후보로 묶어 담당자에게 확인합니다.', action:'검토하기'
    },
    {
      source:'담당자 검토 · Event 후보', title:'왜 순서를 바꾸셨나요?',
      note:'센서 구간, 현장 영상과 작업 로그를 대조해 담당자의 판단 근거를 확인합니다.',
      heading:'담당자에게 확인할 사항',
      rows:[['판단','무엇을 보고 베어링부터 점검했나요?'],['결과','재측정에서 어떤 변화가 있었나요?']],
      message:'보충 효과는 미확인입니다. 판단 기능은 독립 검증과 승인이 필요합니다.', action:'승인 후 예시'
    },
    {
      source:'승인 후 재사용 예시 · 2호기', title:'이번에도 같은 징후가 있나요?',
      note:'이전 점검 기록을 근거로 묻습니다. 2호기의 현재 상태를 확인하고 조치를 정하는 사람은 담당자입니다.',
      heading:'Episode Brain에서 다시 찾은 경험',
      rows:[['근거','이전에는 베어링을 먼저 점검했습니다.'],['확인','2호기에도 같은 진동과 소음이 있나요?']],
      message:'승인을 가정한 예시입니다. 담당자의 판단과 후속 관찰은 새 경험으로 남습니다.', action:'처음부터'
    }
  ]

  // Relative synthetic trace only. No post-maintenance value is implied.
  const waves = [...root.querySelectorAll('.em-wave path')]
  const cuts = [0, 300, 400, 500]
  waves.forEach((path,i) => {
    let line = ''
    for(let x=cuts[i];x<=cuts[i+1];x++){
      const amplitude = x<=300 ? 9 : 29+11*Math.sin((x-300)/10)
      const y = 55 + amplitude*(Math.sin(x*.42)+.19*Math.sin(x*.91))
      line += (x===cuts[i]?'M':'L')+x+' '+y.toFixed(1)
    }
    path.setAttribute('d',line)
  })

  let current = 0
  let timer
  function stop(){
    clearTimeout(timer)
    timer = null
    play.innerHTML = '<span aria-hidden="true">▶</span> 자동 재생'
  }
  function render(index,auto=false){
    stop()
    current = index
    const item = entries[index]
    const time = Math.min(index,3)
    const stage = Math.max(0,index-3)
    const rows = item.rows || entries.slice(0,index+1).map(entry=>entry.row)
    root.style.setProperty('--em-point', (time*25+12.5)+'%')
    root.dataset.step = index+1
    root.style.setProperty('--em-trace-end', [13,46,62.5,62.5][time]+'%')
    find('.em-unknown').hidden = time!==3
    times.forEach((button,i)=>{
      button.classList.toggle('past',i<time)
      if(i===time && index<=3) button.setAttribute('aria-current','step')
      else button.removeAttribute('aria-current')
    })
    stages.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===stage)))
    find('.em-log b').textContent = item.source
    find('.em-log h3').textContent = item.title
    find('.em-log p').textContent = item.note
    summary.querySelector('h3').textContent = item.heading
    const lines = item.rows || entries.slice(0,4).map(entry=>entry.row)
    summary.querySelector('dl').replaceChildren(...lines.flatMap(([key,value],i)=>{
      const dt = document.createElement('dt'), dd = document.createElement('dd')
      dt.textContent = key
      if(i<rows.length) dd.textContent = value
      else {
        dd.textContent = times[i].querySelector('time').textContent+' 기록 대기'
        dd.className = 'em-waiting'
      }
      return [dt,dd]
    }))
    summary.querySelector('p').textContent = item.message
    prev.disabled = index===0
    next.textContent = item.action + (index===5?' ↺':' →')
    find('.em-count').textContent = (index+1)+' / '+entries.length
    find('.em-readout').textContent = [(index+1)+'단계',item.source,item.title,item.note,item.heading,...rows.flat(),item.message].join('  ')
    if(!reduced.matches){
      const reveal = stage ? summary : summary.querySelectorAll('dd')[time]
      for(const el of [record,reveal]){
        el.getAnimations().forEach(animation=>animation.cancel())
        el.animate([{opacity:.25,transform:'translateY(8px)'},{opacity:1,transform:'none'}],
          {duration:320,delay:el===record?0:140,fill:'backwards',easing:'ease-out'})
      }
    }
    // Playback ends at review. Reuse is a separate hypothetical example.
    if(auto && index<4){
      play.innerHTML = '<span aria-hidden="true">Ⅱ</span> 일시 정지'
      timer = setTimeout(()=>render(current+1,true),3800)
    }
  }
  function step(dir){
    if(current+dir<0 || current+dir>=entries.length) return false
    render(current+dir)
    return true
  }
  times.forEach((button,i)=>button.onclick=()=>render(i))
  stages.forEach((button,i)=>button.onclick=()=>render(i+3))
  prev.onclick = ()=>step(-1)
  next.onclick = ()=>render((current+1)%entries.length)
  play.onclick = ()=>timer ? stop() : render(current>=4?0:current,true)
  root.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey) return
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault()
      step(e.key==='ArrowRight'?1:-1)
    }
  })
  const panel = find('.em-console')
  let start, startedAt
  panel.addEventListener('touchstart',e=>{
    startedAt = e.timeStamp
    start = e.touches.length===1 ? e.touches[0] : null
  },{passive:true})
  panel.addEventListener('touchend',e=>{
    if(!start) return
    const dx = e.changedTouches[0].clientX-start.clientX
    const dy = e.changedTouches[0].clientY-start.clientY
    start = null
    if(Math.abs(dx)>48 && Math.abs(dx)>Math.abs(dy)*1.8){
      if(e.cancelable) e.preventDefault()
      step(dx<0?1:-1)
    }else if(e.cancelable && Math.hypot(dx,dy)<10 && e.timeStamp-startedAt<500){
      // A quick tap after a swipe can lose its compatibility click in Chrome.
      const button = e.target.closest('button')
      if(button){
        e.preventDefault()
        button.click()
      }
    }
  },{passive:false})
  panel.addEventListener('touchcancel',()=>{start=null},{passive:true})
  new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting) stop()
  }).observe(root)
  document.addEventListener('visibilitychange',()=>{if(document.hidden) stop()})
  reduced.addEventListener('change',stop)
  window.miningReplay = {step}
  render(0)
})()
