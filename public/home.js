const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const mod = (index, count) => ((index % count) + count) % count;
const two = number => String(number).padStart(2, '0');
const pressed = (button, active) => button.setAttribute('aria-pressed', String(active));

function fade(element) {
  if (!reduced.matches) {
    element.animate([{opacity:.35}, {opacity:1}], {duration:440, easing:'ease-out'});
  }
}

// 사진을 바꿀 때 새 사진을 받는 동안 이전 사진이 그대로 남아 보이지 않도록 로딩 상태를 표시한다.
const waiting = new WeakSet();
function settle(img) {
  const box = img.parentElement;
  if (img.complete && img.naturalWidth) {
    box.classList.remove('is-loading');
    return;
  }
  box.classList.add('is-loading');
  if (waiting.has(img)) return;
  waiting.add(img);
  const done = () => {
    img.removeEventListener('load', done);
    img.removeEventListener('error', done);
    waiting.delete(img);
    box.classList.remove('is-loading');
    fade(img);
  };
  img.addEventListener('load', done);
  img.addEventListener('error', done);
}
function preload(...sources) {
  for (const src of sources) if (src) new Image().src = src;
}

function onSwipe(element, change) {
  let start = null;
  element.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive:true});
  element.addEventListener('touchcancel', () => { start = null; });
  element.addEventListener('touchend', event => {
    if (!start || event.touches.length) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.6) change(dx < 0 ? 1 : -1);
  }, {passive:true});
}

const mast = one('.mast');
const home = one('#home');
const scenery = one('.scenery');
const signature = one('.signature');
const sections = all('.mast nav a').map(link => ({link, section: one(link.hash)}));
let tick = false;
function updatePage() {
  const y = Math.max(0, scrollY);
  const h = home.offsetHeight;
  const active = sections.filter(({section}) => section.getBoundingClientRect().top <= innerHeight * .36).pop();
  mast.classList.toggle('solid', y > 65);
  for (const item of sections) {
    if (item === active) item.link.setAttribute('aria-current', 'location');
    else item.link.removeAttribute('aria-current');
  }
  if (y <= h) {
    scenery.style.setProperty('--offset', (reduced.matches ? 0 : y*.15) + 'px');
    signature.style.setProperty('--lift', (reduced.matches ? 0 : -y*.085) + 'px');
  }
  tick = false;
}
function requestUpdate() {
  if (!tick) {
    tick = true;
    requestAnimationFrame(updatePage);
  }
}
updatePage();
addEventListener('scroll', requestUpdate, {passive:true});
addEventListener('resize', requestUpdate);
reduced.addEventListener('change', requestUpdate);

const menu = one('.menu');
const booking = one('.booking');
const viewer = one('.viewer');
const notice = one('.notice');
const drawers = [menu, booking, notice];
one('[data-menu]').addEventListener('click', () => menu.showModal());
all('[data-book]').forEach(button => button.addEventListener('click', () => {
  if (menu.open) menu.close();
  if (notice.open) notice.close();
  booking.showModal();
  booking.scrollTop = 0;
}));
for (const dialog of [menu, booking, viewer]) {
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
  dialog.querySelectorAll('a[href^="#"]').forEach(link => link.addEventListener('click', () => dialog.close()));
}

const photos = photoTour.list;
const scenes = all('.scene');
const thumbs = all('[data-scene]');
const sceneNames = ['거실', '다이닝룸', '테라스', '외관'];
const sceneFiles = ['interior-4', 'interior-1', 'interior-8', 'exterior-1'];
let scene = 0;
function switchScene(next) {
  scene = mod(next, scenes.length);
  home.dataset.cover = scene;
  scenes.forEach((image, i) => {
    image.classList.toggle('active', i === scene);
    image.setAttribute('aria-hidden', String(i !== scene));
    pressed(thumbs[i], i === scene);
  });
  one('.thumbnails p span').textContent = sceneNames[scene] + ' · 연출 사진';
  one('.scene-info').hidden = scene === 0;
  if (scene) {
    one('.scene-info p').textContent = ['','볕이 드는 식탁','해 질 녘의 테라스','붉은 벽돌집'][scene];
    fade(one('.scene-info'));
  }
}
thumbs.forEach((button,i) => button.addEventListener('click', () => switchScene(i)));
onSwipe(home, step => switchScene(scene + step));
all('#home .photo-hit, .thumbnails [data-original]').forEach(button =>
  button.addEventListener('click', () => openPhoto(sceneFiles[scene])));
