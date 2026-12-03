// Interactive ASCII portrait behind the hero. Loaded by js/pack.js only after the intro closes.
import { mountGlyphField, isGlyphFieldSupported, FIELD_PHOTO_CHARSET } from './vendor/asciify-engine-4.34.1/field.js';

const canvas = document.querySelector('.portrait-field');
const content = document.querySelector('.content');

// Line boxes of the hero copy, in viewport px: the field goes quiet only right behind the words.
let textRects = [];
function measureText() {
  const range = document.createRange();
  range.selectNodeContents(content);
  textRects = [...range.getClientRects()];
}

if (canvas && content && isGlyphFieldSupported()) {
  measureText();
  addEventListener('resize', measureText);
  addEventListener('scroll', measureText, { passive: true });

  const field = mountGlyphField(canvas, {
    source: 'assets/img/portrait.webp',
    charset: FIELD_PHOTO_CHARSET, // photo ramp: glyph strokes follow the face's light
    glyphScale: 1,
    sample: 'shape',
    cellSize: 10,
    cellAspect: 0.6,
    fit: 'cover',
    focus: { x: 0.5, y: 0.3 }, // keep the face in frame on short, wide screens
    color: 'ink',
    // DESIGN.md's one iridescent hero media: tone runs oxblood → amber → sage (faintest first);
    // the lit face glows sage, the black studio ground stays empty on the obsidian hero.
    ramp: ['#a52d25', '#ffac2e', '#a0e0ab'],
    shade: 1,
    contrast: 1.6, // the source is a dark low-key portrait: stretch it so the face reads, not just its outline
    gamma: 0.8,
    blend: 'off', // dithering speckles the black ground with dashes
    hover: 'fluid',
    clear: { rects: () => textRects, padding: 10 }, // keep the headline readable
    label: 'Potret Arlo Dendi dalam huruf ASCII',
    onError: () => canvas.remove(), // the page works without it
  });
  field.ready.then(() => canvas.classList.add('is-ready'));
}
