// Education strip: a sky spotlight follows the pointer along the grid's lit 1px gaps (CSS --mx/--my/--spot).
for (const grid of document.querySelectorAll('.about-cards')) {
  grid.addEventListener('pointermove', (event) => {
    const { left, top } = grid.getBoundingClientRect();
    grid.style.setProperty('--mx', `${event.clientX - left}px`);
    grid.style.setProperty('--my', `${event.clientY - top}px`);
    grid.style.setProperty('--spot', '1');
  });
  grid.addEventListener('pointerleave', () => grid.style.setProperty('--spot', '0'));
}
