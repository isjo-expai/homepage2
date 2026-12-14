'use strict'
;(()=>{
 const panel=$('#workspace')
 const tabs=all('[role=tab]')
 const visual=$('#visual')
 const chart=visual.innerHTML
 const data={
  tech:{
   name:'공장기술 Agent · 설비 이상 대응',metric:'체결 토크',key:'정상 범위',source:'설비 신호와 정비 이력을 함께 확인합니다.',
   steps:[
    ['이상 감지','체결 신호가 정상 범위를 벗어났습니다','오전 8시 41분, 조립 공정에서 일시적인 변화가 감지됐습니다. 설비를 멈출지는 현장 담당자가 결정합니다.','발생 시각','08:41'],
    ['사례 검색','비슷한 신호가 있었던 정비 이력을 찾았습니다','이전 근무자가 같은 구간의 신호를 확인하고 체결부를 점검한 기록이 있습니다.','유사 사례','EP-001'],
    ['근거 확인','체결부 점검 후 신호가 안정됐습니다','과거 정비 일지에 남은 조치 시각과 정상 범위로 돌아온 시각을 대조했습니다. 이번에도 같은 구간을 먼저 확인하세요.','참조 기록','조립 공정 정비 일지'],
    ['담당자 승인','점검 요청을 승인할까요?','체결부 점검을 요청합니다. 실제 현장에서는 담당자가 확인한 결과를 같은 사례에 추가합니다.','요청 업무','체결 상태 확인']
   ],done:'체결부 점검 요청을 승인했습니다'
  },
  manage:{
   name:'공장관리 Agent · 생산 브리핑',metric:'공정별 생산계획 달성률',key:'계획 대비 실적',source:'당일 MES 생산 실적과 생산계획을 비교합니다.',
   steps:[
    ['실적 확인','검사 공정의 달성률이 가장 낮습니다','네 공정 중 검사 공정이 당일 생산계획과 가장 큰 차이를 보입니다.','계획 대비','76.1%'],
    ['이력 검색','이전 근무자의 공정 기록을 찾았습니다','유사한 상황에서 검사 대기 물량이 늘었던 기록이 있습니다. 오늘의 원인을 판단하려면 추가 확인이 필요합니다.','유사 사례','EP-002'],
    ['계산 근거','계획 1,200개 중 913개를 완료했습니다','생산 실적 913개를 계획 수량 1,200개로 나누면 달성률은 76.1%입니다. 작업자별 배치 자료는 아직 없습니다.','확인 자료','MES 완료 기록'],
    ['담당자 승인','추가 자료를 요청할까요?','검사 공정의 대기 물량과 인원 배치 기록을 요청해 지연 원인을 확인합니다.','요청 자료','검사 대기 목록 · 근무표']
   ],done:'추가 자료 요청을 승인했습니다'
  },
  cs:{
   name:'CS Episode Brain · 정비 상담',metric:'정비 상담 기록',key:'시동 관련 문의',source:'정비 이력과 담당자가 검증한 작업 지침을 참조합니다.',
   steps:[
    ['증상 접수','시동이 걸리지 않는다는 문의입니다','장비의 현재 상태를 파악하기 위해 경고등이나 오류 표시가 있는지 먼저 확인합니다.','접수 증상','시동 불가'],
    ['사례 검색','경고등이 없었던 유사 상담을 찾았습니다','같은 증상에서 전원 연결 상태를 먼저 확인했던 상담 기록이 있습니다.','유사 사례','EP-003'],
    ['근거 확인','이전 조치와 작업 지침을 대조했습니다','전원 상태를 확인하고 결과를 기록하는 순서입니다. 확인되지 않은 원인은 확정해서 안내하지 않습니다.','확인 자료','정비 이력 · 작업 지침'],
    ['담당자 승인','상담 안내를 승인할까요?','증상과 확인할 항목을 정비 담당자에게 전달할 수 있도록 상담 내용을 정리했습니다.','검토 항목','점검 순서와 후속 문의']
   ],done:'상담 안내를 승인했습니다'
  }
 }
 let tab='tech',step=0,approved=false,auto=!reduce,visible=false,timer=0
 const result=$('#result'),play=$('#auto'),next=$('#next')
 const points=$('polyline',visual).getAttribute('points').split(' ').map(p=>p.split(',').map(Number))
 let motionId=0
 function animate(){
   cancelAnimationFrame(motionId)
   if(tab!=='tech'||!auto||!visible||document.hidden||$('dialog[open]')||reduce)return
   const line=$('polyline',visual)
   let last=0
   function frame(t){
    motionId=requestAnimationFrame(frame)
    if(t-last<85)return
    last=t
    line.setAttribute('points',points.map(([x,y],i)=>x>390&&x<446?[x,y]:[x,(y+4*Math.sin(t/440-i*.53)+2*Math.sin(t/180-i*.15)).toFixed(2)]).join(' '))
   }
   motionId=requestAnimationFrame(frame)
 }
 function schedule(){
   clearTimeout(timer)
   animate()
   if(visible&&auto&&!document.hidden&&!$('dialog[open]')){
    timer=setTimeout(()=>{step=(step+1)%4;render()},step===3?5400:3700)
   }
 }
 function render(){
   const item=data[tab],s=item.steps[step]
   $('#product-title').textContent=item.name
   $('#metric').textContent=item.metric
   $('#key').textContent=item.key
   $('#source').textContent=item.source
   if(tab==='tech'&&!$('.lineplot',visual))visual.innerHTML=chart
   if(tab==='manage'){
    visual.innerHTML='<div class="bars">'+[['가공',94],['조립',88],['검사',76.1],['포장',91]].map(([name,n])=>'<div><span>'+name+'</span><i><em style="width:'+n+'%"></em></i><b>'+n+'%</b></div>').join('')+'</div>'
   }
   if(tab==='cs'){
     visual.innerHTML='<dl class="transcript"><div><dt>문의자</dt><dd>시동이 걸리지 않아요.</dd></div><div><dt>정비 상담</dt><dd>계기판에 경고등이나 오류 코드가 보이나요?</dd></div><div><dt>문의자</dt><dd>경고등은 켜지지 않았어요.</dd></div></dl>'
   }
   $('h3',result).textContent=approved?item.done:s[1]
   $('p',result).textContent=approved?'승인 결과가 예시 기록에 남았습니다. 실제 업무 시스템에는 전송되지 않습니다.':s[2]
   $('dl',result).innerHTML='<div><dt>'+s[3]+'</dt><dd>'+s[4]+'</dd></div><div><dt>상태</dt><dd>'+(approved?'승인 완료':step===3?'승인 대기':s[0])+'</dd></div>'
   result.setAttribute('aria-live',auto?'off':'polite')
   result.classList.remove('changing')
   requestAnimationFrame(()=>result.classList.add('changing'))
   next.textContent=approved?'처음부터 다시 보기':step===3?'예시 승인하기':item.steps[step+1][0]+' →'
   play.textContent=auto?'일시정지':'자동 재생'
   all('#steps button').forEach((btn,i)=>{
    btn.innerHTML='<span>'+(i+1)+'. </span>'+(i===3?'승인':item.steps[i][0])
    btn.setAttribute('aria-pressed',i===step)
   })
   schedule()
 }
 function choose(key,focus=false){
  tab=key;step=0;approved=false;auto=!reduce
  panel.setAttribute('aria-labelledby',key)
  tabs.forEach(b=>{
    b.setAttribute('aria-selected',b.id===key)
    b.tabIndex=b.id===key?0:-1
    if(focus&&b.id===key)b.focus({preventScroll:true})
  })
  render()
 }
 tabs.forEach((btn,i)=>{
   btn.onclick=()=>choose(btn.id)
   btn.onkeydown=e=>{
     const next={ArrowRight:(i+1)%3,ArrowLeft:(i+2)%3,Home:0,End:2}[e.key]
     if(next!==undefined){e.preventDefault();choose(tabs[next].id,true)}
   }
 })
 all('[data-case]').forEach(a=>a.onclick=()=>choose(a.dataset.case))
 for(let i=0;i<4;i++){
   const b=document.createElement('button')
   b.onclick=()=>{auto=false;approved=false;step=i;render()}
   $('#steps').append(b)
 }
 next.onclick=()=>{
   auto=false
   if(approved){step=0;approved=false}
   else if(step===3)approved=true
   else step++
   render()
 }
 play.onclick=()=>{
  auto=!auto
  if(approved){step=0;approved=false}
  render()
 }
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()},{threshold:.18}).observe(panel)
 document.addEventListener('visibilitychange',schedule)
 const dialogs=new MutationObserver(schedule)
 all('dialog').forEach(d=>dialogs.observe(d,{attributes:true,attributeFilter:['open']}))
 choose(({'#cortex-live':'manage','#cs-live':'cs'})[location.hash]||'tech')
})()