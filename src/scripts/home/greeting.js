// Types "Hello" in many languages into the hero headline: English, Indonesian, then the rest, on a loop.
{
  const GREETINGS = [
    'Hello',
    'Halo',
    'Hola',
    'Bonjour',
    'Ciao',
    'Hallo',
    'Olá',
    'Merhaba',
    'Привет',
    'Γεια σου',
    'こんにちは',
    '안녕하세요',
    '你好',
    'Xin chào',
    'สวัสดี',
    'नमस्ते',
    'مرحبا',
    'Salamat',
  ];
  const TYPE_MS = 110;
  const DELETE_MS = 55;
  const HOLD_MS = 1600;
  const GAP_MS = 350;

  const target = document.querySelector('.greeting');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Split by user-perceived character so Thai, Devanagari and Korean type cleanly.
  const segmenter = 'Segmenter' in Intl ? new Intl.Segmenter() : null;
  const chars = (word) =>
    segmenter ? [...segmenter.segment(word)].map((s) => s.segment) : [...word];
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  async function run() {
    for (let i = 0; ; i = (i + 1) % GREETINGS.length) {
      const word = chars(GREETINGS[i]);
      const isRtl = /[֐-ࣿ]/.test(GREETINGS[i]);
      target.dir = isRtl ? 'rtl' : 'auto';
      for (let n = 1; n <= word.length; n++) {
        target.textContent = word.slice(0, n).join('');
        await wait(TYPE_MS);
      }
      await wait(HOLD_MS);
      for (let n = word.length - 1; n >= 0; n--) {
        target.textContent = word.slice(0, n).join('');
        await wait(DELETE_MS);
      }
      await wait(GAP_MS);
    }
  }

  // Reduced motion keeps the static "Hello" from the HTML.
  if (target && !reduced) run();
}