all('[data-image]').forEach(button => button.addEventListener('click', () => openPhoto(button.dataset.image)));

const stage = one('.photo-open img');
const categories = all('[data-room]');
const overview = one('#overview');
const toggleOverview = one('.index-button');
let currentPhoto = 0;
function showPhoto(next, animate = true) {
  const direction = Math.sign(next - currentPhoto);
  currentPhoto = mod(next, photos.length);
  const image = photos[currentPhoto];
  categories.forEach(tab => pressed(tab, tab.dataset.room === image.room));
  stage.src = image.src;
  settle(stage);
  if (animate) preload(photos[mod(currentPhoto + 2, photos.length)].src, photos[mod(currentPhoto - 2, photos.length)].src);
  stage.alt = image.caption + ' 연출 사진';
  one('.photo-open').setAttribute('aria-label', image.caption + ' 원본 사진 보기');
  one('.caption').textContent = image.caption;
  one('.room-caption .count').textContent = two(currentPhoto + 1) + ' / ' + photos.length;
  for (const peek of all('[data-step]')) {
    const near = photos[mod(currentPhoto + Number(peek.dataset.step), photos.length)];
    peek.querySelector('img').src = near.src;
    peek.setAttribute('aria-label', near.caption + ' 보기');
  }
  if (animate && !reduced.matches) {
    const rail = one('.reel');
    rail.getAnimations().forEach(a => a.cancel());
    rail.animate([{transform:'translateX(' + direction*5 + '%)',opacity:.56}, {transform:'translateX(0)',opacity:1}],
      {duration:460,easing:'cubic-bezier(.2,.72,.21,1)'});
  }
}
function thumbnail(item, callback) {
  const button = document.createElement('button');
  button.type = 'button';
  const img = document.createElement('img');
  img.loading = 'lazy';
  img.alt = item.caption + (item.original ? ' 연출 사진' : '');
  img.src = item.small;
  button.append(img);
  button.addEventListener('click', callback);
  return button;
}
categories.forEach(button => button.addEventListener('click', () => {
  const room = button.dataset.room;
  const advance = photos[currentPhoto].room === room && photos[currentPhoto+1]?.room === room;
  showPhoto(advance ? currentPhoto + 1 : photos.findIndex(photo => photo.room === room));
}));
all('[data-move]').forEach(button => button.addEventListener('click', () => showPhoto(currentPhoto + Number(button.dataset.move))));
one('.photo-open').addEventListener('click', () => openPhoto(photos[currentPhoto].file, true));
all('[data-step]').forEach(el => el.addEventListener('click', () => showPhoto(currentPhoto + Number(el.dataset.step))));
onSwipe(one('.reel'), by => showPhoto(currentPhoto + by));
toggleOverview.addEventListener('click', () => {
  if (!overview.childElementCount) {
    for (const item of photos) {
      const tile = thumbnail(item, () => openPhoto(item.file, true));
      tile.setAttribute('aria-label', item.caption + ' 원본 사진 보기');
      overview.append(tile);
    }
  }
  overview.hidden = !overview.hidden;
  toggleOverview.setAttribute('aria-expanded', String(!overview.hidden));
  toggleOverview.querySelector('span').textContent = overview.hidden ? '연출 사진 20장 보기' : '전체 사진 접기';
  one('#spaces').scrollIntoView({block:'start', behavior:'instant'});
});
if (new URLSearchParams(location.search).get('photos') === 'all') toggleOverview.click();
showPhoto(0, false);

