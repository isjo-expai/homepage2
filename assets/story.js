'use strict'
;(()=>{
 const panel=$('#workspace')
 const tabs=all('[role=tab]')
 const visual=$('#visual')
 const chart=visual.innerHTML
 const data={
  tech:{
   name:'공장기술 Agent · 설비 이상 대응',metric:'설비 신호',key:'정상 범위',source:'정상 범위와 이탈 구간을 비교합니다.',
   steps:[
    ['이상 감지','설비 신호가 정상 범위를 벗어났습니다','경보가 발생한 구간을 표시했습니다. 설비를 멈출지는 담당자가 결정합니다.','확인 대상','설비 신호 급변'],
    ['사례 검색','과거에 비슷한 신호가 있었습니다','과거 Episode에서 알람 이력을 확인하고 관련 부위를 점검한 기록을 찾았습니다.','참조 기록','과거 조치 이력'],
    ['근거 확인','알람이 발생한 시점부터 확인하세요','알람 코드와 시각을 확인하고 관련 부위의 소음과 유격을 점검합니다. 복구 후에는 시험 운전 결과를 기록합니다.','확인 자료','이탈 신호 · 알람 이력'],
    ['담당자 승인','대응 보고서를 승인할까요?','이상 신호와 공정 이력, 조치를 Word 보고서로 정리했습니다. 조치 결과는 다음 판단을 위한 Episode로 남깁니다.','검토 대상','현장 대응 보고서']
   ],done:'대응 보고서를 승인했습니다'
  },
  manage:{
   name:'공장관리 Agent · 생산 브리핑',metric:'공정별 생산량 변화',key:'전월 · 금월',source:'영업일을 기준으로 지난달과 이번 달을 비교합니다.',
   steps:[
    ['위험 확인','오늘의 생산 위험을 확인하세요','재작업이 늘어난 공정, 계획 미달 위험이 있는 품목, 대기 시간이 늘어난 구간을 확인합니다.','대상','재작업 · 계획 · 재공'],
    ['실적 비교','지난달보다 생산이 잘되는 공정은?','공정별 생산량을 비교했습니다. 세 번째 공정의 생산량이 가장 많이 늘었습니다.','비교 기간','전월과 금월'],
    ['계산 근거','생산 작업 이력에서 계산했습니다','공정별로 영업일 기준 생산량을 비교했습니다. 팀별 담당 공정과 인원은 자료가 더 필요합니다.','원본 자료','생산 작업 이력'],
    ['담당자 승인','답변에 의견을 보낼까요?','답변 근거가 의견서에 자동으로 첨부됩니다. 원인을 분석하고 수정한 뒤 재학습과 회귀 검증으로 같은 오류가 반복되는지 확인합니다.','검토 대상','담당자 의견서']
   ],done:'의견서 제출을 승인했습니다'
  },
  cs:{
   name:'CS Episode Brain · 정비 상담',metric:'정비 상담 기록',key:'시동 관련 문의',source:'증상, 원인, 조치, 결과를 한 사건으로 정리합니다.',
   steps:[
    ['증상 접수','시동이 걸리지 않는다는 문의입니다','유사한 정비 사례를 찾고 경고등과 오류 코드가 있는지 되물어 원인 후보를 좁힙니다.','접수 증상','시동 불가'],
    ['사례 검색','대화에서 작업 가이드를 확인하세요','유형별로 묶은 과거 사례에서 검증한 가이드를 열었습니다. 설명 중에 질문하면 답변 후 안내를 이어갑니다.','판단 근거','사례 번호 · 매뉴얼 쪽'],
    ['근거 확인','근거가 부족한 단계는 따로 표시합니다','사례와 매뉴얼에서 근거를 찾기 어려운 항목은 추가 자료를 요청합니다. 검증된 순서만 안내합니다.','확인 사항','추가 자료 필요'],
    ['담당자 승인','교육 이수를 승인할까요?','다국어 화면과 음성 안내를 지원합니다. 교육 과정과 시험 결과를 확인한 뒤 이수를 승인합니다.','검토 대상','교육 이수와 인증']
   ],done:'교육 이수를 승인했습니다'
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
    visual.innerHTML='<div class="volumes" role="img" aria-label="공정별 전월과 금월 생산량 비교 예시. 세 번째 공정의 증가 폭이 가장 큽니다.">'+
     [[69,79],[54,60],[59,99],[73,69]].map(([prev,now],i)=>
       '<div><div><i style="height:'+prev+'%"></i><i style="height:'+now+'%"></i></div>공정 '+(i+1)+'</div>'
     ).join('')+'</div>'
   }
   if(tab==='cs'){
     visual.innerHTML='<dl class="transcript"><div><dt>문의자</dt><dd>시동이 걸리지 않아요.</dd></div><div><dt>정비 상담</dt><dd>계기판에 경고등이나 오류 코드가 보이나요?</dd></div><div><dt>확인 자료</dt><dd>유사 정비 사례와 작업 가이드</dd></div></dl>'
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