/* Use the public benchmark on this page as the source of labels and results. */
(() => {
  const modal = document.querySelector('#bnModal')
  const find = selector => modal.querySelector(selector)
  const section = document.querySelector('#bench')
  const tabs = [...section.querySelectorAll('#bn-tabs button')]
  const chapters = [...modal.querySelectorAll('.br-chapters button')]
  const stage = find('.br-stage')
  const method = find('.br-method')
  const clipBox = find('.br-window')
  const video = find('#bnVid')
  const play = find('.br-toggle')
  const prev = find('.br-prev')
  const next = find('.br-next')
  const seek = find('input')
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const verdict = section.querySelector('.bn-verdict')
  const reasons = [
    '질문마다 다시 탐색했고, 작은 이상이 큰 패턴에 묻혀 구분하기 어려웠습니다.',
    '전체 작업 이력을 분석했지만, 같은 질문에도 답이 달라졌습니다.',
    verdict.textContent
  ]

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => {
      tabs.forEach(b => b.setAttribute('aria-pressed', String(b === tab)))
      verdict.textContent = reasons[i]
    })
    const row = document.createElement('div')
    row.append(term('dt', tab.querySelector('b').textContent), term('dd', reasons[i]))
    find('.br-evidence dl').append(row)
  })
  function term(tag, text) {
    const node = document.createElement(tag)
    node.textContent = text
    return node
  }
  function copyInto(selector, target) {
    const copy = section.querySelector(selector).cloneNode(true)
    copy.removeAttribute('data-rise')
    find(target).append(copy)
  }
  copyInto('.ir-formula', '.br-evidence')
  copyInto('table', '.br-result')
  find('.br-intro h3').textContent = section.querySelector('.ir-query span').textContent

  // Source coordinates in the existing 1536 × 864 file. Only the approved
  // results column or issue list enters the frame, never the old title card.
  const column = [1018, 198, 344, 342]
  const clips = [
    { from: 11.25, crop: column, facts: [
      ['감지 방식', '질문 후 탐색'], ['생산 이슈 구분', '작은 이상이 큰 패턴에 묻힘'], ['근거', '원본 확인 불가']
    ] },
    { from: 34.25, crop: column, facts: [
      ['감지 방식', '질문 후 분석'], ['생산 이슈 구분', '답이 매번 달라짐'], ['근거', '원본 일부 확인']
    ] },
    { from: 56.1, crop: [80, 286, 384, 294], facts: [
      ['공정 지연', '정체 구간 감지'], ['재작업', '반복 구간 감지'], ['작업 중단', '중단 이력 감지']
    ] }
  ]
  const scenes = [
    { start: 0, pane: '.br-intro', cues: [
      [0, section.querySelector('.ir-title p').textContent]
    ] },
    { start: 6, pane: '.br-method', clip: clips[0],
      approach: '설비와 공정의 관계를 온톨로지로 구성했습니다. 질문이 오면 관련 이력을 처음부터 다시 탐색합니다.',
      cues: [
        [0, '사내 AI는 질문을 받은 뒤 작업 이력을 탐색했습니다.'],
        [2.75, '작은 이상이 큰 패턴에 묻혀 구분하기 어려웠습니다.'],
        [5.75, '이번 구성에서는 답의 근거가 된 원본을 확인할 수 없었습니다.']
      ] },
    { start: 15, pane: '.br-method', clip: clips[1],
      approach: '외부 언어모델에 문제별로 질문했습니다. 분석 범위에 따라 결과가 달라질 수 있습니다.',
      cues: [
        [0, '이번 비교에서는 작업 이력 전체를 외부로 전송했습니다.'],
        [2.75, '같은 질문에도 답이 달라져 이슈 구분이 불안정했습니다.'],
        [5.75, '응답의 근거가 된 원본은 일부만 확인할 수 있었습니다.']
      ] },
    { start: 24, pane: '.br-method', clip: clips[2],
      approach: '정상 범주와 과거 조치 경험을 미리 구성했습니다. 공장 안에서 작업 이력을 살펴 질문 전에 이상을 알립니다.',
      cues: [
        [0, '생산이 정체된 구간을 찾아 공정 지연을 구분했습니다.'],
        [2.9, '작업이 반복된 구간에서 재작업을 구분했습니다.'],
        [5.9, '중단 이력으로 작업 중단을 구분했습니다. 근거는 원본에서 확인할 수 있습니다.']
      ] },
    { start: 33, pane: '.br-evidence', cues: [
      [0, '세 방식이 같은 작업 이력에서 이상을 어떻게 구분했는지 비교했습니다.'],
      [4, 'EXPAI는 설비와 공정의 관계, 판단 기준, 과거 조치 경험을 미리 연결했습니다.']
    ] },
    { start: 41, pane: '.br-result', cues: [
      [0, '동일한 원천 데이터와 현재 서비스 중인 기능으로 비교했습니다. 상용 제품 직접 시험과 연구 개발 알고리즘은 제외했습니다.']
    ] }
  ]
  const duration = 51
  seek.max = duration
  let position = 0, current = -1, playing = false, lastTick = 0, raf
  let frameRequest, mediaBlocked = false, clipEnabled = false, shownOffset = null
  const clock = n => Math.floor(n / 60) + ':' + String(Math.floor(n % 60)).padStart(2, '0')
  const opened = () => modal.classList.contains('on')

  function setupMethod(index) {
    const tab = tabs[index - 1]
    const { clip, approach } = scenes[index]
    method.dataset.mode = index
    find('.br-approach h3').textContent = tab.querySelector('b').textContent
    find('.br-approach p').textContent = approach
    find('.br-finding b').textContent = tab.querySelector('strong').textContent
    find('.br-finding span').textContent = tab.querySelector('small').textContent
    const [x, y, w, h] = clip.crop
    for (const [key, value] of Object.entries({ x, y, w, h })) {
      clipBox.style.setProperty('--crop-' + key, value)
    }
    clipBox.style.setProperty('--clip-width', w + 'px')
    find('.br-facts').replaceChildren(...clip.facts.map(([name, value]) => {
      const row = document.createElement('div')
      row.append(term('dt', name), term('dd', value))
      return row
    }))
  }

  // A complete text equivalent stays available during seeks, failed loads,
  // reduced motion and at sizes where the baked-in type would be too small.
  function stopClip() {
    clipEnabled = false
    if (frameRequest != null) video.cancelVideoFrameCallback(frameRequest)
    frameRequest = null
    video.pause()
    shownOffset = null
    clipBox.classList.remove('is-ready')
  }
  function syncClip() {
    stopClip()
    const scene = scenes[current]
    if (!scene?.clip || !opened() || mediaBlocked || motion.matches) return
    const clip = scene.clip
    if (clipBox.clientWidth * (current === 3 ? 22 : 18) / clip.crop[2] < 14 ||
        getComputedStyle(clipBox).aspectRatio === 'auto') return
    clipEnabled = true
    video.currentTime = clip.from + position - scene.start
    if (playing) {
      video.play().catch(err => {
        if (err.name !== 'AbortError' && scenes[current] === scene) {
          mediaBlocked = true
          stopClip()
        }
      })
    }
    if (video.requestVideoFrameCallback) {
      function present(now, frame) {
        if (scenes[current] !== scene || !opened()) return
        reveal(frame.mediaTime)
        if (playing) frameRequest = video.requestVideoFrameCallback(present)
      }
      frameRequest = video.requestVideoFrameCallback(present)
    }
  }
  function reveal(mediaTime) {
    const scene = scenes[current]
    if (!clipEnabled || !opened() || !scene?.clip || video.seeking || video.readyState < 2) return
    const offset = mediaTime - scene.clip.from
    const ready = offset >= -.07 && offset < 9 && Math.abs(offset - (position - scene.start)) < .45
    shownOffset = ready ? Math.max(0, offset) : null
    clipBox.classList.toggle('is-ready', ready)
  }
  video.addEventListener('seeked', () => reveal(video.currentTime))
  video.addEventListener('timeupdate', () => {
    if (!video.requestVideoFrameCallback) reveal(video.currentTime)
  })
  video.addEventListener('error', stopClip)
  video.addEventListener('waiting', () => {
    shownOffset = null
    clipBox.classList.remove('is-ready')
  })

  function render(forceSync = false) {
    const index = scenes.findLastIndex(scene => scene.start <= position)
    const scene = scenes[index]
    const elapsed = position - scene.start
    const changed = current !== index
    if (changed) {
      current = index
      chapters.forEach((button, i) => {
        if (i === index) button.setAttribute('aria-current', 'step')
        else button.removeAttribute('aria-current')
      })
      find('.br-count').textContent = '0' + (index + 1) + ' / 06'
      for (const pane of stage.children) pane.hidden = !pane.matches(scene.pane)
      if (scene.clip) setupMethod(index)
      stage.scrollTop = 0
      prev.disabled = index === 0
      next.disabled = index === scenes.length - 1
    }
    if (changed || forceSync) syncClip()
    // The decoder may start a few frames late. Only uncover the next line
    // when its source frame is on screen, or use the equivalent HTML row.
    const cue = scene.cues.findLastIndex(([at]) => at <= (shownOffset ?? elapsed) + 0.00001)
    const caption = find('.movie-copy')
    if (caption.textContent !== scene.cues[cue][1]) caption.textContent = scene.cues[cue][1]
    if (scene.clip && (changed || clipBox.dataset.cue !== String(cue))) {
      clipBox.dataset.cue = cue
      for (const [i, row] of [...find('.br-facts').children].entries()) {
        row.classList.toggle('upcoming', i > cue)
      }
      find('.br-finding').style.visibility = cue > (index === 3 ? 1 : 0) ? 'visible' : 'hidden'
    }
    seek.value = position
    const time = clock(position) + ' / ' + clock(duration)
    if (find('.br-time').textContent !== time) {
      find('.br-time').textContent = time
      seek.setAttribute('aria-valuetext', time + ' · ' + chapters[index].textContent)
    }
  }

  function tick(now) {
    if (!playing) return
    position = Math.min(duration, position + Math.max(0, now - lastTick) / 1000)
    lastTick = now
    if (position >= duration) return setPlaying(false)
    render()
    raf = requestAnimationFrame(tick)
  }
  function setPlaying(value) {
    cancelAnimationFrame(raf)
    if (value && position === duration) position = 0
    playing = value
    const ended = position === duration
    play.dataset.state = playing ? 'pause' : ended ? 'replay' : 'play'
    play.setAttribute('aria-label', playing ? '일시정지' : ended ? '다시 재생' : '재생')
    lastTick = performance.now()
    render(true)
    if (playing) raf = requestAnimationFrame(tick)
  }
  function jump(to) {
    position = Math.max(0, Math.min(duration, to))
    lastTick = performance.now()
    if (position === duration) setPlaying(false)
    else render(true)
  }
  function step(dir) {
    const target = scenes[current + dir]
    if (target) goToChapter(current + dir)
  }
  // When walking the scenes by hand, land on each fully revealed result.
  function goToChapter(index) {
    if (playing || !scenes[index].clip) jump(scenes[index].start)
    else jump(scenes[index].start + 6.3)
  }
  function close() {
    if (!opened()) return
    playing = false
    cancelAnimationFrame(raf)
    stopClip()
    modal.classList.remove('on')
  }
  section.querySelector('.bn-play').addEventListener('click', () => {
    modal.classList.add('on')
    current = -1
    position = 0
    mediaBlocked = false
    if (!motion.matches) video.preload = 'auto'
    setPlaying(!motion.matches)
    play.focus({ preventScroll: true })
  })
  chapters.forEach((b, i) => b.addEventListener('click', () => goToChapter(i)))
  play.addEventListener('click', () => setPlaying(!playing))
  prev.addEventListener('click', () => step(-1))
  next.addEventListener('click', () => step(1))
  seek.addEventListener('input', () => jump(Number(seek.value)))
  find('.br-close').addEventListener('click', close)
  modal.addEventListener('click', e => { if (e.target === modal) close() })
  modal.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.stopPropagation(); close(); return }
    if (e.target === seek) return
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      step(e.key === 'ArrowRight' ? 1 : -1)
    } else if (e.code === 'Space' && !e.target.closest('button')) {
      e.preventDefault()
      setPlaying(!playing)
    }
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && playing) setPlaying(false)
  })
  motion.addEventListener('change', () => { if (opened()) setPlaying(false) })
  window.addEventListener('resize', () => {
    if (opened() && scenes[current]?.clip) syncClip()
  })
})()