const plans = [
  {area:30, title:'거실과 주방이 이어지는 1층', text:'아일랜드 너머로 식탁이 놓이고, 거실 창을 따라 오후의 빛이 길게 들어옵니다.', caption:'1층 평면도 · 30평', src:'assets/floorplan-1.jpg', pins:[
    [16,69,'거실','interior-4'], [38,33,'식탁','interior-1'],
    [31,61,'주방','interior-17'], [80,27,'침실','interior-7'], [70,64,'계단','interior-15']
  ]},
  {area:12, title:'테라스와 맞닿은 2층', text:'계단 위 두 방과 욕실이 있는 층입니다. 유리문을 열면 18평 테라스로 이어집니다.', caption:'2층 평면도 · 12평', src:'assets/floorplan-2.jpg', pins:[
    [26,26,'침실','interior-10'], [26,74,'방','interior-6'],
    [48,67,'욕실','interior-14'], [78,46,'테라스','interior-12']
  ]},
];
const floorButtons = all('[data-floor]');
const planImage = one('.floor-visual img');
const pins = one('.pins');
let level = 0;
function showPlan(index, animate = true) {
  level = index;
  floorButtons.forEach((button,i) => pressed(button, i === level));
  const item = plans[level];
  one('.area').textContent = item.area;
  one('.level-copy h3').textContent = item.title;
  one('.level-copy p').textContent = item.text;
  planImage.src = item.src;
  settle(planImage);
  planImage.alt = item.caption;
  pins.replaceChildren();
  for (const [x,y,label,file] of item.pins) {
    const pin = document.createElement('button');
    pin.type = 'button';
    pin.dataset.pin = file;
    pin.style.setProperty('--x', x+'%');
    pin.style.setProperty('--y', y+'%');
    pin.setAttribute('aria-label', label+' 사진 보기');
    pin.setAttribute('aria-haspopup', 'dialog');
    pin.innerHTML = '<svg aria-hidden="true"><use href="#plus"/></svg><span>'+label+'</span>';
    pin.addEventListener('click', () => openPhoto(file, false, false));
    pins.append(pin);
  }
  if (animate) fade(one('.floor-visual'));
}
floorButtons.forEach((button,i) => button.addEventListener('click', () => showPlan(i)));
one('.plan-open').addEventListener('click', () => openViewer(plans, level, true));
showPlan(0, false);

