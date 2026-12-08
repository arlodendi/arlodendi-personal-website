// Loading screen on every visit: "ARLO/DENDI" fills a text bar left to right while the page loads,
// then fades and lets the site (and its ASCII portrait) in.
{
  const NAME = [...'ARLO/DENDI'];
  const MIN_MS = 1500; // never just a flash
  const MAX_MS = 4000; // shortcut: a slow connection gets the site after 4s even if images still load; raise if that shows half-loaded
  const HOLD_MS = 250; // a beat on the full bar before it fades

  const loader = document.getElementById('loader');
  const bar = loader.querySelector('.loader-bar');
  const site = document.querySelector('main');
  site.inert = true;

  let ready = false;
  const loaded = new Promise((resolve) =>
    document.readyState === 'complete'
      ? resolve()
      : addEventListener('load', resolve, { once: true }),
  );
  const timeout = new Promise((resolve) => setTimeout(resolve, MAX_MS));
  Promise.race([Promise.all([loaded, document.fonts.ready]), timeout]).then(() => {
    ready = true;
  });

  // p 0..1 -> "[ A R L O   D E ░ ░ ░ ░ ]   60%"
  function render(p) {
    const filled = Math.floor(p * NAME.length);
    const slots = NAME.map((char, i) => (i < filled ? char : '░'));
    const percent = Math.round(p * 100);
    bar.textContent = `[ ${slots.join(' ')} ]  ${String(percent).padStart(3)}%`;
    loader.setAttribute('aria-valuenow', percent);
  }

  function finish() {
    loader.classList.add('done');
    site.inert = false;
    import('./portrait-field.js').catch(() => {}); // background is decoration; never block the site on it
  }

  const start = performance.now();
  function tick(now) {
    const p = Math.min((now - start) / MIN_MS, ready ? 1 : 0.9); // holds at 90% until the page is ready
    render(p);
    if (p < 1) requestAnimationFrame(tick);
    else setTimeout(finish, HOLD_MS);
  }
  requestAnimationFrame(tick);
}
