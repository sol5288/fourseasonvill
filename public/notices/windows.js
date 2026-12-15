// Independent summaries share the four full announcements and the site's existing detail reader.
function createNoticeWindows({base, cards, reader, read, manual}) {
  const lab = document.body.hasAttribute('data-art');
  const params = new URLSearchParams(location.search);
  const preview = manual || params.has('preview');
  const prefix = document.body.dataset.concept ? 'fs-nine-phase2' : 'fs-phase2';
  const date = () => new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul'}).format(new Date());
  const names = ['분양 안내','감사 편지','단지 배치도','계약 현황'];
  const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const cross = icon('M5 5l14 14M19 5 5 19');
  const arrow = icon('M3 12h18m-7-7 7 7-7 7');
  const clock = icon('M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20M7.5 12l3 3 6-6');
  const prints = window.makeBulletins?.({base, icon, clock, cross});
  const row = document.createElement('div');
  row.className = 'notice-windows';
  if (prints) row.dataset.print = prints.id;
  row.setAttribute('role','region');
  row.setAttribute('aria-label','포시즌 분양 공지');
  row.hidden = true;
  const art = document.body.dataset.art;
  const images = [
    lab && !art.startsWith('exterior') ? '../edition9/assets/'+art+'.webp' : '../staged/small/exterior-1.webp',
    'mini-letter.webp',
    'mini-village.webp',
    '../staged/small/interior-8.webp'
  ];
  function summary(card,i) {
    if (prints && i < 2) return prints.render(card, i, names[i]);
    const copy = document.createElement('div');
    copy.innerHTML = card.body + (card.chart || '');
    const headline = copy.querySelector(['.notice-lead','h3','h3','.notice-blocks + div'][i]);
    const title = headline.textContent.replace('🎉','').trim();
    return `<div class="notice-mini" role="group" aria-label="${names[i]}" data-id="${i+1}">
      <button type="button" data-dismiss aria-label="${names[i]} 닫기">${cross}</button>
      <button type="button" data-read aria-haspopup="dialog" aria-label="${names[i]} · ${title} · ${i===2?'배치도 보기':'자세히 보기'}">
        <span class="mini-visual" aria-hidden="true"><img loading="lazy" src="${new URL(images[i],base)}" alt="" draggable="false"></span>
        <span class="mini-label"><b aria-hidden="true">0${i+1}</b>${names[i]}</span>
        <span class="mini-title">${title}</span>
        <span class="mini-link">${i===2?'배치도 보기':'자세히 보기'} ${icon('M5 19 19 5M5 5h14v14')}</span>
      </button>
      <button type="button" data-quiet aria-label="${names[i]} 오늘 하루 보지 않기">${clock}오늘 하루 보지 않기</button>
    </div>`;
  }
  row.innerHTML = `<div class="mini-list">${cards.map(summary).join('')}</div>
    <div class="mini-tools">
      <div class="mini-turn">
        <button type="button" data-prev-window aria-label="이전 공지 목록">${arrow}</button>
        <span aria-live="polite"></span>
        <button type="button" data-next-window aria-label="다음 공지 목록">${arrow}</button>
      </div>
      <button type="button" data-hide-all>모두 닫기 ${cross}</button>
    </div>`;
  reader.before(row);
  const panels = Array.from(row.querySelector('.mini-list').children);
  const turns = row.querySelector('.mini-turn');
  const wide = matchMedia('(min-width: 1000px) and (min-height: 660px), (min-width: 1220px) and (max-height: 659px)');
  const pair = matchMedia(prints ? '(min-width: 640px)' : '(min-width: 600px)');
  const count = () => wide.matches && !prints ? 4 : pair.matches ? 2 : 1;
  let available = [];
  let page = 0;
  let suspended = false;
  let startY = 0;
  let origin;
  function remember(key,allDay=false) {
    if (preview) return;
    try { (allDay ? localStorage : sessionStorage).setItem(prefix+key,date()); } catch {}
  }
  function seen(key,allDay=false) {
    if (preview) return false;
    try { return (allDay ? localStorage : sessionStorage).getItem(prefix+key)===date(); }
    catch { return false; }
  }
  function pageCount() { return Math.ceil(available.length/count()); }
  function refresh() {
    const limit = count();
    page = Math.max(0, Math.min(page,pageCount()-1));
    const visible = available.slice(page*limit,(page+1)*limit);
    panels.forEach((panel,i)=>panel.hidden=!visible.includes(i));
    row.hidden = !available.length || reader.open || suspended;
    row.dataset.visible = visible.length;
    if (prints) row.dataset.sheet = visible.some(i=>i<2) ? 'text' : 'maps';
    turns.hidden = pageCount()<=1;
    turns.querySelector('span').textContent = (page+1)+' / '+pageCount();
    if (prints && pageCount()>1) {
      const next = (page+1)%pageCount()*limit;
      const label = available.slice(next,next+limit).map(i=>names[i]).join(' · ');
      const button = turns.querySelector('[data-next-window]');
      button.dataset.to = label;
      button.title = label;
    }
    row.querySelector('[data-hide-all]').hidden = available.length<=1;
  }
  function turn(by) {
    if (pageCount()<=1) return;
    page = (page+by+pageCount())%pageCount();
    refresh();
  }
  function open(automatic=false) {
    if (reader.open) reader.close();
    startY = automatic ? 0 : scrollY;
    suspended = false;
    page = 0;
    row.querySelectorAll('.print-scroll').forEach(el=>el.scrollTop=0);
    available = panels.map((_,i)=>i).filter(i=>!automatic ||
       (!seen('-dismiss-'+i) && !seen('-quiet-'+i,true)));
    refresh();
  }
  function closeAll() {
    remember('-posters-seen');
    available = [];
    refresh();
  }
  function dismiss(i,quiet) {
    remember((quiet?'-quiet-':'-dismiss-')+i,quiet);
    available = available.filter(n=>n!==i);
    if (reader.open) reader.close();
    refresh();
    if (!row.hidden) row.querySelector('.mini-list > :not([hidden]) [data-read]')?.focus({preventScroll:true});
  }
  function detail(i) {
    if (!available.length) open();
    const position = available.indexOf(i);
    if (position!==-1) page=Math.floor(position/count());
    origin = panels[i].querySelector('[data-read]');
    row.hidden = true;
    read(i);
  }
  function back() {
    refresh();
    if (!row.hidden && origin?.getClientRects().length) origin.focus({preventScroll:true});
    origin = null;
  }
  reader.addEventListener('close',back);
  panels.forEach((panel,i)=>{
    panel.querySelector('[data-read]').onclick=()=>detail(i);
    panel.querySelector('[data-dismiss]').onclick=()=>dismiss(i,false);
    panel.querySelector('[data-quiet]').onclick=()=>dismiss(i,true);
  });
  row.querySelector('[data-hide-all]').onclick=closeAll;
  turns.querySelector('[data-next-window]').onclick=()=>turn(1);
  turns.querySelector('[data-prev-window]').onclick=()=>turn(-1);
  let start;
  row.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null;},{passive:true});
  row.addEventListener('touchcancel',()=>{start=null;});
  row.addEventListener('touchend',e=>{
    if(!start) return;
    const dx=e.changedTouches[0].clientX-start.clientX;
    const dy=e.changedTouches[0].clientY-start.clientY;
    start=null;
    if(Math.abs(dx)>36 && Math.abs(dx)>Math.abs(dy)*1.4) turn(dx<0?1:-1);
  },{passive:true});
  row.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();
    e.stopPropagation();
    turn(e.key==='ArrowLeft'?-1:1);
    if(!row.contains(document.activeElement)||!document.activeElement.getClientRects().length)
      row.querySelector('.mini-list > :not([hidden]) [data-read]')?.focus({preventScroll:true});
  });
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape'||row.hidden||document.querySelector('dialog:modal'))return;
    e.preventDefault();
    e.stopImmediatePropagation();
    closeAll();
  });
  function followPage(y) {
    if (!available.length || reader.open) return;
    const away = Math.abs(y-startY) > 85;
    if (away===suspended) return;
    suspended=away;
    refresh();
  }
  addEventListener('scroll',()=>followPage(scrollY),{passive:true});
  if (lab) {
    const home=document.querySelector('iframe.home');
    addEventListener('message',event=>{
      if (event.source!==home.contentWindow) return;
      if (event.origin!==location.origin && !(location.protocol==='file:' && event.origin==='null')) return;
      if (typeof event.data?.homeModal==='boolean') {
        document.body.classList.toggle('in-home-dialog',event.data.homeModal);
      }
      if (typeof event.data?.homeAway==='boolean') followPage(event.data.homeAway ? 100 : 0);
    });
  }
  wide.addEventListener('change',refresh);
  pair.addEventListener('change',refresh);
  document.querySelectorAll('[data-notice]').forEach(b=>b.addEventListener('click',()=>open()));
  const explicit=location.hash==='#news';
  if (lab || explicit) open(lab);
  else if (!preview && (!location.hash || location.hash==='#home') && !seen('-posters-seen') && !seen('-hidden-date',true)) open(true);
  return {open, detail, quiet:i=>dismiss(i,true)};
}
