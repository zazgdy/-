(() => {
  const supported = matchMedia(
    '(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)'
  );
  const root = document.documentElement;
  const hero = document.getElementById('hero');
  const overlay = document.createElement('div');
  overlay.className = 'site-cursor';
  overlay.setAttribute('aria-hidden', 'true');

  const trail = [12, 10, 8, 6, 4].map((size, index) => {
    const circle = document.createElement('span');
    circle.className = 'site-cursor-trail';
    circle.style.width = circle.style.height = `${size}px`;
    overlay.append(circle);
    return { circle, x: 0, y: 0, lag: 30 + index * 18, alpha: .64 - index * .11 };
  });

  const dot = document.createElement('span');
  dot.className = 'site-cursor-dot';
  overlay.append(dot);
  document.body.append(overlay);

  let pointer = null;
  let inHero = false;
  let frame = 0;
  let previous = 0;

  function position(element, x, y) {
    element.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  }

  function draw(now) {
    frame = 0;
    const elapsed = now - previous;
    previous = now;
    let unsettled = false;

    for (const point of trail) {
      const weight = 1 - Math.exp(-elapsed / point.lag);
      point.x += (pointer.x - point.x) * weight;
      point.y += (pointer.y - point.y) * weight;
      const distance = Math.hypot(pointer.x - point.x, pointer.y - point.y);
      position(point.circle, point.x, point.y);
      point.circle.style.opacity = distance < .5 ? 0 : point.alpha * Math.min(distance / 18, 1);
      unsettled ||= distance >= .5;
    }

    if (unsettled) frame = requestAnimationFrame(draw);
  }

  function stopTrail() {
    cancelAnimationFrame(frame);
    frame = 0;
    inHero = false;
    overlay.classList.remove('is-trailing');
  }

  function hide() {
    root.classList.remove('has-site-cursor');
    stopTrail();
    pointer = null;
  }

  function update(target) {
    position(dot, pointer.x, pointer.y);
    root.classList.add('has-site-cursor');

    if (!hero.contains(target)) {
      stopTrail();
      return;
    }

    if (!inHero) {
      for (const point of trail) {
        point.x = pointer.x;
        point.y = pointer.y;
        point.circle.style.opacity = 0;
        position(point.circle, point.x, point.y);
      }
      inHero = true;
      overlay.classList.add('is-trailing');
      return;
    }

    if (!frame) {
      previous = performance.now();
      frame = requestAnimationFrame(draw);
    }
  }

  document.addEventListener('pointermove', (event) => {
    if (!supported.matches || event.pointerType !== 'mouse') {
      hide();
      return;
    }

    pointer = { x: event.clientX, y: event.clientY };
    update(event.target);
  }, { passive: true });

  function refreshTarget() {
    if (!pointer) return;
    const target = document.elementFromPoint(pointer.x, pointer.y);
    if (target) update(target);
    else hide();
  }

  document.addEventListener('keydown', hide);
  document.addEventListener('pointercancel', hide);
  document.addEventListener('visibilitychange', hide);
  root.addEventListener('pointerleave', hide);
  window.addEventListener('blur', hide);
  window.addEventListener('scroll', refreshTarget, { passive: true });
  window.addEventListener('resize', refreshTarget);
  supported.addEventListener('change', hide);
})();
