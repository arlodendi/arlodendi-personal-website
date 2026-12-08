// Building My Capacity: the ← → buttons scroll the card strip by one column and grey out at either end.
const reduce = matchMedia('(prefers-reduced-motion: reduce)');

for (const list of document.querySelectorAll('.about-caps')) {
  const [back, next] = list.closest('section').querySelectorAll('.about-caps-nav button');
  const step = () =>
    list.querySelector('li').offsetWidth + parseFloat(getComputedStyle(list).columnGap);
  const update = () => {
    // a few px of slack: snapping can stop just short of either end
    back.disabled = list.scrollLeft <= 8;
    next.disabled = list.scrollLeft + list.clientWidth >= list.scrollWidth - 8;
  };
  for (const button of [back, next])
    button.addEventListener('click', () =>
      list.scrollBy({
        left: step() * Number(button.dataset.step),
        behavior: reduce.matches ? 'auto' : 'smooth',
      }),
    );
  list.addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();
}
