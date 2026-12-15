(() => {
  const original = (name, caption) => ({src:'assets/extras/' + name, caption});
  const album = [
    original('interior-1-alt.jpg', '세탁실'),
    original('interior-2-alt.jpg', '주방에서 바라본 식탁'),
    aerialView,
    original('location-1.webp', '단지 배치도 1'),
    original('location-2.webp', '단지 배치도 2'),
    original('location-3.webp', '단지 배치도 3')
  ];
  document.querySelectorAll('[data-album]').forEach(button => {
    button.addEventListener('click', () => openViewer(album, Number(button.dataset.album)));
  });

  const quick = document.querySelector('.quick-contact');
  const visible = new Set();
  const observe = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) visible.add(entry.target);
      else visible.delete(entry.target);
    }
    quick.hidden = visible.size > 0;
  });
  document.querySelectorAll('#home, #intro, #greeting, #video, #terrace, #construction, #visit-map, #contact, footer').forEach(el => observe.observe(el));
})();
