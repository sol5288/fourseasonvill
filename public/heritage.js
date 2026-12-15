// Both the gallery and the directions section open this same photo pair.
const aerialView = (() => {
  const image = document.querySelector('.area-aerial img');
  return {src:image.src, original:image.dataset.source, caption:'포시즌 항공 전경'};
})();

(() => {
  const greeting = document.querySelector('[data-greeting]');
  greeting.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openViewer([{src:greeting.href, caption:'삼성ENC 인사말'}], 0);
  });

  const area = document.querySelector('#visit-map');
  const frame = area.querySelector('.area-frame');
  const aerial = area.querySelector('.area-aerial');
  const guide = area.querySelector('.area-guide');
  const canvas = area.querySelector('#kakao-map-canvas');
  const dialog = document.querySelector('.area-dialog');
  const note = area.querySelector('.area-note');
  const caption = dialog.querySelector('.area-caption');
  const modes = area.querySelectorAll('[data-area-mode]');
  const address = '경기도 용인시 기흥구 상하동 380-1';
  const notes = {aerial:note.textContent, guide:'생활권 안내도 · 위치와 거리는 실제와 다릅니다.', map:address};
  let selected;
  let map;
  let center;

  function resizeMap() {
    if (map && frame.classList.contains('live')) {
      map.relayout();
      map.setCenter(center);
    }
  }

  function select(mode) {
    modes.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.areaMode === mode)));
    guide.hidden = mode !== 'guide';
    aerial.hidden = mode !== 'aerial';
    frame.classList.toggle('live', mode === 'map');
    dialog.querySelector('h2').textContent = mode === 'map' ? '포시즌 현장 위치' : '포시즌 생활권 안내도';
    caption.textContent = note.textContent = notes[mode];
    resizeMap();
  }
  modes.forEach(button => button.addEventListener('click', () => {
    selected = button.dataset.areaMode;
    select(selected);
  }));

  document.querySelectorAll('[data-area-expand]').forEach(button => button.addEventListener('click', () => {
    if (dialog.open) return;
    selected = selected || area.querySelector('[aria-pressed="true"]').dataset.areaMode;
    if (selected === 'aerial') {
      openViewer([aerialView], 0);
      return;
    }
    caption.before(frame);
    guide.disabled = true;
    dialog.showModal();
    resizeMap();
  }));
  dialog.querySelector('button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    note.before(frame);
    guide.disabled = false;
    resizeMap();
  });
  new ResizeObserver(resizeMap).observe(frame);

  // The aerial comparison and travel-time guide also work offline.
  if (location.protocol === 'file:') return;
  const loadMap = () => {
    const script = document.createElement('script');
    const key = '90f39f33fc4b31c7ae514d294beefd2a';
    script.src = 'https://dapi.kakao.com/v2/maps/sdk.js?autoload=false&libraries=services&appkey=' + encodeURIComponent(key);
    script.async = true;
    script.onload = () => window.kakao?.maps?.load(() => {
      const maps = window.kakao.maps;
      new maps.services.Geocoder().addressSearch(address, (result, status) => {
        if (status !== maps.services.Status.OK || !result?.[0]) return;
        center = new maps.LatLng(result[0].y, result[0].x);
        map = new maps.Map(canvas, {center, level:4, scrollwheel:false});
        new maps.Marker({position:center, map});
        map.addControl(new maps.ZoomControl(), maps.ControlPosition.RIGHT);
        maps.event.addListener(map, 'tilesloaded', () => {
          const tab = area.querySelector('[data-area-mode="map"]');
          if (!tab.hidden) return;
          tab.hidden = false;
          if (!selected) select('map');
        });
      });
    });
    document.head.appendChild(script);
  };
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    loadMap();
  }, {rootMargin:'420px'});
  observer.observe(area);
})();
