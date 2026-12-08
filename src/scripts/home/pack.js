// "Gift For You": the hero button opens a sealed card pack -> tap to tear -> card reveal -> flip for contacts -> "Tutup".
import { Reveal } from 'skullet';
// Every open starts from a fresh, sealed pack.
{
  const overlay = document.getElementById('pack-screen');
  let pack = document.getElementById('pack');
  let card = document.getElementById('card');
  let cardBack = card.querySelector('.card-back');
  // Untouched copies, swapped in on every open. Resetting classes alone is not enough in Safari:
  // its GPU layers can keep the last reveal on screen, so the second gift showed the card already out.
  const PRISTINE_PACK = pack.cloneNode(true);
  const PRISTINE_CARD = card.cloneNode(true);
  const sparkles = document.getElementById('sparkles');
  const doneButton = document.getElementById('pack-done');
  const site = document.querySelector('main');

  const REDUCED_MOTION = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const REVEAL_MS = REDUCED_MOTION ? 0 : 1800; // matches the card's reveal animation end in pack.css
  const MAX_TILT_DEG = 12;
  const SPARKLE_COLORS = ['#d6ff50', '#ff5b88', '#93d6ff', '#ffffff']; // intro palette (DESIGN.md, "Intro pack")
  const SPARKLE_COUNT = 28;
  // Gacha rarity, 1 to 6 stars; weight = relative odds, so the top tiers are rare pulls.
  const RARITIES = [
    { name: 'Entry Level', weight: 30 },
    { name: 'Reguler', weight: 25 },
    { name: 'Pro Max', weight: 20 },
    { name: 'Super Unique', weight: 13 },
    { name: 'Ultra Rare', weight: 8 },
    { name: 'Irredeemable Special', weight: 4 },
  ];
  const QUOTE_API = 'https://dummyjson.com/quotes/random'; // free, no key, allows any site to read it
  const SAMPLE_QUOTE = '"Sample quote, about as long as the ones the service sends." — Author';
  const quoteLine = (text) => Object.assign(document.createElement('i'), { textContent: text });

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
    // fresh, sealed pack and card: new elements carry no animation state from the last open
    clearTimeout(revealTimer);
    overlay.classList.remove('opened', 'revealed');
    pack = swap(pack, PRISTINE_PACK);
    card = swap(card, PRISTINE_CARD);
    cardBack = card.querySelector('.card-back');
    bindCard();
    rollCard();
    sparkles.replaceChildren();

    overlay.classList.add('is-open');
    overlay.inert = false;
    site.inert = true;
    document.addEventListener('keydown', onKeydown);
    pack.focus({ preventScroll: true });
  }

  function swap(current, pristine) {
    const fresh = pristine.cloneNode(true);
    current.replaceWith(fresh);
    return fresh;
  }

  const randomInt = (min, max) => min + Math.floor(Math.random() * (max - min + 1));

  function pickRarity() {
    let roll = Math.random() * RARITIES.reduce((sum, rarity) => sum + rarity.weight, 0);
    const index = RARITIES.findIndex((rarity) => (roll -= rarity.weight) < 0);
    return { stars: index + 1, name: RARITIES[index].name };
  }

  // New stats, Earth number, rarity and quote on every pull.
  function rollCard() {
    const slot = (name) => card.querySelector(`[data-roll="${name}"]`);
    card.querySelectorAll('[data-roll="stat"]').forEach((stat) => {
      stat.textContent = randomInt(1, 99);
    });
    slot('earth').textContent = randomInt(100, 9999);
    const rarity = pickRarity();
    slot('stars').textContent = '★'.repeat(rarity.stars);
    slot('rarity').textContent = rarity.name;

    // A skeleton until the quote arrives; hidden if the service is down. Made here, on the fresh card,
    // because the pristine copy must stay plain markup.
    const quoteSlot = slot('quote');
    const quote = new Reveal(quoteSlot, { label: 'Loading quote' });
    quote.load(quoteLine(SAMPLE_QUOTE)); // the sample only sizes the skeleton; it is never shown
    fetch(QUOTE_API)
      .then((response) => (response.ok ? response.json() : Promise.reject(response.status)))
      .then(({ quote: text, author }) => quote.show(quoteLine(`"${text}" — ${author}`)))
      .catch(() => {
        quoteSlot.hidden = true;
      });
  }

  function bindCard() {
    card.addEventListener('click', (event) => {
      if (!event.target.closest('a')) flipCard();
    });
    if (!REDUCED_MOTION) {
      card.addEventListener('pointermove', tiltCard);
      card.addEventListener('pointerleave', resetTilt);
    }
  }

  function closeGift() {
    clearTimeout(revealTimer);
    overlay.classList.remove('is-open');
    overlay.inert = true;
    site.inert = false;
    document.removeEventListener('keydown', onKeydown);
    document.getElementById('gift-open')?.focus({ preventScroll: true });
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
    ['--tilt-x', '--tilt-y', '--glare-x', '--glare-y'].forEach((name) =>
      card.style.removeProperty(name),
    );
  }

  // Caught on the document: on About the #gift-open button is a React island that may hydrate later.
  document.addEventListener('click', (event) => {
    if (event.target.closest('#gift-open')) openGift();
  });
  // A tap anywhere on the overlay opens the pack (the #pack button's own click bubbles here too).
  overlay.addEventListener('click', (event) => {
    if (overlay.classList.contains('opened') || event.target.closest('#pack-close')) return;
    openPack();
  });
  document.getElementById('pack-flip').addEventListener('click', flipCard);
  document.getElementById('pack-close').addEventListener('click', closeGift);
  doneButton.addEventListener('click', closeGift);
}
