'use strict';

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const header = $('#header');
const menu = $('#menu');

function setMenu(open) {
  header.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
}
menu.addEventListener('click', () => {
  setMenu(!header.classList.contains('open'));
  if (header.classList.contains('open')) $('#nav a').focus();
});
header.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('pointerdown', event => {
  if (!header.contains(event.target)) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (!header.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
matchMedia('(min-width:981px)').addEventListener('change', () => setMenu(false));

const links = $$('#nav a[href^="#"]').map(link => [link, $(link.hash)]);
function reflectScroll() {
  const solid = window.scrollY > 32;
  const mark = header.offsetHeight + 60;
  const active = links.find(([,section]) => {
    const rect = section.getBoundingClientRect();
    return rect.top <= mark && rect.bottom > mark;
  });
  header.classList.toggle('solid', solid);
  for (const [link] of links) {
    if (link === active?.[0]) {
      if (!link.hasAttribute('aria-current')) link.setAttribute('aria-current', 'location');
    } else link.removeAttribute('aria-current');
  }
}
addEventListener('scroll', reflectScroll, { passive: true });

// Warm up offscreen mobile sections one at a time, so links and scroll
// positions use natural heights well before the reader reaches them.
const pending = $$('.defer-layout');
const idle = window.requestIdleCallback || (callback => setTimeout(callback, 32));
function measureNext() {
  pending.shift()?.classList.remove('defer-layout');
  if (pending.length) idle(measureNext, {timeout: 180});
}
function resolveLayout() {
  for (const section of pending.splice(0)) section.classList.remove('defer-layout');
}
if (location.hash) resolveLayout();
else addEventListener('load', () => idle(measureNext, {timeout: 180}));
document.addEventListener('click', event => {
  if (event.target.closest('a[href^="#"]')) resolveLayout();
});

if ($('.hero')) initHomepage();

function initHomepage() {
  const slides = [
    { image:'factory', copy:$('.hero-copy').innerHTML, action:'라이브 데모 보기', href:'#agents' },
    {
      image:'signal', action:'플랫폼 살펴보기', href:'#brain',
      copy:'<div class="hero-label"><i></i><b>ExpertX</b><span>Episode Brain</span></div><h1>같은 문제가 생겼을 때,<br><em>지난 경험에서 찾는</em><br>판단의 근거</h1><p>과거의 조치와 결과를 함께 살펴<br>지금 확인해야 할 부분을 알려줍니다.</p>'
    },
    {
      image:'line', action:'도입 사례 보기', href:'#fields',
      copy:'<div class="hero-label"><i></i><b>ExpertX</b><span>제조 현장 적용 사례</span></div><h1>설비 이상 대응부터<br><em>생산관리와 정비까지</em><br>현장 속 ExpertX</h1><p>전력기기, 정밀가공, 농기계, 조선 현장에서<br>어떤 업무에 활용하는지 살펴보세요.</p>'
    }
  ];
  function appear(el) {
    el.classList.remove('changed');
    void el.offsetWidth;
    el.classList.add('changed');
  }
  let current = 0;
  function changeSlide(shift) {
    current = (current + shift + slides.length) % slides.length;
    const slide = slides[current];
    $('.hero-art source').srcset = 'assets/' + (current ? slide.image : 'factory-sm') + '.webp';
    $('.hero-art img').src = 'assets/' + slide.image + '.webp';
    $('.hero-copy').innerHTML = slide.copy;
    $('#explore span').textContent = slide.action;
    $('#explore').href = slide.href;
    $('.progress b').textContent = String(current + 1).padStart(2, '0');
    $('.progress i').style.setProperty('--pos', current * 100 + '%');
    appear($('.hero-copy'));
  }
  $$('[data-shift]').forEach(b => b.onclick = () => changeSlide(Number(b.dataset.shift)));
  let start;
  $('.hero').addEventListener('touchstart', e => { start = e.touches[0]; }, {passive:true});
  $('.hero').addEventListener('touchend', e => {
    if (!start || e.touches.length) return;
    const dx = start.clientX - e.changedTouches[0].clientX;
    if (Math.abs(dx) > 65 && Math.abs(dx) > 2 * Math.abs(start.clientY - e.changedTouches[0].clientY)) {
      changeSlide(Math.sign(dx));
    }
    start = null;
  }, {passive:true});

  const demos = [
    {
      file:'tech', title:$('.demo-info h3').innerHTML.replace('<br>', '\n'), description:$('.demo-info p').textContent, alt:$('.screen img').alt,
      steps:[
        ['이상 감지','정상 범위를 벗어난 신호가 나타났습니다. 그래프에서 이탈 구간을 확인하세요.',[2,12,54,68]],
        ['원인 확인','AI 브리핑이 원인 후보와 근거를 보여줍니다. 설비 정지 여부는 담당자가 결정합니다.',[57,12,42,40]],
        ['조치 기록','담당자가 확인한 내용과 점검 결과를 기록해 다음 판단에 활용합니다.',[57,53,42,42]]
      ]
    },
    {
      file:'management', title:'생산 현황을 파악하고\n계산 근거까지 확인합니다',
      description:'재작업과 생산 목표 미달 위험을 먼저 알려줍니다. 공정별 생산량을 원본 작업 이력으로 계산하고, 근거가 부족하면 필요한 데이터를 요청합니다.',
      alt:'생산 위험 브리핑, 공정별 생산량 비교와 답변의 계산 근거',
      steps:[
        ['생산 브리핑','재작업 증가, 계획 미달 위험, 재공 정체를 확인합니다.',[1,11,54,22]],
        ['생산량 비교','지난달과 이번 달의 공정별 생산량을 비교합니다.',[1,34,54,61]],
        ['계산 근거','생산 작업 이력에서 집계한 항목과 기간을 확인합니다. 자료가 없는 인력 정보는 추가로 요청합니다.',[56,11,43,84]]
      ]
    },
    {
      file:'service', title:'정비 상담에서 찾은 답을\n작업과 교육에 활용합니다',
      description:'비슷한 정비 사례를 살펴보고 경고등과 오류 코드에 관해 되물어 원인 후보를 좁힙니다. 검증된 작업 가이드를 상담과 교육에 활용합니다.',
      alt:'정비 상담 대화, 검증된 작업 가이드와 교육 과정',
      steps:[
        ['증상 확인','시동이 걸리지 않는다는 문의에 경고등과 오류 코드가 있는지 되묻습니다.',[1,11,52,37]],
        ['작업 안내','유사 사례로 원인 후보를 좁히고 검증된 점검 순서를 보여줍니다.',[54,11,45,50]],
        ['교육 연계','근거가 부족한 항목은 따로 표시하고 확인된 내용은 교육에 활용합니다.',[1,76,98,18]]
      ]
    }
  ];
  const tabs = $$('[role="tab"]');
  let selected = 0;
  function selectDemo(index) {
    selected = index;
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
    });
    const data = demos[index];
    $('#demo').setAttribute('aria-labelledby', tabs[index].id);
    $('.demo-info h3').textContent = data.title;
    $('.demo-info p').textContent = data.description;
    $('.screen img').srcset = 'assets/' + data.file + '-sm.webp 840w, assets/' + data.file + '.webp 1920w';
    $('.screen img').src = 'assets/' + data.file + '.webp';
    $('.screen img').alt = data.alt;
    $('.screen').setAttribute('aria-label', tabs[index].textContent + ' 예시 화면 확대');
    appear($('#demo'));
  }
  tabs.forEach((tab, i) => {
    tab.onclick = () => selectDemo(i);
    tab.onkeydown = event => {
      const move = {ArrowRight:(i+1)%tabs.length,ArrowLeft:(i+tabs.length-1)%tabs.length,Home:0,End:tabs.length-1};
      if (event.key in move) {
        event.preventDefault();
        selectDemo(move[event.key]);
        tabs[selected].focus();
      }
    };
  });

  const viewer = $('#viewer');
  const body = $('.viewer-body');
  $$('dialog').forEach(dialog => {
    dialog.querySelector('[data-close]').onclick = () => dialog.close();
    dialog.addEventListener('click', e => {
      if (e.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) dialog.close();
    });
  });
  viewer.addEventListener('close', () => body.replaceChildren());

  function showScreen(guided) {
    const data = demos[selected];
    $('#viewer-title').textContent = tabs[selected].textContent;
    body.innerHTML = '<figure><div class="stage"><div class="frame"></div></div><figcaption>재구성 예시 · 합성 데이터</figcaption></figure>';
    const image = $('.screen img').cloneNode();
    image.removeAttribute('srcset');
    image.removeAttribute('sizes');
    image.loading = 'eager';
    const stage = $('.stage');
    const frame = $('.frame');
    frame.append(image);
    viewer.showModal();
    if (guided) {
      frame.insertAdjacentHTML('beforeend', '<mark aria-hidden="true"></mark>');
      $('.stage').insertAdjacentHTML('afterend', '<div class="walk"><div aria-live="polite"><strong></strong><span></span></div><button class="button primary"></button></div>');
      let step = 0;
      function advance() {
        if (step >= data.steps.length) return viewer.close();
        const [title, text, box] = data.steps[step++];
        frame.style.setProperty('--scene-width', Math.min(188, 10000 / (box[2] + 4)) + '%');
        ['left','top','width','height'].forEach((key,i) => $('.stage mark').style[key] = box[i] + '%');
        stage.scrollLeft = frame.clientWidth * (box[0] + box[2] / 2) / 100 - stage.clientWidth / 2;
        $('.walk strong').textContent = step + ' / ' + data.steps.length + '  ' + title;
        $('.walk span').textContent = text;
        $('.walk button').textContent = step === data.steps.length ? '시연 종료' : '다음';
      }
      $('.walk button').onclick = advance;
      advance();
    } else {
      stage.tabIndex = 0;
      stage.setAttribute('aria-label', '예시 화면 확대 보기');
      frame.style.setProperty('--scene-width', '200%');
    }
  }
  $('.screen').onclick = () => showScreen(false);
  $('#try-demo').onclick = () => showScreen(true);

  $$('[data-film]').forEach(button => {
    button.onclick = () => {
      const film = button.dataset.film;
      $('#viewer-title').textContent = film === 'overview' ? 'EXPAI 소개 영상' : '구성 방식별 기능 비교';
      const video = document.createElement('video');
      video.src = 'assets/' + film + '.mp4';
      video.controls = video.playsInline = true;
      video.setAttribute('aria-label', $('#viewer-title').textContent + ' (무음, 화면 내 자막)');
      body.replaceChildren(video);
      viewer.showModal();
      video.play().catch(() => { /* Native controls remain available. */ });
    };
  });

  const inquiry = $('#inquiry');
  const help = [
    '설비 신호와 작업 이력으로 AI 에이전트를 어디에 활용할 수 있을지 함께 살펴봅니다.',
    '관심 있는 업무를 알려주시면 재구성한 예시 화면으로 시연합니다.',
    '진단과 실증부터 다른 사업장으로의 확장까지 단계별로 함께 설계합니다.'
  ];
  $$('[data-inquiry]').forEach((button,i) => button.onclick = () => {
    $('#inquiry-title').textContent = button.dataset.inquiry;
    $('#subject-help').textContent = help[i];
    inquiry.showModal();
  });
  $('#inquiry form').onsubmit = event => {
    event.preventDefault();
    const data = new FormData(event.target);
    const subject = '[EXPAI ' + $('#inquiry-title').textContent + '] ' + data.get('from').trim();
    const message = '보내는 분  ' + data.get('from') + '\r\n회신 이메일  ' + data.get('email') + '\r\n\r\n' + data.get('message');
    location.href = 'mailto:exp-ai@exp-ai.io?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(message);
  };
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
      link.innerHTML = '<time></time><span></span><b></b><svg aria-hidden="true"><use href="#diagonal"/></svg><span class="sr">원문 보기 (새 창)</span>';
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
