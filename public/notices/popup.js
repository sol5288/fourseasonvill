// Shared by the finished homepage and the ten design previews.
const showNotice = (() => {
  const base = new URL('.', document.currentScript.src);
  const dialog = document.querySelector('dialog.notice');
  const manual = dialog.hasAttribute('data-manual');
  const icon = path => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;
  const arrow = icon('M3 12h18m-8-8 8 8-8 8');
  const expand = icon('M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6');
  const plus = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16"/><path class="notice-vertical" d="M12 4v16"/></svg>';
  const restore = icon('M4 9h5V4m6 0v5h5m0 6h-5v5m-6 0v-5H4');
  const mark = window.makeBulletins
    ? '<img class="notice-mark" src="assets/heritage/logo-transparent.webp" alt="">'
    : '<img class="notice-mark" src="assets/mark.svg" alt="">';
  const handset = '<svg viewBox="0 0 24 24" role="img" aria-label="📞"><path d="M7.5 3H4a1.5 1.5 0 0 0-1.5 1.7c1 8.5 8.3 15.8 16.8 16.8A1.5 1.5 0 0 0 21 20v-3.5L16 14l-2.1 2.1a16.5 16.5 0 0 1-6-6L10 8Z"/></svg>';
  const direct = `${handset} 주택사업부 직통번호: <b>266-9970</b>`;
  const thanks = `
    <p class="notice-kicker">${mark} 포시즌 1차 현장 100% 분양 완료!</p>
    <h3>진심으로 <em>감사드립니다.</em></h3>`;
  const cards = [
    {
      image: '../staged/exterior-1.webp',
      alt: '저녁 불빛이 비치는 붉은 벽돌집 외관 연출 사진',
      phone: direct,
      body: `${thanks}
        <p>1차 완판의 감동을 이어, 포시즌 2차 현장 (총 50세대)<br>
        폭발적인 관심 속 <strong>31세대 계약 완료!</strong></p>
        <p class="notice-lead">이제 남은 기회는 <strong>단 19세대!</strong></p>
        <p class="notice-date">2027년 4월 입주 시작 <span>(현재 공사 활기차게 진행 중!)</span></p>
        <details>
          <summary>맞춤 설계와 시공 안내 ${plus}</summary>
          <p><strong>1:1 맞춤형 개별 설계 &amp; 인테리어 커스텀 가능</strong><br>
          건축사·디자이너 전담 설계 미팅을 통한 나만의 드림하우스</p>
          <p><strong>20년 전통의 신뢰 기업, 삼성ENC 직영 책임 시공</strong><br>
          건축·설계·디자인 전담팀 본사 직속 상주<br>
          분양 후 사라지는 대행사가 아닌, 끝까지 책임지는 사후관리</p>
          <p>현장과 사무실을 꼭 직접 확인하시고<br>
          가장 확실하고 현명한 선택을 시작하세요!</p>
        </details>`
    },
    {
      image: 'letter.webp',
      alt: '건축 스케치 위에 놓인 포시즌의 감사 편지',
      phone: direct,
      body: `${thanks}
        <p>1차 완판의 열기를 이어 포시즌 2차 현장(총 50세대) 역시
        폭발적인 관심 속에 <strong>31세대 계약 완료</strong>를 달성했습니다!</p>
        <p class="notice-lead">이제 남은 기회는 <strong>단 19세대!</strong></p>
        <p>현재 공사가 활기차게 진행 중이며, <strong>2027년 4월</strong>부터 입주가 시작됩니다.</p>
        <details>
          <summary>감사 편지 이어 읽기 ${plus}</summary>
          <p>건축사·디자이너와의 전담 설계 미팅을 통해
          1:1 개별 설계 및 인테리어 커스텀이 가능한
          나만의 맞춤형 전원주택을 완성할 수 있습니다.</p>
          <p>저희 삼성 ENC는 20년 전통의 탄탄한 기업으로,
          모든 건축·설계·디자인 팀이 본사 직속으로 상주하며 직접 시공합니다.
          분양 후 사라지는 일반 대행사가 아닌,
          입주 후까지 끝까지 책임지는 확실한 사후관리를 약속드립니다.</p>
          <p>현장과 사무실을 꼭 직접 방문하셔서 눈으로 확인하시고,
          가장 후회 없는 현명한 선택을 시작해 보세요!</p>
        </details>`
    },
    {
      image: '03.webp',
      alt: '포시즌 2차 부지. 지석초등학교, 편의점. 빨간색은 분양완료, 회색은 잔여세대.',
      body: `${mark}
        <h3>포시즌 <em>2차 부지</em></h3>
        <p class="notice-places">지석초등학교, 편의점</p>
        <div class="notice-key"><span>분양완료</span><span>잔여세대</span></div>`
    },
    {
      image: '04.webp',
      alt: '계약완료, 잔여세대와 상담가능 위치가 표시된 포시즌 2차 분양 현황도',
      phone: '포시즌 2차 현장 | 분양 상담 문의 ☎ <b>266-9970</b>',
      chart: `
        <div class="notice-chart">
          <p>포시즌 2차 현장 (총 50세대)</p>
          <div class="notice-blocks" aria-hidden="true">${'<i></i>'.repeat(50)}</div>
          <div><strong>31세대</strong> 계약 완료!🎉</div>
          <div><strong>잔여 19세대</strong><span>새로운 주인을 기다립니다!</span></div>
        </div>`,
      body: `
        <p class="notice-kicker">${mark} 포시즌 1차 현장 분양완료!</p>
        <h3>진심으로 <em>감사드립니다</em></h3>
        <p class="notice-lead">총 10개월 만에 이뤄낸<br>기적 같은 분양 신화!</p>
        <p>총 50세대 중 <strong>31개 계약 완료</strong> | <strong>잔여 19세대</strong> 분양 중<br>
        10개월 만의 놀라운 성과, 지금 기회를 잡으세요!</p>
        <p>기적의 10개월, 고객 여러분의 성원에 감사드립니다!</p>`
    }
  ];
  dialog.innerHTML = `
    <button type="button" data-close aria-label="공지 닫기">${icon('M5 5l14 14M19 5 5 19')}</button>
    <div class="notice-body">
      <div class="notice-art">
        <div class="notice-stage" tabindex="-1">
          <picture><img draggable="false" alt=""></picture>
        </div>
        <div class="notice-illustration">연출 이미지</div>
        <button type="button" data-notice-original hidden aria-pressed="false"></button>
        <button type="button" data-notice-zoom aria-pressed="false">${expand}${restore}<span></span></button>
      </div>
      <div class="notice-scroll" tabindex="0" autofocus>
        <div class="notice-story"></div>
      </div>
    </div>
    <div class="notice-actions">
      <a href="tel:031-266-9970" class="notice-phone"></a>
      <button type="button" class="notice-map-link">배치도 확대 ${expand}</button>
      <div class="notice-controls">
        <button type="button" data-today>${icon('M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20M7 12l3.5 3.5L17 9')}오늘 하루 보지 않기</button>
        <span aria-live="polite" aria-atomic="true" class="notice-count"></span>
        <button type="button" data-prev-notice aria-label="이전 공지">${arrow}</button>
        <button type="button" data-next-notice aria-label="다음 공지">${arrow}</button>
      </div>
    </div>`;

  const get = selector => dialog.querySelector(selector);
  const body = get('.notice-body');
  const viewport = get('.notice-scroll');
  const stage = get('.notice-stage');
  const picture = get('picture');
  const img = get('picture img');
  const phone = get('.notice-phone');
  const mapLink = get('.notice-map-link');
  const zoom = get('[data-notice-zoom]');
  const close = get('[data-close]');
  const today = get('[data-today]');
  const small = matchMedia('(max-width: 619px)');
  const compare = get('[data-notice-original]');
  const legend = get('.notice-illustration');
  const originals = {
    dusk:'exterior-1','dusk-portrait':'exterior-1','exterior-1':'exterior-1','exterior-2':'exterior-2',
    room:'interior-11',picnic:'interior-12',dining:'interior-1'
  };
  let pair;
  function showVersion(original) {
    img.src = original ? pair.original : pair.staged;
    img.alt = original ? '포시즌 현장 원본 사진' : pair.alt;
    compare.setAttribute('aria-pressed', String(original));
    compare.innerHTML = original ? '<span>원본 사진</span> 연출 보기' : '<span>연출 사진</span> 원본 보기';
    legend.textContent = original ? '원본 사진' : '연출 사진';
  }
  compare.addEventListener('click', () => showVersion(compare.getAttribute('aria-pressed') !== 'true'));
  function setArtwork(card) {
    const art = index === 0 ? document.body.dataset.art : index === 1 ? document.body.dataset.letter : null;
    const file = art ? originals[art] : index === 0 ? 'exterior-1' : null;
    let src = new URL(card.image, base).href;
    let alt = card.alt;
    if (art && art !== 'letter') {
      const folder = art.startsWith('exterior') ? '../staged/' : '../edition9/assets/';
      src = new URL(folder + art + '.webp', base).href;
      alt = art === 'dining' ? '햇살이 닿는 식탁' : document.body.dataset.alt;
    }
    const assets = document.body.dataset.art ? new URL('../edition9/assets/', base) : new URL('assets/', document.baseURI);
    pair = file ? {staged:src, alt, original:new URL(file + '.webp', assets).href} : null;
    compare.hidden = !pair;
    if (pair) showVersion(false);
    else {
      img.src = src;
      img.alt = alt;
      legend.textContent = '연출 이미지';
    }
  }
  zoom.firstElementChild.classList.add('notice-expand');
  zoom.children[1].classList.add('notice-restore');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0;
  let enlarged = false;
  let returnFocus;
  let scrollPosition = 0;
  today.hidden = manual;

  function setZoom(on, x=.5, y=.5) {
    const label = ['이미지 확대','이미지 확대','배치도 확대','분양 현황도 보기'][index];
    if (on) {
      returnFocus = document.activeElement;
      scrollPosition = body.scrollTop;
    }
    enlarged = on;
    dialog.classList.toggle('is-enlarged', on);
    zoom.setAttribute('aria-pressed', String(on));
    zoom.title = on ? '축소하기' : label;
    zoom.setAttribute('aria-label', zoom.title);
    get('[data-notice-zoom] span').textContent = index === 3 && !on ? label : '';
    close.setAttribute('aria-label',on ? '확대 보기 닫기' : '공지 닫기');
    stage.tabIndex = on ? 0 : -1;
    if (on) {
      stage.scrollTo(x*stage.scrollWidth-stage.clientWidth/2, y*stage.scrollHeight-stage.clientHeight/2);
      stage.focus({preventScroll:true});
    } else if (returnFocus) {
      body.scrollTop = scrollPosition;
      returnFocus.focus({preventScroll:true});
      returnFocus = null;
    }
  }

  function display(number) {
    index = (number+cards.length)%cards.length;
    const card = cards[index];
    dialog.dataset.poster = String(index+1);
    get('.notice-chart')?.remove();
    if (card.chart) stage.insertAdjacentHTML('afterend', card.chart);
    setArtwork(card);
    get('.notice-story').innerHTML = card.body;
    phone.hidden = !card.phone;
    phone.innerHTML = card.phone ? `<span>${card.phone}</span>${arrow}` : '';
    mapLink.hidden = index !== 2;
    get('.notice-count').innerHTML = `0${index+1}<i></i><span>0${cards.length}</span>`;
    setZoom(false);
    body.scrollTop = viewport.scrollTop = 0;
    if (window.makeBulletins && get('details')) {
      const details = get('details');
      details.querySelector('summary').remove();
      const full = document.createElement('div');
      full.className = 'expanded-copy';
      full.append(...details.children);
      details.replaceWith(full);
    }
    get('details')?.addEventListener('toggle', event => {
      const details = event.target;
      const scroll = small.matches ? body : viewport;
      const top = details.getBoundingClientRect().top - scroll.getBoundingClientRect().top;
      const inset = small.matches ? 52 : 12;
      scroll.scrollTo({top:details.open ? scroll.scrollTop+top-inset : 0, behavior:motion.matches?'instant':'smooth'});
    });
  }

  function read(number) {
    if (dialog.open) return;
    display(number);
    dialog.show();
    body.scrollTop = 0;
  }
  function change(by) {
    const restore = !get('.notice-controls').contains(document.activeElement);
    display(index+by);
    if (restore) get('[data-next-notice]').focus({preventScroll:true});
  }
  function dismiss() {
    if (enlarged) setZoom(false);
    else dialog.close();
  }
  close.addEventListener('click', dismiss);
  dialog.addEventListener('cancel', event=>{
    if (enlarged) { event.preventDefault(); setZoom(false); }
  });
  dialog.addEventListener('click', event=>{
    if (event.target !== dialog) return;
    const r=dialog.getBoundingClientRect();
    if (event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom) dismiss();
  });
  get('[data-prev-notice]').addEventListener('click',()=>change(-1));
  get('[data-next-notice]').addEventListener('click',()=>change(1));
  dialog.addEventListener('keydown', event=>{
    if (event.key === 'Escape' && enlarged) {
      event.preventDefault();
      event.stopPropagation();
      setZoom(false);
      return;
    }
    if (event.altKey || event.ctrlKey || event.metaKey || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.stopPropagation();
    if (!enlarged) {
      event.preventDefault();
      change(event.key==='ArrowLeft' ? -1 : 1);
    }
  });
  zoom.addEventListener('click',()=>setZoom(!enlarged));
  mapLink.addEventListener('click',()=>setZoom(true));
  stage.addEventListener('click',event=>{
    if (didDrag) return;
    if (pair && !enlarged) {
      compare.click();
      return;
    }
    const r=picture.getBoundingClientRect();
    setZoom(!enlarged,(event.clientX-r.left)/r.width,(event.clientY-r.top)/r.height);
  });

  // Let touch scrolling pan the enlarged image. Support dragging with a mouse as well.
  let start = null;
  let didDrag = false;
  body.addEventListener('pointerdown',event=>{
    didDrag=false;
    start=null;
    if (event.button!==0 || !event.isPrimary || event.target.closest('button,summary,a')) return;
    if (enlarged && event.pointerType!=='mouse') return;
    if (!enlarged && event.pointerType==='mouse' && !stage.contains(event.target)) return;
    start={id:event.pointerId,x:event.clientX,y:event.clientY,left:stage.scrollLeft,top:stage.scrollTop};
  });
  body.addEventListener('pointermove',event=>{
    if (!start || start.id!==event.pointerId) return;
    const dx=event.clientX-start.x, dy=event.clientY-start.y;
    if (!didDrag && Math.hypot(dx,dy)>8) {
      didDrag=true;
      stage.setPointerCapture(event.pointerId);
    }
    if (didDrag && enlarged) stage.scrollTo(start.left-dx,start.top-dy);
  });
  body.addEventListener('pointercancel',()=>{start=null;});
  body.addEventListener('pointerup',event=>{
    if (!start || start.id!==event.pointerId) return;
    const dx=event.clientX-start.x, dy=event.clientY-start.y;
    if (!enlarged && Math.abs(dx)>42 && Math.abs(dx)>Math.abs(dy)*1.4) change(dx<0?1:-1);
    start=null;
  });
  // Compact windows never lock the page. Only a request for the full text opens the reader.
  const windows = createNoticeWindows({base, cards, reader:dialog, read, manual});
  today.addEventListener('click',()=>windows.quiet(index));
  document.addEventListener('keydown',event=>{
    if(event.key!=='Escape' || event.defaultPrevented || !dialog.open || document.querySelector('dialog:modal')) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    dismiss();
  });
  return Object.assign(()=>windows.open(), {read:windows.detail});
})();
