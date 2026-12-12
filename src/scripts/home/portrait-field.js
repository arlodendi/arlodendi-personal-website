// Interactive ASCII portrait behind the hero. Loaded by src/scripts/home/loader.js once the loading screen finishes.
import {
  mountGlyphField,
  isGlyphFieldSupported,
  FIELD_PHOTO_CHARSET,
} from '../../vendor/asciify-engine-4.34.1/field.js';

const canvas = document.querySelector('.portrait-field');

if (canvas && isGlyphFieldSupported()) {
  const field = mountGlyphField(canvas, {
    source: '/assets/img/portrait.webp',
    charset: FIELD_PHOTO_CHARSET, // photo ramp: glyph strokes follow the face's light
    glyphScale: 1,
    sample: 'shape',
    cellSize: 10,
    cellAspect: 0.6,
    // Wide screens: whole portrait centred, black field either side. Phones: fill the screen as before.
    // shortcut: chosen once at load, not on rotate; call field.update({ fit }) on resize if that matters.
    fit: innerWidth > innerHeight ? 'contain' : 'cover',
    focus: { x: 0.5, y: 0.35 }, // keep the face in frame on short, wide screens
    color: 'ink',
    // At rest the portrait is white: faint tones in ash-mist grey, the lit face in paper white;
    // the backdrop was knocked out to black in the image, so it stays empty.
    ramp: ['#9a9a9a', '#ffffff'],
    shade: 1,
    contrast: 1.6, // stretch the B&W portrait's mid-tones so the face reads, not just its outline
    gamma: 0.8,
    blend: 'off', // dithering speckles the black ground with dashes
    hover: 'fluid', // ink-in-water swirl behind the cursor, on the portrait and the black ground alike
    highlight: '#00ffff', // the swirl lifts characters toward cyan
    label: 'Portrait of Arlo Dendi in ASCII characters',
    onError: () => canvas.remove(), // the page works without it
  });
  field.ready.then(() => canvas.classList.add('is-ready'));
}
