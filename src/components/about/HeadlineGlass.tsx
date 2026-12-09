// The hero headline, revealed by ReactDrops Liquid Glass Logo as its wordmark, in the page's own font.
// On phones it breaks into two lines (liquid-glass-logo-renderer.ts is edited to draw "\n").
import { useEffect, useRef, useState } from 'react';
import { LiquidGlassLogo } from './liquid-glass-logo';

const PHONE = '(max-width: 600px)';

// Break at the space nearest the middle.
const twoLines = (text: string) => {
  const spaces = [...text.matchAll(/ /g)].map((m) => m.index);
  if (!spaces.length) return text;
  const cut = spaces.reduce((a, b) =>
    Math.abs(b - text.length / 2) < Math.abs(a - text.length / 2) ? b : a,
  );
  return `${text.slice(0, cut)}\n${text.slice(cut + 1)}`;
};

export function HeadlineGlass({ text }: { text: string }) {
  const probe = useRef<HTMLSpanElement>(null);
  const [font, setFont] = useState<{ family: string; weight: number } | null>(null);
  const [phone, setPhone] = useState(false);

  useEffect(() => {
    const style = getComputedStyle(probe.current!);
    setFont({ family: style.fontFamily, weight: Number(style.fontWeight) || 400 });
    const query = window.matchMedia(PHONE);
    const update = () => setPhone(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  return (
    <div className="headline-glass">
      {/* lends the page's font to the canvas drawing */}
      <span ref={probe} className="headline-glass-probe" aria-hidden="true" />
      {font && (
        <LiquidGlassLogo
          logo=""
          mark=""
          text={phone ? twoLines(text) : text}
          ending="wordmark"
          tile={false}
          logoSize={64} // the glass drop, not a logo tile: small, so the text gets the room
          fontFamily={font.family}
          fontWeight={font.weight}
          fontStretch="normal"
          letterSpacing={0}
          aria-label={text}
        />
      )}
    </div>
  );
}
