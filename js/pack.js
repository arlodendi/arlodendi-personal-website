// "Gift For You": the hero button opens a sealed card pack -> tap to tear -> card reveal -> flip for contacts -> "Tutup".
// Every open starts from a fresh, sealed pack.
{
  const overlay = document.getElementById('pack-screen');
  const pack = document.getElementById('pack');
  const card = document.getElementById('card');
  const cardBack = card.querySelector('.card-back');
  const sparkles = document.getElementById('sparkles');
  const giftButton = document.getElementById('gift-open');
  const doneButton = document.getElementById('pack-done');
  const site = document.querySelector('main');

  const REDUCED_MOTION = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const REVEAL_MS = REDUCED_MOTION ? 0 : 1800; // matches the card's reveal animation end in pack.css
  const MAX_TILT_DEG = 12;
  const SPARKLE_COLORS = ['#d6ff50', '#ff5b88', '#93d6ff', '#ffffff']; // intro palette (DESIGN.md, "Intro pack")
  const SPARKLE_COUNT = 28;

  let revealTimer;

  function burstSparkles() {
    for (let i = 0; i < SPARKLE_COUNT; i++) {
      const angle = Math.random() * Math.PI * 2;
      const distance = 140 + Math.random() * 180;
      const sparkle = document.createElement('i');
      sparkle.style.setProperty('--x', `${Math.cos(angle) * distance}px`);
      sparkle.style.setProperty('--y', `${Math.sin(angle) * distance}px`);
      sparkle.style.setProperty('--r', `${Math.random() * 360}deg`);
      sparkle.style.setProperty('--c', SPARKLE_COLORS[i % SPARKLE_COLORS.length]);
      sparkle.style.setProperty('--d', `${0.7 + Math.random() * 0.3}s`);
      sparkles.append(sparkle);
    }
  }

  function openGift() {
    // reset to a sealed pack; the CSS animations replay when these classes come back
    clearTimeout(revealTimer);
    overlay.classList.remove('opened', 'revealed');
    card.classList.remove('landed', 'flipped');
    cardBack.inert = true;
    sparkles.replaceChildren();
    resetTilt();

    overlay.classList.add('is-open');
    overlay.inert = false;
    site.inert = true;
    document.addEventListener('keydown', onKeydown);
    pack.focus({ preventScroll: true });
  }

  function closeGift() {
    clearTimeout(revealTimer);
    overlay.classList.remove('is-open');
    overlay.inert = true;
    site.inert = false;
    document.removeEventListener('keydown', onKeydown);
    giftButton.focus({ preventScroll: true });
  }

  function openPack() {
    overlay.classList.add('opened');
    burstSparkles();
    revealTimer = setTimeout(() => {
      card.classList.add('landed');
      overlay.classList.add('revealed');
      doneButton.focus({ preventScroll: true });
    }, REVEAL_MS);
  }

  function flipCard() {
    const flipped = card.classList.toggle('flipped');
    cardBack.inert = !flipped; // keep the hidden face's links out of tab order
  }

  function onKeydown(event) {
    if (event.key === 'Escape') closeGift();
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

  giftButton.addEventListener('click', openGift);
  // A tap anywhere on the overlay opens the pack (the #pack button's own click bubbles here too).
  overlay.addEventListener('click', (event) => {
    if (overlay.classList.contains('opened') || event.target.closest('#pack-close')) return;
    openPack();
  });
  card.addEventListener('click', (event) => {
    if (!event.target.closest('a')) flipCard();
  });
  document.getElementById('pack-flip').addEventListener('click', flipCard);
  document.getElementById('pack-close').addEventListener('click', closeGift);
  doneButton.addEventListener('click', closeGift);

  if (!REDUCED_MOTION) {
    card.addEventListener('pointermove', tiltCard);
    card.addEventListener('pointerleave', resetTilt);
  }
}
