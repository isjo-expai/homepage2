// Visible scenes own their effects. Documents and controls remain usable without motion.
(() => {
  const one=(selector,scope=document)=>scope.querySelector(selector)
  const all=(selector,scope=document)=>[...scope.querySelectorAll(selector)]
  const media=matchMedia('(prefers-reduced-motion: reduce)')
  const compact=matchMedia('(max-width:760px)')
  const fine=matchMedia('(hover:hover) and (pointer:fine)')
  const clamp=x=>Math.min(1,Math.max(0,x))

  function selectRecord(group,output,labels){
    const buttons=all(group+' button')
    buttons.forEach((button,i)=>button.addEventListener('click',()=>{
      buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
      one(output).textContent=labels[i]
    }))
  }
  selectRecord('#layers','.ir-core p',[
    '표준과 숙련자의 판단 기준을 연결합니다.',
    '숙련자의 조치와 그 결과를 함께 남깁니다.',
    '센서와 설비 신호를 시간순으로 연결합니다.'
  ])
  selectRecord('.ir-moments','.ir-months p',[
    '9월에는 설비·공정·조건이 대부분 같아 당시 판단과 조치를 먼저 살핍니다.',
    '10월에는 일부 조건만 일치해 참고 사례로 남깁니다.',
    '11월에는 증상은 비슷했지만 원인이 달라 별개 사건으로 구분합니다.',
    '오늘은 같은 증상이라도 설비와 작업 조건, 과거 조치 결과를 함께 확인합니다.'
  ])

  function setup(){
    if(media.matches)return ()=>{}
    const controller=new AbortController()
    const listen=(el,type,fn)=>el.addEventListener(type,fn,{passive:true,signal:controller.signal})
    const disposers=[()=>controller.abort()]
    const set=new Set()
    function frame(fn){
      const id=requestAnimationFrame(t=>{set.delete(id);fn(t)})
      set.add(id)
      return id
    }
    function watch(callback,opts={}){
      const observer=new IntersectionObserver(entries=>entries.forEach(e=>callback(e.target,e.isIntersecting,observer)),opts)
      disposers.push(()=>observer.disconnect())
      return observer
    }
    // Preserve the exact decimal precision and accessible value of the approved figures.
    const counters=watch((el,visible,observer)=>{
      if(!visible)return
      observer.unobserve(el)
      const before=el.textContent,target=Number(el.dataset.t),suffix=el.dataset.s||''
      const digits=el.dataset.t.split('.')[1]?.length||0
      const start=performance.now()
      el.setAttribute('aria-label',before)
      const tick=now=>{
        const progress=clamp((now-start)/830)
        const value=(target*(1-(1-progress)**3)).toFixed(digits)+suffix
        if(value!==el.textContent)el.textContent=value
        if(progress<1)frame(tick)
        else el.textContent=before
      }
      disposers.push(()=>el.textContent=before)
      frame(tick)
    },{threshold:.45})
    all('.cnt[data-t]').forEach(el=>counters.observe(el))

    // Split text nodes only. Inline emphasis and intentional line breaks are retained.
    const appear=watch((el,visible,obs)=>{
      if(!visible)return
      const name=el.hasAttribute('data-rise')?'entered':'lift-words'
      el.classList.add(name)
      obs.unobserve(el)
    },{threshold:.1,rootMargin:'0px 0px -18px 0px'})
    all('section h1, section h2, .archive main h1').forEach(h=>{
      if(!h.querySelector('.word-rise')){
        const walker=document.createTreeWalker(h,NodeFilter.SHOW_TEXT)
        const nodes=[]
        while(walker.nextNode())nodes.push(walker.currentNode)
        let index=0
        for(const node of nodes){
          if(!node.data.trim())continue
          const frag=document.createDocumentFragment()
          for(const token of node.data.split(/(\s+)/)){
            if(!token.trim()){frag.append(token);continue}
            const span=document.createElement('span')
            span.className='word-rise'
            span.style.setProperty('--wait',Math.min(index++,8)*(compact.matches?25:44)+'ms')
            span.textContent=token
            frag.append(span)
          }
          node.replaceWith(frag)
        }
      }
      appear.observe(h)
    })
    all('[data-rise]').forEach(el=>{
      const n=all(':scope > [data-rise]',el.parentNode).indexOf(el)
      el.style.setProperty('--wait',Math.max(0,n)*(compact.matches?45:90)+'ms')
      appear.observe(el)
    })
    const scan=watch((el,on)=>{
      el.classList.toggle('detect',on)
    },{threshold:.35})
    all('.sim .demo-focus,.sim .rf-chart,.sim .cs-demo .ph').forEach(el=>{
      el.classList.add('scan-zone')
      scan.observe(el)
    })

    // Draw only the paths that are onscreen. Read geometry before writing styles.
    const lineGroups=new Map(),visible=new Set()
    all('.ir-lines,.em-path').forEach(el=>{
      const group=el.closest('section')
      if(!group)return
      if(!lineGroups.has(group))lineGroups.set(group,[])
      for(const path of all('path',el)){
        const length=path.getTotalLength()
        lineGroups.get(group).push({path,length,draw:length})
      }
    })
    // A non-scaling SVG stroke measures its dashes in screen pixels.
    function sizeLines(){
      const paths=[...lineGroups.values()].flat()
      for(const item of paths){
        const matrix=item.path.getScreenCTM()
        item.draw=item.length*(matrix?Math.max(Math.abs(matrix.a),Math.abs(matrix.d)):1)+1
      }
      for(const item of paths)item.path.style.strokeDasharray=String(item.draw)
    }
    sizeLines()
    let scheduled=false
    function trace(){
      if(scheduled||!visible.size)return
      scheduled=true
      frame(()=>{
        scheduled=false
        const positions=[...visible].map(el=>[el,el.getBoundingClientRect().top])
        for(const [el,top] of positions){
          const progress=clamp((innerHeight-top)/innerHeight)
          el.style.setProperty('--scroll-line',clamp((progress-.3)/.67))
          for(const {path,draw} of lineGroups.get(el))
            path.style.strokeDashoffset=String((1-clamp((progress-.17)/.83))*draw)
        }
      })
    }
    const lines=watch((el,on)=>{if(on){visible.add(el);trace()}else visible.delete(el)})
    lineGroups.forEach((_,el)=>lines.observe(el))
    listen(window,'scroll',trace)
    listen(window,'resize',()=>{sizeLines();trace()})

    const field=one('#flow-field')
    if(field){
      const ctx=field.getContext('2d',{alpha:true})
      let width,height,paths=[],time=0,prev=0,run=false,raf=0
      const hold=one('#hold')
      // The short tracks stay to the left of the portrait. Keep the two mobile tracks light.
      function layout(){
        const d=Math.min(devicePixelRatio,compact.matches?1:1.4)
        width=field.clientWidth
        height=field.clientHeight
        field.width=Math.round(width*d)
        field.height=Math.round(height*d)
        ctx.setTransform(d,0,0,d,0,0)
        const tracks=compact.matches?
          [[.39,.42,.4,.41,.38,.35,.34,.38,.37],[.43,.45,.43,.42,.43,.46,.44,.41,.38]]:
          [[.82,.85,.84,.81,.81,.74,.67,.7,.68,.62,.67,.62,.56],
           [.89,.85,.8,.82,.8,.8,.73,.7,.74,.67,.67,.72,.66],
           [.21,.18,.2,.17,.19,.16,.21,.23],
           [.31,.37,.53,.58,.54,.59,.56,.53,.50]]
        const origin=field.getBoundingClientRect()
        const buttons=one('.hero .cta .btn-s').getBoundingClientRect()
        const safeBottom=buttons.bottom-origin.top+22
        const safeRight=buttons.right-origin.left+16
        paths=tracks.map((line,k)=>{
          const end=k===2 ? .42 : k===3 ? .44 : 1
          const nodes=line.map((y,i)=>{
            const x=width*end*i/(line.length-1)
            const belowButtons=!compact.matches&&k<2&&x<=safeRight+width/(line.length-1)
            return {x,y:belowButtons?Math.max(height*y,safeBottom+k*13):height*y,phase:i*.68+k}
          })
          const ink=ctx.createLinearGradient(0,0,width*end,0)
          const stops=compact.matches?[[0,.38],[1,.36]]:
            k===3?[[0,.47],[.14,.36],[.24,.07],[.77,.07],[1,.39]]:
            k===2?[[0,.42],[.83,.49],[1,.24]]:
            [[0,.49],[.35,.45],[.5,.31],[.64,.13],[.77,.33],[1,.51]]
          for(const [offset,opacity] of stops)ink.addColorStop(offset,'rgba(116,202,248,'+opacity+')')
          return {nodes,ink,phase:[.75,10.6,2.1,.2][k]}
        })
        paint()
      }
      function paint(){
        ctx.clearRect(0,0,width,height)
        const small=compact.matches
        for(const [k,{nodes:points,ink,phase}] of paths.entries()){
          const pulse=(time*.73+phase)%(points.length-1)
          ctx.beginPath()
          for(const [i,p] of points.entries()){
            p.ey=p.y+Math.sin(time*.72+p.phase)*(small?3:8)
            if(i)ctx.lineTo(p.x,p.ey)
            else ctx.moveTo(p.x,p.ey)
          }
          ctx.strokeStyle=ink
          ctx.lineWidth=small?1:1.2
          ctx.stroke()
          for(let j=1;j<points.length;j++){
            const a=points[j-1],b=points[j]
            // Attenuate highlights over the copy and the body of the jacket.
            const quiet=k===3&&j>=2&&j<8
            ctx.globalAlpha=quiet ? .15 : !small&&k<2&&j>=7&&j<=9 ? .42 : 1
            ctx.beginPath()
            ctx.arc(b.x,b.ey,small?1.9:j%3===0?3:2.25,0,Math.PI*2)
            ctx.fillStyle='rgba(154,224,255,.82)'
            ctx.fill()
            const t=pulse-j+1
            if(t>=0&&t<1){
              const x=a.x+t*(b.x-a.x),y=a.ey+t*(b.ey-a.ey)
              if(!small){
                if(k===3&&x>width*.08&&x<width*.39)ctx.globalAlpha=.14
                ctx.beginPath();ctx.arc(x,y,7,0,Math.PI*2)
                ctx.fillStyle='rgba(93,202,255,.23)';ctx.fill()
              }
              ctx.beginPath();ctx.arc(x,y,small?3:3.6,0,Math.PI*2)
              ctx.fillStyle='#d2f7ff';ctx.fill()
            }
          }
          ctx.globalAlpha=1
        }
      }
      function loop(now){
        if(!prev||now-prev>(compact.matches?31:0)){
          if(prev)time+=Math.min(.05,(now-prev)/1000)
          prev=now;paint()
        }
        raf=requestAnimationFrame(loop)
      }
      function sync(){
        cancelAnimationFrame(raf);prev=0
        if(run&&!document.hidden&&hold.textContent!=='▶'&&!one('#film-modal.open'))raf=requestAnimationFrame(loop)
      }
      const mutation=new MutationObserver(sync)
      mutation.observe(hold,{childList:true})
      mutation.observe(one('#film-modal'),{attributes:true,attributeFilter:['class']})
      watch((_,active)=>{run=active;sync()}).observe(field)
      listen(document,'visibilitychange',sync)
      listen(window,'resize',layout)
      const resize=new ResizeObserver(layout)
      resize.observe(one('.hero .cta'))
      disposers.push(()=>resize.disconnect())
      layout()
      disposers.push(()=>{mutation.disconnect();cancelAnimationFrame(raf);ctx.clearRect(0,0,width,height)})
    }
    if(fine.matches&&!compact.matches){
      const lens=document.createElement('div')
      lens.className='hover-lens'
      lens.setAttribute('aria-hidden','true')
      document.body.append(lens)
      let queued=false,latest,old
      const cards=all('.rcc,.fld,.gap.card,.ir-kinds>div,.em-example,.ct .cc,.ir-test #bn-tabs button')
      const shine=document.createElement('span')
      shine.className='shine'
      shine.setAttribute('aria-hidden','true')
      cards.forEach(el=>el.classList.add('facet'))
      function reset(){
        if(old)old.style.rotate=''
        old=null
        shine.remove()
      }
      listen(document,'pointermove',e=>{
        if(e.pointerType!=='mouse')return
        latest=e
        if(queued)return
        queued=true
        frame(()=>{
          queued=false
          const {target,clientX:x,clientY:y}=latest
          const card=target.closest('.facet,.archive .news a')
          const b=card?.getBoundingClientRect()
          lens.style.transform='translate3d('+(x-145)+'px,'+(y-145)+'px,0)'
          lens.style.opacity='1'
          if(card!==old)reset()
          if(!card)return
          if(!old){old=card;card.classList.add('facet');card.append(shine)}
          const dx=clamp((x-b.x)/b.width),dy=clamp((y-b.y)/b.height)
          card.style.rotate=(.5-dy)+' '+(dx-.5)+' 0 '+(Math.hypot(dx-.5,dy-.5)*3)+'deg'
          shine.style.setProperty('--px',`${dx*100}%`);shine.style.setProperty('--py',`${dy*100}%`)
        })
      })
      listen(document,'pointerleave',()=>{lens.style.opacity=0;reset()})
      listen(window,'scroll',()=>{if(old)reset()})
      disposers.push(()=>{reset();lens.remove()})
    }
    return ()=>{
      set.forEach(id=>cancelAnimationFrame(id))
      disposers.forEach(fn=>fn())
      lineGroups.forEach(items=>items.forEach(({path})=>{path.style.strokeDasharray='';path.style.strokeDashoffset=''}))
      all('.lift-words,.entered,.detect').forEach(el=>el.classList.remove('lift-words','entered','detect'))
    }
  }
  let dispose=setup()
  media.addEventListener('change',()=>{dispose();dispose=setup()})
})()
