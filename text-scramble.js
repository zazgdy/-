(() => {
  const title = document.querySelector('.scramble-title');
  const original = title.querySelector('.scramble-original');
  const display = original.cloneNode(true);
  display.className = 'scramble-display';
  display.setAttribute('aria-hidden', 'true');
  display.hidden = true;
  title.append(display);

  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!?#%&+*';
  const lines = [...display.childNodes]
    .filter(node => node.nodeType === Node.TEXT_NODE)
    .map(node => ({ node, text: [...node.data] }));
  const characterCount = lines.reduce(
    (count, line) => count + line.text.filter(char => !/\s/.test(char)).length,
    0
  );
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const shuffleTime = 100;
  const revealTime = 540;
  const refreshTime = 42;
  let timer;
  let keyboardFocus = true;

  function restore() {
    clearTimeout(timer);
    display.hidden = true;
    title.classList.remove('is-scrambling');
  }

  function start() {
    restore();
    if (reducedMotion.matches) return;

    const started = performance.now();

    function render() {
      const elapsed = performance.now() - started;
      if (elapsed >= shuffleTime + revealTime) {
        restore();
        return;
      }

      let remaining = Math.max(0, Math.floor((elapsed - shuffleTime) / revealTime * characterCount));
      for (const { node, text } of lines) {
        node.data = text.map(char => {
          if (/\s/.test(char)) return char;
          if (remaining-- > 0) return char;
          let replacement = characters[Math.floor(Math.random() * characters.length)];
          if (replacement === char) replacement = characters[(characters.indexOf(char) + 1) % characters.length];
          return replacement;
        }).join('');
      }

      timer = setTimeout(render, refreshTime);
    }

    render();
    display.hidden = false;
    title.classList.add('is-scrambling');
  }

  title.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') start();
  });
  document.addEventListener('pointerdown', () => { keyboardFocus = false; }, { capture: true });
  document.addEventListener('keydown', () => { keyboardFocus = true; }, { capture: true });
  title.addEventListener('focus', () => {
    if (keyboardFocus && title.matches(':focus-visible')) start();
  });
  reducedMotion.addEventListener('change', restore);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) restore();
  });
})();