const fieldPhotos = [
  ['structure', 'site-lane', '단지 내부 전경'],
  ['structure', 'lifting', '크레인 자재 운반 · AI 보정'],
  ['structure', 'crew', '골조 위 작업 모습'],
  ['structure', 'formwork', '벽체 거푸집과 철근'],
  ['structure', 'concrete', '콘크리트 벽과 출입구'],
  ['finish', 'living', '거실 창호와 간접조명 · AI 보정'],
  ['finish', 'kitchen', '주방 가구 설치 · AI 보정'],
  ['finish', 'shelves', '중정 옆 붙박이 선반 · AI 보정'],
  ['finish', 'terrace-room', '테라스와 이어지는 방 · AI 보정'],
  ['finish', 'dressing', '드레스룸 수납장과 거울 · AI 보정'],
  ['finish', 'platform', '평상 침실과 간접조명 · AI 보정'],
  ['finish', 'entrance', '현관에서 이어지는 주방 · AI 보정']
].map(([group, file, caption]) => {
  const name = file+'.webp'+(group === 'finish' ? '?v=2' : '');
  return {group, file, caption, src:'assets/field/'+name, small:'assets/field/small/'+name};
});
const fieldOpen = one('.field-open');
const fieldImage = fieldOpen.querySelector('img');
let fieldIndex = 0;
const fieldThumbs = fieldPhotos.map((item, i) => {
  const button = thumbnail(item, () => showField(i));
  button.className = 'field-thumb';
  button.title = item.caption;
  pressed(button, i === fieldIndex);
  one('[data-field="'+item.group+'"]').append(button);
  return button;
});
function showField(next) {
  const index = mod(next, fieldPhotos.length);
  if (index === fieldIndex) return;
  pressed(fieldThumbs[fieldIndex], false);
  fieldIndex = index;
  pressed(fieldThumbs[index], true);
  const item = fieldPhotos[index];
  fieldImage.src = item.src;
  settle(fieldImage);
  preloadField();
  fieldImage.alt = item.caption;
  one('.field-caption .count').textContent = two(index + 1)+' / '+two(fieldPhotos.length);
  one('.field-label').textContent = item.caption;
  if (!fieldOpen.classList.contains('is-loading')) fade(fieldImage);
}
function preloadField() {
  preload(fieldPhotos[mod(fieldIndex + 1, fieldPhotos.length)].src, fieldPhotos[mod(fieldIndex - 1, fieldPhotos.length)].src);
}
// 첫 사진이 화면 가까이 와서 받아진 뒤에 앞뒤 사진을 미리 받는다.
if (fieldImage.complete && fieldImage.naturalWidth) preloadField();
else fieldImage.addEventListener('load', preloadField, {once:true});
// 평면도도 첫 장을 받은 뒤 다른 층을 미리 받는다.
if (planImage.complete && planImage.naturalWidth) preload(plans[1].src);
else planImage.addEventListener('load', () => preload(plans[1].src), {once:true});
const requestedField = new URLSearchParams(location.search).get('field');
const requestedIndex = fieldPhotos.findIndex(item => item.file === requestedField);
if (requestedIndex > 0) showField(requestedIndex);
one('.field-prev').addEventListener('click', () => showField(fieldIndex - 1));
one('.field-next').addEventListener('click', () => showField(fieldIndex + 1));
onSwipe(fieldOpen, by => showField(fieldIndex + by));
fieldOpen.addEventListener('click', () => openViewer(fieldPhotos, fieldIndex, true));

const zoomFrame = one('.zoom-frame');
const large = one('.zoom-frame img');
const film = one('.film');
const magnify = one('.magnify');
let selection = [];
let viewing = 0;
let syncWithSection = false;
function zoom(on) {
  zoomFrame.classList.toggle('enlarged', on);
  pressed(magnify, on);
  magnify.querySelector('span').textContent = on ? '축소' : '확대';
  magnify.setAttribute('aria-label', on ? '원래 크기로 보기' : '사진 확대');
  zoomFrame.scrollLeft = (zoomFrame.scrollWidth - zoomFrame.clientWidth)/2;
  zoomFrame.scrollTop = (zoomFrame.scrollHeight - zoomFrame.clientHeight)/2;
}
function changeView(next, original = false) {
  viewing = mod(next, selection.length);
  const entry = selection[viewing];
  zoom(false);
  photoTour.display(entry, original);
  settle(large);
  if (selection.length > 1) {
    preload(selection[mod(viewing + 1, selection.length)].src, selection[mod(viewing - 1, selection.length)].src);
  }
  one('.view-actions .count').textContent = two(viewing + 1)+' / '+two(selection.length);
  for (const [i, button] of Array.from(film.children).entries()) {
    pressed(button, i === viewing);
    if (i === viewing) film.scrollLeft = button.offsetLeft - film.offsetLeft - (film.clientWidth-button.offsetWidth) / 2;
  }
  if (syncWithSection) {
    if (selection === photos && currentPhoto !== viewing) showPhoto(viewing, false);
    if (selection === plans && level !== viewing) showPlan(viewing, false);
    if (selection === fieldPhotos) showField(viewing);
  }
  if (!zoomFrame.classList.contains('is-loading')) fade(large);
}
function openViewer(items, index, sync = false, original = false) {
  selection = items;
  syncWithSection = sync;
  film.hidden = items !== photos;
  one('.view-actions .arrows').hidden = items.length < 2;
  one('.view-actions .count').hidden = items.length < 2;
  if (items === photos && !film.childElementCount) {
    photos.forEach((entry,i) => film.append(thumbnail(entry, () => changeView(i))));
  }
  viewer.showModal();
  changeView(index, original);
}
function openPhoto(file, sync = false, original = true) {
  const index = photos.findIndex(photo => photo.file === file);
  if (index >= 0) openViewer(photos, index, sync, original);
}
all('[data-view]').forEach(button => button.addEventListener('click', () => changeView(viewing+Number(button.dataset.view))));
magnify.addEventListener('click', () => zoom(!zoomFrame.classList.contains('enlarged')));
zoomFrame.addEventListener('click', () => zoom(!zoomFrame.classList.contains('enlarged')));
onSwipe(zoomFrame, by => {
  if (selection.length > 1 && !zoomFrame.classList.contains('enlarged')) changeView(viewing + by);
});

