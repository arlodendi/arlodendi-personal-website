// About portfolio ring: turns slowly, follows a drag, pauses under the pointer, holds still if motion is reduced.
for (const carousel of document.querySelectorAll('.carousel')) {
  const ring = carousel.querySelector('.carousel-ring');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SPIN = still ? 0 : 0.06; // degrees per frame when left alone
  let angle = 0;
  let velocity = SPIN;
  let hovering = false;
  let dragX = null;

  carousel.addEventListener('pointerenter', () => (hovering = true));
  carousel.addEventListener('pointerleave', () => (hovering = false));
  carousel.addEventListener('pointerdown', (event) => {
    dragX = event.clientX;
    carousel.setPointerCapture(event.pointerId);
  });
  carousel.addEventListener('pointermove', (event) => {
    if (dragX === null) return;
    velocity = (event.clientX - dragX) * 0.25;
    angle += velocity;
    dragX = event.clientX;
  });
  const release = () => (dragX = null);
  carousel.addEventListener('pointerup', release);
  carousel.addEventListener('pointercancel', release);

  (function frame() {
    if (dragX === null) {
      const target = hovering ? 0 : SPIN;
      velocity += (target - velocity) * 0.05; // a flung ring slows back to its idle spin
      angle += velocity;
    }
    ring.style.setProperty('--angle', `${angle}deg`);
    requestAnimationFrame(frame);
  })();
}
