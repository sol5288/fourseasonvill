(() => {
  if (!('IntersectionObserver' in window)) return;
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const partSelector = '[data-reveal], [data-arrive]';
  const groups = new Map();
  const letter = document.querySelector('.letterhead');
  const writing = new Set();
  let started;
  let nextLine = 0;

  // Measure the real line breaks once. The original text remains selectable,
  // and the layout and screen reader content never change as the cursor moves.
  function typeLine(element, delay) {
    const node = element.firstChild;
    const duration = Number(element.dataset.type);
    if (!node || node.nodeType !== Node.TEXT_NODE || !element.animate) return duration;
    const range = document.createRange();
    const box = element.getBoundingClientRect();
    const lineHeight = parseFloat(getComputedStyle(element).lineHeight);
    const masks = [];
    const stops = [];
    for (let i = 0; i <= node.length; i++) {
      range.setStart(node, Math.max(0, i - 1));
      range.setEnd(node, i);
      const rect = range.getBoundingClientRect();
      const x = Math.min(box.width - 2, (i ? rect.right + .65 : rect.left) - box.left);
      const center = rect.top + rect.height / 2 - box.top;
      const top = Math.max(0, center - lineHeight / 2);
      const bottom = center + lineHeight / 2;
      const edge = i ? x + 1.5 : 0;
      masks.push({
        clipPath: `polygon(-2px 0, 100% 0, 100% ${top}px, ${edge}px ${top}px, ${edge}px ${bottom}px, -2px ${bottom}px)`,
        easing: 'steps(1, end)'
      });
      stops.push({transform:`translate(${x}px, calc(${center}px - 50%))`, opacity:1, easing:'steps(1, end)'});
    }
    const caret = document.createElement('i');
    caret.className = 'typing-caret';
    caret.setAttribute('aria-hidden', 'true');
    element.append(caret);
    const ink = element.animate(masks, {duration, delay, fill:'backwards'});
    const cursor = caret.animate(stops, {duration, delay});
    writing.add(ink);
    ink.onfinish = ink.oncancel = () => {
      writing.delete(ink);
      cursor.cancel();
      caret.remove();
    };
    return duration;
  }

  function stopWriting() {
    for (const ink of writing) ink.cancel();
    writing.clear();
  }

  function enter(part, time) {
    if (part.hasAttribute('data-arrive')) {
      const cue = Number(part.dataset.arrive);
      // When returning from below, begin at the part the visitor can see.
      started ??= time - (part.matches('[data-type],.principal') ? cue : 0);
      const lines = part.hasAttribute('data-type') ? [part] : part.querySelectorAll('[data-type]');
      let wait = Math.max(0, started + cue - time);
      if (lines.length || part.matches('.principal')) wait = Math.max(wait, nextLine - time);
      part.style.setProperty('--wait', wait + 'ms');
      for (const line of lines) {
        wait += typeLine(line, wait) + 30;
        nextLine = time + wait;
      }
    }
    part.classList.add('arrived');
  }

  function reset(group) {
    if (group === letter) {
      stopWriting();
      started = undefined;
      nextLine = 0;
    }
    for (const part of groups.get(group)) part.classList.remove('arrived');
  }

  // Individual elements enter independently on a narrow screen. Re-arm only
  // once the whole section has left, so reading back a few lines is stable.
  const observer = new IntersectionObserver(entries => {
    if (preference.matches) return;
    for (const entry of entries) {
      const part = entry.target;
      if (!entry.isIntersecting) {
        if (groups.has(part)) reset(part);
      } else if (part.matches(partSelector) && !part.classList.contains('arrived')) {
        enter(part, entry.time);
      }
    }
  }, {rootMargin:'0px 0px -24px'});

  for (const part of document.querySelectorAll(partSelector)) {
    const group = part.closest('.letterhead, section');
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group).push(part);
  }

  function configure() {
    observer.disconnect();
    for (const [group, parts] of groups) {
      reset(group);
      if (preference.matches) continue;
      observer.observe(group);
      parts.forEach(part => observer.observe(part));
    }
    document.documentElement.classList.toggle('scroll-scenes', !preference.matches);
  }
  configure();
  preference.addEventListener('change', configure);

  // Finish the entrance, not hover or gallery transitions. Changing focus
  // should never restart the entrance of a control the visitor just used.
  function finishEntrance(event) {
    const part = event.target.closest('[data-reveal]');
    if (!part || preference.matches) return;
    part.classList.add('arrived');
    for (const animation of part.getAnimations({subtree:true})) {
      if (animation.animationName) animation.finish();
    }
  }
  document.addEventListener('focusin', finishEntrance);
  document.addEventListener('click', finishEntrance, true);

  // Let readers skip the remaining typing, and clear pixel masks on reflow.
  function completeLetter() {
    stopWriting();
    letter.querySelectorAll('[data-arrive]').forEach(part => {
      part.style.setProperty('--wait', '0ms');
      part.classList.add('arrived');
    });
  }
  letter.addEventListener('click', () => {
    if (!preference.matches) completeLetter();
  });
  let width = innerWidth;
  addEventListener('resize', () => {
    if (innerWidth !== width && started !== undefined) completeLetter();
    width = innerWidth;
  });
  addEventListener('beforeprint', stopWriting);
})();