const units = one('.units');
for (let i = 0; i < 50; i++) {
  const tile = document.createElement('i');
  tile.style.setProperty('--step', i % 10 + Math.floor(i / 10) * 2);
  units.append(tile);
}
one('[data-site]').addEventListener('click', () => {
  openViewer([{src:'assets/site.png',caption:'2차 부지 배치도 원본 · 잔여 필지는 상담 시 확인해 주세요.'}], 0);
});
one('[data-model]').addEventListener('click', () => {
  openViewer([{src:'assets/village.webp',caption:'단지 모형 · 연출 이미지'}, {src:'assets/model.webp',caption:'주택 모형 · 연출 이미지'}], 0);
});

const timeButtons = all('[data-time]');
const terraceImages = all('#terrace img');
all('#terrace .photo-hit, #terrace [data-original]').forEach(button => {
  button.addEventListener('click', () => openPhoto(one('#terrace').dataset.light === 'day' ? 'interior-12' : 'interior-8'));
});
timeButtons.forEach(button => button.addEventListener('click', () => {
  const day = button.dataset.time === 'day';
  one('#terrace').dataset.light = button.dataset.time;
  timeButtons.forEach(el => pressed(el, el === button));
  terraceImages.forEach((image,i) => image.setAttribute('aria-hidden', String(i !== Number(day))));
  one('.terrace-head p span').textContent = day ? '한낮' : '저녁';
}));

let copyTimer;
one('[data-copy]').addEventListener('click', async event => {
  const text = one('.location .address');
  const status = event.currentTarget.querySelector('span');
  try {
    await navigator.clipboard.writeText(text.textContent);
    status.textContent = '복사 완료';
  } catch {
    const selection = window.getSelection();
    selection.selectAllChildren(text);
    status.textContent = '선택한 주소를 복사해 주세요';
  }
  clearTimeout(copyTimer);
  copyTimer = setTimeout(() => { status.textContent = '복사'; }, 3000);
});
document.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
  const by = event.key === 'ArrowLeft' ? -1 : 1;
  const target = document.activeElement;
  if (viewer.open) {
    if (selection.length < 2 || zoomFrame.classList.contains('enlarged')) return;
    changeView(viewing + by);
  }
  else if (drawers.some(dialog => dialog.open)) return;
  else if (target.closest('#construction')) {
    showField(fieldIndex + by);
    if (target.closest('.field-thumb')) fieldThumbs[fieldIndex].focus({preventScroll:true});
  }
  else if (target.closest('#spaces')) showPhoto(currentPhoto + by);
  else if (target.closest('#plans')) {
    showPlan(1-level);
    floorButtons[level].focus({preventScroll:true});
  } else if (home.getBoundingClientRect().bottom > innerHeight/2) {
    switchScene(scene + by);
    if (target.closest('.thumbnails')) thumbs[scene].focus({preventScroll:true});
  } else return;
  event.preventDefault();
});
