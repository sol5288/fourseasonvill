// Shared photo pairs. Resolve relative to this script, including when previewed offline.
const photoTour = (() => {
  // In the notice catalogue the compact windows live outside this site's iframe.
  if (window.parent !== window) {
    const send = data => parent.postMessage(data, location.protocol === 'file:' ? '*' : location.origin);
    const dialogs = new MutationObserver(() => send({homeModal:!!document.querySelector('dialog:modal')}));
    document.querySelectorAll('dialog').forEach(d => dialogs.observe(d,{attributeFilter:['open']}));
    let away = false;
    addEventListener('scroll', () => {
      if (away !== (scrollY > 85)) {
        away = scrollY > 85;
        send({homeAway:away});
      }
    }, {passive:true});
  }
  const root = new URL('.', document.currentScript.src);
  const path = (file, small = false) => new URL((small ? 'small/' : '') + file + '.webp', root).href;
  const staged = file => file === 'interior-4' ? 'assets/afternoon.webp' : path(file);
  const list = [
    ['living', 4, '소파 옆 거실 창'],
    ['living', 16, '거실과 주방을 잇는 공간'],
    ['living', 3, '창밖으로 보이는 능선'],
    ['kitchen', 1, '두 개의 등과 나무 식탁'],
    ['kitchen', 17, '아일랜드 주방'],
    ['kitchen', 2, '거실에서 본 식탁과 주방'],
    ['kitchen', 5, '나무틀 너머의 식탁 조명'],
    ['bed', 7, '나무 헤드보드가 있는 침실'],
    ['bed', 10, '유리문 옆 침실'],
    ['bed', 6, '두 면으로 창이 난 방'],
    ['terrace', 12, '한낮의 테라스'],
    ['terrace', 8, '노을이 내려앉은 테라스'],
    ['terrace', 11, '테라스로 이어지는 방'],
    ['detail', 15, '두 층을 연결하는 나무 계단'],
    ['detail', 14, '욕실과 긴 세면대'],
    ['detail', 13, '복도 세면대'],
    ['detail', 9, '복도의 수납장'],
    ['detail', 18, '양쪽 벽을 따라 선반을 둔 수납실'],
    ['outside', 'exterior-1', '길에서 본 붉은 벽돌집'],
    ['outside', 'exterior-2', '정면 외관과 지하 주차장'],
  ].map(([room, number, caption]) => {
    const file = typeof number === 'number' ? 'interior-' + number : number;
    return {room, file, caption, src:staged(file), small:path(file, true), original:'assets/'+file+'.webp'};
  });

  const controls = document.querySelector('.versions');
  const buttons = controls.querySelectorAll('button');
  const image = document.querySelector('.zoom-frame img');
  const heading = document.querySelector('.viewer-head p');
  let current;
  function display(entry, original = false) {
    current = entry;
    controls.hidden = !entry.original;
    const version = original ? 'original' : 'staged';
    const label = !entry.original ? '' : original ? ' · 원본 사진' : ' · 연출 사진';
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.version === version)));
    image.dataset.grade = original ? entry.room : '';
    image.src = original ? entry.original : entry.src;
    image.alt = entry.caption + label;
    heading.textContent = entry.caption;
  }
  buttons.forEach(button => button.addEventListener('click', () => {
    if (current?.original && button.getAttribute('aria-pressed') !== 'true') {
      display(current, button.dataset.version === 'original');
    }
  }));
  return {list, staged, display};
})();
