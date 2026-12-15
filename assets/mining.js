// 포장 외관 검사 가상 사례. 시간과 조작 내역은 예시이며 실제 설비에 연결되지 않는다.
(() => {
  const root = document.getElementById('mining-demo')
  const find = selector => root.querySelector(selector)
  const rail = find('.em-times')
  const times = [...rail.querySelectorAll('button')]
  const stages = [...root.querySelectorAll('.em-status button')]
  const sources = [...root.querySelectorAll('.em-source')]
  const play = find('.em-play')
  const next = find('.em-next')
  const prev = find('.em-prev')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const compact = matchMedia('(max-width: 760px)')
  const entries = [
    {
      label:'Routine · 평소 작업',title:'정해진 순서로 검사합니다',
      note:'작업지시서와 검사 시작 기록이 같은 시간축에 놓입니다.',
      rows:[['기준','포장 외관 확인 후 기록'],['작업','09:10 검사 시작']],
      message:'어떤 장면에서 평소와 다른 판단이 나올까요?',active:[0,1,3],action:'관찰 보기'
    },
    {
      label:'Event · 관찰',title:'줄무늬가 눈에 띕니다',
      note:'숙련자가 본 장면과 같은 시각에 남은 알람과 작업 로그를 함께 살핍니다.',
      rows:[['영상','포장 표면의 줄무늬'],['알람','외관 확인 요청']],
      message:'줄무늬만으로 불량 여부를 확정할 수 없습니다.',active:[0,2,3],action:'조치 보기'
    },
    {
      label:'Event · 판단과 조치',title:'숙련자가 재검사를 선택합니다',
      note:'조작 화면에 남은 선택과 검사 로그를 현장 영상에 연결합니다.',
      rows:[['관찰','09:11 줄무늬 확인'],['조작','09:12 HMI에서 재검사 선택']],
      message:'숙련자가 본 장면과 선택한 조치가 연결됐습니다.',active:[0,2,3],action:'기록 묶기'
    },
    {
      label:'Event · 경험 후보',title:'한 건의 후보 Episode',
      note:'영상부터 조치보고서까지 한 사건으로 묶습니다.',
      rows:[['관찰','포장 표면의 줄무늬'],['조치','숙련자가 재검사를 선택'],['결과','재검사 결과 미확인']],
      message:'담당자의 검토가 필요한 후보입니다.',active:[0,1,2,3,4],action:'검토하기'
    },
    {
      label:'담당자 검토',title:'어떤 단서를 보셨나요?',
      note:'담당자가 원래 기록을 대조하고 판단의 근거와 후속 결과를 확인합니다.',
      rows:[['근거','어떤 모양을 보고 재검사를 택했나요?'],['결과','재검사 결과가 기록됐나요?']],
      message:'결과는 미확인입니다. 판단 기능은 독립 검증과 승인이 필요합니다.',active:[0,4],action:'승인 후 예시'
    },
    {
      label:'Episode Brain · 승인 후 예시',title:'다음 검사에서 다시 묻습니다',
      note:'검증과 승인을 가정한 예시입니다. 이전 기록을 다음 판단의 근거로 제시합니다.',
      rows:[['이전','줄무늬를 보고 재검사 선택'],['현재','이번에도 같은 무늬가 보이나요?']],
      message:'실제 재검사 여부는 현장 담당자가 결정합니다.',active:[1,3,4],action:'처음부터'
    }
  ]
  const events = [
    ['09:10','검사','외관 검사 시작'],
    ['09:11','관찰','줄무늬 확인'],
    ['09:12','조작','재검사 선택'],
    ['09:13','기록','조치보고서 작성']
  ]
  const table = find('.em-events tbody')
  const links = find('.em-bundle')
  const paths = sources.map(()=>{
    const path = document.createElementNS(links.namespaceURI,'path')
    path.setAttribute('pathLength','1')
    links.append(path)
    return path
  })
  // Only the reserved gutter carries the connections. Mobile routes down to the dossier.
  function connect(){
    const w=links.clientWidth, h=links.clientHeight
    if(!w||!h) return
    const end=compact.matches ? h : h/2
    const positions=sources.map(row=>row.offsetTop+row.offsetHeight/2)
    paths.forEach((path,i)=>{
      const y=positions[i]
      path.setAttribute('d',compact.matches
        ? 'M0 '+y+' Q'+w*.65+' '+y+' '+w*.65+' '+(y+10)+' V'+(h-9)+' Q'+w*.65+' '+h+' 0 '+h
        : 'M0 '+y+' C'+w*.57+' '+y+' '+w*.43+' '+end+' '+w+' '+end)
    })
  }
  const resize=new ResizeObserver(connect)
  resize.observe(find('.em-feed'))
  sources.forEach(row=>resize.observe(row))
  compact.addEventListener('change',connect)
  let current=0,timer,typingTimer
  const animations=[]
  function animate(el,frames,options){
    animations.push(el.animate(frames,options))
  }
  function stop(){
    clearTimeout(timer)
    timer=null
    play.innerHTML='<span aria-hidden="true">▶</span> 자동 재생'
  }
  function writeNote(text){
    const el=find('.em-note-line')
    clearTimeout(typingTimer)
    el.setAttribute('aria-label',text)
    if(reduced.matches||!root.matches('.in-view')){
      el.textContent=text
      return
    }
    const stride=compact.matches ? 4 : 2
    let i=0
    function tick(){
      i+=stride
      el.textContent=text.slice(0,i)
      if(i<text.length) typingTimer=setTimeout(tick,24)
    }
    tick()
  }
  function render(index,auto=false){
    stop()
    for(const animation of animations)animation.cancel()
    animations.length=0
    current=index
    const item=entries[index], time=Math.min(index,3), stage=Math.max(0,index-3)
    rail.style.setProperty('--em-fraction',(time+.5)/times.length)
    root.dataset.step=index+1
    times.forEach((button,i)=>{
      button.classList.toggle('past',i<time)
      if(i===time)button.setAttribute('aria-current','step')
      else button.removeAttribute('aria-current')
    })
    stages.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===stage)))
    sources.forEach((row,i)=>{
      const active=item.active.includes(i)
      const pending=index+1<Number(row.dataset.start)
      row.classList.toggle('em-lit',active)
      row.classList.toggle('em-pending',pending)
      paths[i].classList.toggle('linked',!pending)
      paths[i].classList.toggle('hot',active)
    })
    find('.em-box').hidden=index===0
    find('#em-sighting').textContent=index===0?'포장 외관 확인 중':'줄무늬 관찰 위치'
    find('#em-observe').textContent=index===0?'정해진 순서로 외관을 확인합니다.':'숙련자가 살핀 부분을 표시했습니다.'
    find('#em-alarm').textContent=index>0?'외관 확인 요청':'알람 대기'
    find('#em-command').textContent=index>1?'재검사 선택':'조작 대기'
    find('#em-report-text').textContent=index<3?'작성 전':'재검사 선택 · 결과 미확인'
    const rows=events.slice(Math.max(0,time-1),time+1)
    table.replaceChildren(...rows.map(values=>{
      const tr=document.createElement('tr')
      values.forEach(value=>tr.insertCell().textContent=value)
      return tr
    }))
    find('.em-context').textContent=item.label
    find('.em-summary h3').textContent=item.title
    find('.em-log').textContent=item.note
    find('.em-summary dl').replaceChildren(...item.rows.flatMap(([key,value])=>{
      const dt=document.createElement('dt'), dd=document.createElement('dd')
      dt.textContent=key
      dd.textContent=value
      return [dt,dd]
    }))
    writeNote(item.message)
    prev.disabled=index===0
    next.textContent=item.action+(index===5?' ↺':' →')
    find('.em-count').textContent=(index+1)+' / '+entries.length
    find('.em-readout').textContent=[(index+1)+'단계',item.label,item.title,item.note,...item.rows.flat(),item.message].join('  ')
    if(!reduced.matches && root.classList.contains('in-view')){
      const scan=find('.em-scan')
      animate(scan,[{transform:'translateY(0)',opacity:0},{opacity:.8,offset:.3},{transform:'translateY(100%)',opacity:0}],{duration:650})
      const panel=find('.em-summary')
      animate(panel,[{opacity:.4,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:270,easing:'ease-out'})
      for(const i of item.active){
        const line=paths[i]
        animate(line,[{strokeDashoffset:'1'},{strokeDashoffset:'0'}],{duration:420,delay:i*38,fill:'backwards',easing:'ease-out'})
      }
    }
    if(auto && index<4){
      play.innerHTML='<span aria-hidden="true">Ⅱ</span> 일시 정지'
      timer=setTimeout(()=>render(current+1,true),3800)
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
    root.classList.toggle('in-view',entry.isIntersecting)
    if(!entry.isIntersecting)stop()
  }).observe(root)
  document.addEventListener('visibilitychange',()=>{if(document.hidden) stop()})
  reduced.addEventListener('change',()=>{stop();render(current)})
  window.miningReplay = {step}
  render(0)
})()
