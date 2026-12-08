// About counters: count from 0 to the number in the HTML when they scroll into view (once).
const counters = document.querySelectorAll('[data-count]');
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const DURATION = 1200;
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        const end = Number(target.dataset.count);
        const start = performance.now();
        (function frame(now) {
          const t = Math.min((now - start) / DURATION, 1);
          target.textContent = Math.round(end * (1 - (1 - t) ** 3)); // ease-out
          if (t < 1) requestAnimationFrame(frame);
        })(start);
      }
    },
    { threshold: 0.6 },
  ); // start once the number is mostly on screen, not when its top edge peeks in
  counters.forEach((counter) => {
    counter.textContent = '0';
    observer.observe(counter);
  });
}
