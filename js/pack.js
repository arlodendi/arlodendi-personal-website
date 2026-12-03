// Card-pack intro: tap pack -> card reveal -> flip for contacts -> "Masuk" into the site.
{
  const overlay = document.getElementById('pack-screen');
  const card = document.getElementById('card');
  const cardBack = card.querySelector('.card-back');
  const enterButton = document.getElementById('pack-enter');
  const site = document.querySelector('main');

  const REDUCED_MOTION = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const REVEAL_MS = REDUCED_MOTION ? 0 : 1800; // matches the card's reveal animation end in pack.css
  const MAX_TILT_DEG = 12;
  const SPARKLE_COLORS = ['#a0e0ab', '#ffac2e', '#a52d25', '#ffffff']; // DESIGN.md iridescent stops + paper
  const SPARKLE_COUNT = 28;

  site.inert = true; // the site behind the overlay is off-limits until "Masuk"

  function burstSparkles() {
    const container = document.getElementById('sparkles');
    for (let i = 0; i < SPARKLE_COUNT; i++) {
      const angle = Math.random() * Math.PI * 2;
      const distance = 140 + Math.random() * 180;
      const sparkle = document.createElement('i');
      sparkle.style.setProperty('--x', `${Math.cos(angle) * distance}px`);
      sparkle.style.setProperty('--y', `${Math.sin(angle) * distance}px`);
      sparkle.style.setProperty('--r', `${Math.random() * 360}deg`);
      sparkle.style.setProperty('--c', SPARKLE_COLORS[i % SPARKLE_COLORS.length]);
      sparkle.style.setProperty('--d', `${0.7 + Math.random() * 0.3}s`);
      container.append(sparkle);
    }
  }

  function openPack() {
    overlay.classList.add('opened');
    burstSparkles();
    setTimeout(() => {
      card.classList.add('landed');
      overlay.classList.add('revealed');
      enterButton.focus({ preventScroll: true });
    }, REVEAL_MS);
  }

  function flipCard() {
    const flipped = card.classList.toggle('flipped');
    cardBack.inert = !flipped; // keep the hidden face's links out of tab order
  }

  function enterSite() {
    overlay.classList.add('done');
    overlay.inert = true;
    site.inert = false;
    document.removeEventListener('keydown', onKeydown);
    import('./portrait-field.js').catch(() => {}); // background is decoration; never block the site on it
  }

  function onKeydown(event) {
    if (event.key === 'Escape') enterSite();
  }

  function tiltCard(event) {
    if (!card.classList.contains('landed')) return;
    const rect = card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width; // 0..1
    const y = (event.clientY - rect.top) / rect.height;
    card.style.setProperty('--tilt-x', `${(x - 0.5) * 2 * MAX_TILT_DEG}deg`);
    card.style.setProperty('--tilt-y', `${(0.5 - y) * 2 * MAX_TILT_DEG}deg`);
    card.style.setProperty('--glare-x', `${x * 100}%`);
    card.style.setProperty('--glare-y', `${y * 100}%`);
  }

  function resetTilt() {
    ['--tilt-x', '--tilt-y', '--glare-x', '--glare-y'].forEach((name) => card.style.removeProperty(name));
  }

  // A tap anywhere on the overlay opens the pack (the #pack button's own click bubbles here too).
  overlay.addEventListener('click', (event) => {
    if (overlay.classList.contains('opened') || event.target.closest('#pack-skip')) return;
    openPack();
  });
  card.addEventListener('click', (event) => {
    if (!event.target.closest('a')) flipCard();
  });
  document.getElementById('pack-flip').addEventListener('click', flipCard);
  document.getElementById('pack-skip').addEventListener('click', enterSite);
  enterButton.addEventListener('click', enterSite);
  document.addEventListener('keydown', onKeydown);

  if (!REDUCED_MOTION) {
    card.addEventListener('pointermove', tiltCard);
    card.addEventListener('pointerleave', resetTilt);
  }
}
