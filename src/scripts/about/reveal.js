// About sections: their content fades and rises in, item by item, each time the section comes on screen.
const STAGGER_MS = 70;
const ITEMS =
  ':scope > :not(ul, ol, dl, .carousel), li:not(.carousel-card, .flowing-menu__item), dl > div, .carousel';

const observer = new IntersectionObserver(
  (entries) => {
    for (const { target, isIntersecting } of entries)
      target.classList.toggle('is-in', isIntersecting);
  },
  { threshold: 0.15 },
);

for (const section of document.querySelectorAll('.about > *')) {
  section.querySelectorAll(ITEMS).forEach((item, i) => {
    item.classList.add('reveal');
    item.style.setProperty('--delay', `${Math.min(i, 10) * STAGGER_MS}ms`); // cap, so long lists don't drag
  });
  observer.observe(section);
}
