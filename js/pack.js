// Card-pack intro: tap pack -> card reveal -> flip for contacts -> "Masuk" into the site.
{
  const overlay = document.getElementById('pack-screen');
  const card = document.getElementById('card');
  const cardBack = card.querySelector('.card-back');
  const enterButton = document.getElementById('pack-enter');
  const site = document.querySelector('main');

  const REVEAL_MS = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1500;
  const SPARKLE_COLORS = ['#d6ff50', '#ff5b88', '#93d6ff', '#ffffff'];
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
      sparkle.style.setProperty('--c', SPARKLE_COLORS[i % SPARKLE_COLORS.length]);
      sparkle.style.setProperty('--d', `${0.5 + Math.random() * 0.3}s`);
      container.append(sparkle);
    }
  }

  function openPack() {
    overlay.classList.add('opened');
    burstSparkles();
    setTimeout(() => {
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
  }

  document.getElementById('pack').addEventListener('click', openPack, { once: true });
  document.getElementById('pack-flip').addEventListener('click', flipCard);
  card.addEventListener('click', (event) => {
    if (!event.target.closest('a')) flipCard();
  });
  enterButton.addEventListener('click', enterSite);
}
