'use client';
// reacthive/card-pack from 21st.dev. Edited for arlodendi.id: its Tailwind classes are plain CSS (cp-* in
// src/styles/gift-pack.css); the pack's words come in as props; onDealt replaces the "Open Another Pack" button.

import { useEffect, useRef, useState } from 'react';

export type PackCard = {
  src: string;
  alt: string;
  name: string;
  no: string;
  tier: string;
  rare?: boolean;
  tone?: string;
};
export type Pack = {
  name: string;
  note: string;
  hint: string;
  label: string;
  color: string;
  cards: PackCard[];
};

type Props = {
  /** The packs, opened one after another. Put the rare card last in each. */
  packs: Pack[];
  /** Every card is out and turned over. */
  onDealt?: () => void;
  className?: string;
};

const SCENE = 'cubic-bezier(0.76, 0, 0.24, 1)';
const OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';
const CONFETTI = ['#ff4fa3', '#ffd23f', '#3dd68c', '#3c8bff', '#a066ff', '#ff7a3d', '#ffffff'];

/** The strip above the tear is cut into this many slices, so its torn part can curl like foil. */
const SLICES = 40;
/** The strip's height and where the body starts, as shares of the pack: the strip overlaps the body a little. */
const STRIP = 0.15;
const BODY = 0.13;

// The tear line, in the strip's height (0 top, 1 bottom): a slow wander plus small sharp teeth. The strip's bottom
// and the body's top share it, so the two halves fit together exactly. A fixed seed, so server and client agree.
const noise = (i: number) => {
  const v = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const RAG = Array.from({ length: 81 }, (_, i) => {
  const t = i / 80;
  const y = 0.925 + Math.sin(t * 9.3 + 1.2) * 0.025 + (noise(i) - 0.5) * 0.06;
  return { x: t * 100, y: Math.min(0.985, Math.max(0.875, y)) };
});
const pct = (n: number) => `${n.toFixed(3)}%`;
/** The strip: crimped teeth along the top, the tear along the bottom. */
const STRIP_CLIP = (() => {
  const pts: string[] = [];
  for (let i = 0; i <= 28; i++) pts.push(`${pct((i / 28) * 100)} ${i % 2 ? '20%' : '0%'}`);
  for (let i = RAG.length - 1; i >= 0; i--) pts.push(`${pct(RAG[i].x)} ${pct(RAG[i].y * 100)}`);
  return `polygon(${pts.join(',')})`;
})();
/** The body: the tear along the top, crimped teeth along the bottom. */
const BODY_CLIP = (() => {
  const pts = RAG.map((p) => `${pct(p.x)} ${pct(((p.y * STRIP - BODY) / (1 - BODY)) * 100)}`);
  for (let i = 28; i >= 0; i--) pts.push(`${pct((i / 28) * 100)} ${i % 2 ? '96.3%' : '100%'}`);
  return `polygon(${pts.join(',')})`;
})();
/** The torn edge, for the white fibres left along the body. */
const RAG_LINE = RAG.map((p) => `${p.x.toFixed(2)},${(p.y * 100).toFixed(2)}`).join(' ');
/** The inside of the foil: brushed silver, a little crinkled. */
const SILVER =
  'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.5) 18%, rgba(255,255,255,0) 31%, rgba(0,0,0,0.06) 47%, rgba(255,255,255,0.35) 63%, rgba(255,255,255,0) 78%, rgba(0,0,0,0.05) 92%), linear-gradient(180deg, #f1f2f4, #cfd3d9 40%, #eceef1 58%, #b4bac2)';

/**
 * A foil pack of cards to open. Tear it along the top, dragging the strip off with your finger, or just click it,
 * and light leaks through the slit; the strip flies, confetti bursts, the cards rise out and the pack drops
 * away. The cards deal into a hand face down, turn over one by one, and the rare one comes last, in holo foil,
 * with its own burst. Every card tilts and shimmers under the pointer.
 */
export function CardPack({ packs, onDealt, className = '' }: Props) {
  const stage = useRef<HTMLDivElement>(null);
  const packEl = useRef<HTMLButtonElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const slit = useRef<HTMLDivElement>(null);
  const mouth = useRef<HTMLSpanElement>(null);
  const fibres = useRef<HTMLDivElement>(null);
  const slices = useRef<(HTMLDivElement | null)[]>([]);
  // The strip's size, measured when a tear starts, and how far the hand has pulled the flap up.
  const geo = useRef({ w: 0, h: 0 });
  const pull = useRef(0);
  const rays = useRef<HTMLDivElement>(null);
  const confetti = useRef<HTMLCanvasElement>(null);
  const cardEls = useRef<(HTMLDivElement | null)[]>([]);
  const [which] = useState(0);
  const [phase, setPhase] = useState<'sealed' | 'opening' | 'dealt'>('sealed');
  const [said, setSaid] = useState('');
  const tear = useRef(0);
  const busy = useRef(false);
  const pack = packs[which % packs.length];

  // Confetti: little pieces of paper with gravity, drag and spin, drawn only while any are in the air.
  const pieces = useRef<
    {
      x: number;
      y: number;
      vx: number;
      vy: number;
      r: number;
      vr: number;
      w: number;
      h: number;
      c: string;
      life: number;
    }[]
  >([]);
  // Starts the confetti loop; it stops by itself once the last piece has landed.
  const fling = useRef(() => {});
  const burst = (x: number, y: number, count: number, spread = 1) => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    for (let i = 0; i < count; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.6 * spread;
      const s = 380 + Math.random() * 620;
      pieces.current.push({
        x,
        y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        r: Math.random() * 6,
        vr: (Math.random() - 0.5) * 14,
        w: 5 + Math.random() * 7,
        h: 3 + Math.random() * 5,
        c: CONFETTI[i % CONFETTI.length],
        life: 1,
      });
    }
    fling.current();
  };
  useEffect(() => {
    const cv = confetti.current!;
    const ctx = cv.getContext('2d')!;
    let raf = 0;
    let then = performance.now();
    let running = false;
    fling.current = () => {
      if (running) return;
      running = true;
      then = performance.now();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(cv.clientWidth * dpr);
      cv.height = Math.round(cv.clientHeight * dpr);
      raf = requestAnimationFrame(frame);
    };
    const frame = () => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - then) / 1000);
      then = now;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (!pieces.current.length) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, cv.width, cv.height);
        running = false;
        return;
      }
      raf = requestAnimationFrame(frame);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);
      pieces.current = pieces.current.filter((p) => p.life > 0 && p.y < cv.clientHeight + 40);
      for (const p of pieces.current) {
        p.vy += 900 * dt;
        p.vx *= Math.exp(-dt * 1.6);
        p.vy *= Math.exp(-dt * 1.2);
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.r += p.vr * dt;
        p.life -= dt * 0.3;
        ctx.setTransform(
          dpr * Math.cos(p.r),
          dpr * Math.sin(p.r),
          -dpr * Math.sin(p.r) * Math.cos(p.r * 2),
          dpr * Math.cos(p.r) * Math.cos(p.r * 2),
          p.x * dpr,
          p.y * dpr,
        );
        ctx.globalAlpha = Math.min(1, p.life * 2);
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      }
    };
    return () => {
      cancelAnimationFrame(raf);
      fling.current = () => {};
    };
  }, []);

  // The sealed pack floats, and leans toward the pointer.
  useEffect(() => {
    const el = stage.current!;
    const look = { x: 0, y: 0, sx: 0, sy: 0 };
    let raf = 0;
    let then = performance.now();
    // The lean eases toward the pointer and stops asking for frames once it has caught up.
    let running = false;
    const wake = () => {
      if (running) return;
      running = true;
      then = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const onMove = (e: PointerEvent) => {
      const b = el.getBoundingClientRect();
      look.x = ((e.clientX - b.left) / b.width) * 2 - 1;
      look.y = ((e.clientY - b.top) / b.height) * 2 - 1;
      wake();
    };
    const frame = () => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - then) / 1000);
      then = now;
      const k = 1 - Math.exp(-dt * 5);
      look.sx += (look.x - look.sx) * k;
      look.sy += (look.y - look.sy) * k;
      if (Math.abs(look.x - look.sx) + Math.abs(look.y - look.sy) < 0.002) {
        look.sx = look.x;
        look.sy = look.y;
        running = false;
      } else raf = requestAnimationFrame(frame);
      const p = packEl.current;
      if (p) {
        p.style.setProperty('--ry', `${(look.sx * 14).toFixed(2)}deg`);
        p.style.setProperty('--rx', `${(-look.sy * 10).toFixed(2)}deg`);
        p.style.setProperty('--mx', `${(50 + look.sx * 40).toFixed(1)}%`);
        p.style.setProperty('--my', `${(50 + look.sy * 40).toFixed(1)}%`);
      }
    };
    el.addEventListener('pointermove', onMove);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener('pointermove', onMove);
    };
  }, []);

  const measure = () => {
    if (strip.current)
      geo.current = { w: strip.current.offsetWidth, h: strip.current.offsetHeight };
  };

  // How far the strip is torn, 0 to 1, and how far the hand has lifted it, in pixels. The tear runs left to
  // right; behind it the free flap curls back over itself round a fold that travels with the tear (each slice
  // sits on a cylinder at the tear, then lies flat beyond it, silver side up), rising toward the hand.
  const setTear = (p: number, up = 0) => {
    tear.current = p;
    pull.current = up;
    if (!geo.current.w) measure();
    const { w, h } = geo.current;
    if (!w) return;
    const sw = w / SLICES;
    const front = p * (w + sw);
    const r = w * 0.055;
    const lift = up * 0.8 + p * h * 0.3;
    const lean = Math.min(0.6, p * 0.18 + up / (h * 14));
    for (let i = 0; i < SLICES; i++) {
      const sl = slices.current[i];
      if (!sl) continue;
      const mid = (i + 0.5) * sw;
      const s = front - mid;
      const shades = sl.querySelectorAll<HTMLElement>('[data-shade]');
      if (s <= 0) {
        if (sl.style.transform) {
          sl.style.transform = '';
          shades.forEach((x) => (x.style.opacity = '0'));
        }
        continue;
      }
      const th = Math.min(Math.PI, s / r);
      const k = th / Math.PI;
      let x: number;
      let y: number;
      let z: number;
      if (s < Math.PI * r) {
        x = front - r * Math.sin(th);
        y = -lift * k;
        z = r * (1 - Math.cos(th));
      } else {
        const d = s - Math.PI * r;
        x = front + d * Math.cos(lean);
        y = -lift - d * Math.sin(lean);
        z = 2 * r;
      }
      sl.style.transform = `translate3d(${(x - mid).toFixed(2)}px, ${y.toFixed(2)}px, ${z.toFixed(2)}px) rotateZ(${(-lean * k).toFixed(4)}rad) rotateY(${th.toFixed(4)}rad)`;
      // The foil darkens as it turns away from the light; the silver is darkest edge on.
      shades[0].style.opacity = (0.5 * Math.sin(th / 2) ** 2).toFixed(3);
      shades[1].style.opacity = (0.45 * Math.cos(th / 2) ** 2).toFixed(3);
    }
    const open = Math.min(1, front / w);
    const hide = `inset(0 ${((1 - open) * 100).toFixed(2)}% 0 0)`;
    if (mouth.current) mouth.current.style.clipPath = hide;
    if (fibres.current) fibres.current.style.clipPath = hide;
    if (slit.current) {
      slit.current.style.opacity = String(Math.min(1, p * 1.6));
      slit.current.style.transform = `scaleX(${open.toFixed(3)})`;
    }
    if (rays.current) rays.current.style.opacity = String(p * 0.35);
  };

  // Whether the cards fit side by side in a row with room to spare; if not (phones, tablets upright) they're
  // dealt into a fanned hand.
  const fits = (n: number) => {
    const w = stage.current!.clientWidth;
    const card = cardEls.current[0]!.offsetWidth;
    return n * card + (n - 1) * Math.min(28, w * 0.02) <= w * 0.92;
  };
  // Where each card ends up: a row when it fits, otherwise a hand fanned as wide as the screen allows.
  const spot = (i: number, n: number, row: boolean) => {
    const w = stage.current!.clientWidth;
    const mid = (n - 1) / 2;
    const card = cardEls.current[i]!.offsetWidth;
    if (row) return { x: (i - mid) * (card + Math.min(28, w * 0.02)), y: 10, r: (i - mid) * 1.2 };
    const step = Math.min(
      card * 0.6,
      Math.max(card * 0.28, (w * 0.88 - card) / Math.max(1, n - 1)),
    );
    return { x: (i - mid) * step, y: Math.abs(i - mid) ** 2 * 8 + 10, r: (i - mid) * 6 };
  };

  const open = async () => {
    if (busy.current || phase !== 'sealed') return;
    busy.current = true;
    setPhase('opening');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const d = (ms: number) => (reduced ? 1 : ms);
    const st = stage.current!;
    const pk = packEl.current!;
    const pb = pk.getBoundingClientRect();
    const sb = st.getBoundingClientRect();
    // Finish the tear, the hand lifting as it goes, then the torn strip flies off.
    measure();
    const from = tear.current;
    const lifted = pull.current;
    const goal = Math.max(lifted, geo.current.h * 1.4);
    await new Promise<void>((done) => {
      const t0 = performance.now();
      const run = (now: number) => {
        const t = Math.min(1, (now - t0) / d(640 * (1 - from) + 1));
        const e = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
        setTear(from + (1 - from) * e, lifted + (goal - lifted) * e);
        if (t < 1) requestAnimationFrame(run);
        else done();
      };
      requestAnimationFrame(run);
    });
    strip.current?.animate(
      [
        { transform: 'translate(0, 0) rotate(0deg)', opacity: 1 },
        { transform: 'translate(90px, -240px) rotate(32deg)', opacity: 0, offset: 1 },
      ],
      { duration: d(760), easing: OUT, fill: 'forwards' },
    );
    burst(pb.left - sb.left + pb.width / 2, pb.top - sb.top + pb.height * 0.1, 120);
    rays.current?.animate(
      [
        { opacity: 0.35, scale: 0.6 },
        { opacity: 0.9, scale: 1.15, offset: 0.3 },
        { opacity: 0, scale: 1.4 },
      ],
      { duration: d(1800), easing: 'ease-out', fill: 'forwards' },
    );
    // The cards rise out of the pack, one after another.
    const n = pack.cards.length;
    const rise = cardEls.current.slice(0, n).map(
      (c, i) =>
        c!.animate(
          [
            { transform: 'translate(-50%, -50%) scale(0.82)' },
            {
              transform: `translate(-50%, calc(-50% - ${pb.height * 0.6}px)) scale(0.86) rotate(${(i - (n - 1) / 2) * 3}deg)`,
            },
          ],
          {
            duration: d(650),
            delay: d(i * 90),
            easing: OUT,
            fill: 'forwards',
          },
        ).finished,
    );
    await new Promise((r) => setTimeout(r, d(420)));
    // The empty pack drops away.
    pk.animate(
      [
        { translate: '-50% -50%', rotate: '0deg' },
        { translate: `-50% calc(-50% + ${sb.height}px)`, rotate: '9deg' },
      ],
      { duration: d(900), easing: SCENE, fill: 'forwards' },
    );
    await Promise.all(rise);
    // Dealt into a hand, face down, all together like a fan opening: they leave and arrive as one, so no card
    // ever crosses another on its way. The turn starts as they settle, not after, so there's no dead beat.
    const row = fits(n);
    const dealt = Promise.all(
      cardEls.current.slice(0, n).map((c, i) => {
        const s = spot(i, n, row);
        const now = getComputedStyle(c!).transform;
        return c!.animate(
          [
            { transform: now },
            {
              transform: `translate(calc(-50% + ${s.x}px), calc(-50% + ${s.y}px)) rotate(${s.r}deg)`,
            },
          ],
          { duration: d(800), easing: SCENE, fill: 'forwards' },
        ).finished;
      }),
    );
    await new Promise((r) => setTimeout(r, d(620)));
    // Then turned over in a wave, left to right, at one steady pace. The rare card is last in the wave and
    // doesn't wait: it lifts a little as it turns and bursts as it lands.
    await Promise.all(
      cardEls.current.slice(0, n).map((c, i) => {
        const inner = c!.firstElementChild as HTMLElement;
        const rare = pack.cards[i].rare;
        const delay = d(i * 120);
        if (rare)
          setTimeout(
            () => {
              const cb = c!.getBoundingClientRect();
              burst(cb.left - sb.left + cb.width / 2, cb.top - sb.top + cb.height * 0.4, 90, 2.2);
            },
            delay + d(460),
          );
        return inner.animate(
          [
            { transform: 'rotateY(180deg)' },
            { transform: rare ? 'rotateY(0deg) scale(1.08)' : 'rotateY(0deg)', offset: 0.75 },
            { transform: 'rotateY(0deg)' },
          ],
          { duration: d(720), delay, easing: SCENE, fill: 'forwards' },
        ).finished;
      }),
    );
    await dealt;
    setSaid(`You got ${pack.cards.map((c) => c.name).join(', ')}.`);
    setPhase('dealt');
    busy.current = false;
    onDealt?.();
  };

  // Once dealt, the hand answers the pointer as one: every card lifts by how near the pointer is to it, falling
  // off smoothly to either side, so sliding across sends a soft wave through the hand, and the card under the
  // pointer tilts toward it. All of it eases on one clock and stops asking for frames once settled.
  useEffect(() => {
    if (phase !== 'dealt') return;
    const st = stage.current!;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cards = cardEls.current.slice(0, pack.cards.length).map((el) => ({
      el: el!,
      face: el!.firstElementChild!.firstElementChild as HTMLElement,
      lift: 0,
      tx: 0,
      ty: 0,
      goal: { lift: 0, tx: 0, ty: 0 },
    }));
    // The cards don't move once dealt, so their boxes are measured on the first move and again after a resize.
    let boxes: DOMRect[] | null = null;
    let raf = 0;
    let then = performance.now();
    let running = false;
    const frame = () => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - then) / 1000);
      then = now;
      const k = reduced ? 1 : 1 - Math.exp(-dt * 11);
      let moving = false;
      for (const c of cards) {
        c.lift += (c.goal.lift - c.lift) * k;
        c.tx += (c.goal.tx - c.tx) * k;
        c.ty += (c.goal.ty - c.ty) * k;
        if (
          Math.abs(c.goal.lift - c.lift) + Math.abs(c.goal.tx - c.tx) + Math.abs(c.goal.ty - c.ty) >
          0.02
        )
          moving = true;
        else Object.assign(c, c.goal);
        c.face.style.transform = `translate3d(0, ${(-c.lift).toFixed(2)}px, 0) rotateX(${c.tx.toFixed(2)}deg) rotateY(${c.ty.toFixed(2)}deg)`;
      }
      if (moving) raf = requestAnimationFrame(frame);
      else running = false;
    };
    const wake = () => {
      if (running) return;
      running = true;
      then = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const onMove = (e: PointerEvent) => {
      if (!boxes) boxes = cards.map((c) => c.el.getBoundingClientRect());
      const bx = boxes;
      const w = bx[0].width;
      const top = Math.min(...bx.map((b) => b.top));
      const bottom = Math.max(...bx.map((b) => b.bottom));
      const near =
        e.clientY > top - 60 &&
        e.clientY < bottom + 60 &&
        e.clientX > bx[0].left - w * 0.6 &&
        e.clientX < bx[bx.length - 1].right + w * 0.6;
      // The card under the pointer: the topmost one, where a fanned hand overlaps.
      let hit = -1;
      bx.forEach((b, i) => {
        if (
          e.clientX >= b.left &&
          e.clientX <= b.right &&
          e.clientY >= b.top &&
          e.clientY <= b.bottom
        )
          hit = i;
      });
      cards.forEach((c, i) => {
        const b = bx[i];
        const d = (e.clientX - (b.left + b.width / 2)) / (w * 0.85);
        c.goal.lift = near && !reduced ? 16 * Math.exp(-d * d) : near && i === hit ? 10 : 0;
        c.goal.tx = i === hit && !reduced ? ((e.clientY - b.top) / b.height - 0.5) * -12 : 0;
        c.goal.ty = i === hit && !reduced ? ((e.clientX - b.left) / b.width - 0.5) * 14 : 0;
      });
      wake();
    };
    const onLeave = () => {
      cards.forEach((c) => (c.goal = { lift: 0, tx: 0, ty: 0 }));
      wake();
    };
    const onResize = () => (boxes = null);
    st.addEventListener('pointermove', onMove);
    st.addEventListener('pointerleave', onLeave);
    addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(raf);
      st.removeEventListener('pointermove', onMove);
      st.removeEventListener('pointerleave', onLeave);
      removeEventListener('resize', onResize);
    };
  }, [phase, pack.cards.length]);

  // Tearing by hand: press on the strip and drag right along the perforation.
  const drag = useRef<{ x: number; y: number; w: number; moved: boolean } | null>(null);
  const onDown = (e: React.PointerEvent) => {
    if (phase !== 'sealed' || busy.current) return;
    const b = packEl.current!.getBoundingClientRect();
    if (e.clientY > b.top + b.height * 0.24) return;
    packEl.current!.setPointerCapture(e.pointerId);
    measure();
    drag.current = { x: e.clientX, y: e.clientY, w: b.width, moved: false };
  };
  const onMove = (e: React.PointerEvent) => {
    if (!drag.current) return;
    const p = Math.max(0, Math.min(1, (e.clientX - drag.current.x) / (drag.current.w * 0.8)));
    if (p > 0.02) drag.current.moved = true;
    // Lifting the hand lifts the flap; it can't be pushed down into the pack.
    setTear(
      p,
      Math.max(0, Math.min(geo.current.h * 4, drag.current.y - e.clientY)) * Math.min(1, p * 6),
    );
    if (p >= 1) {
      drag.current = null;
      open();
    }
  };
  const onUp = () => {
    const dr = drag.current;
    drag.current = null;
    if (!dr) return;
    if (tear.current > 0.55) open();
    else if (dr.moved) {
      // Not far enough: the strip settles back.
      const from = tear.current;
      const up = pull.current;
      const t0 = performance.now();
      const run = (now: number) => {
        const t = Math.min(1, (now - t0) / 380);
        setTear(from * (1 - t) ** 2, up * (1 - t) ** 2);
        if (t < 1) requestAnimationFrame(run);
      };
      requestAnimationFrame(run);
    }
  };

  const foil = (color: string) => ({
    background: `radial-gradient(70% 50% at var(--mx,50%) var(--my,40%), rgba(255,255,255,0.45), rgba(255,255,255,0) 60%), repeating-linear-gradient(118deg, rgba(255,255,255,0) 0 9px, rgba(255,255,255,0.07) 10px 11px, rgba(0,0,0,0.05) 12px 14px), linear-gradient(90deg, rgba(0,0,0,0.28), rgba(0,0,0,0) 14%, rgba(0,0,0,0) 86%, rgba(0,0,0,0.3)), ${color}`,
  });

  return (
    <div ref={stage} className={`cp-stage ${className}`}>
      {/* The light behind it all when the pack opens. */}
      <div ref={rays} aria-hidden="true" className="cp-rays" />

      {/* The cards, hidden while the pack is sealed so none can show round it; they rise out once it opens. */}
      {pack.cards.map((c, i) => (
        <div
          key={`${which}-${i}`}
          ref={(node) => {
            cardEls.current[i] = node;
          }}
          className="cp-card"
          data-sealed={phase === 'sealed' ? '' : undefined}
          onPointerMove={(e) => {
            const b = e.currentTarget.getBoundingClientRect();
            e.currentTarget.style.setProperty(
              '--cx',
              `${(((e.clientX - b.left) / b.width) * 100).toFixed(1)}%`,
            );
            e.currentTarget.style.setProperty(
              '--cy',
              `${(((e.clientY - b.top) / b.height) * 100).toFixed(1)}%`,
            );
          }}
        >
          <div className="cp-card-inner">
            <div className="cp-face" style={{ background: c.tone ?? '#f4f1ec' }}>
              <div className="cp-face-body">
                <div className="cp-face-head">
                  <span>{c.name}</span>
                  <span className="cp-face-no">{c.no}</span>
                </div>
                <img src={c.src} alt={c.alt} draggable={false} />
                <div className="cp-face-tier">{c.tier}</div>
              </div>
              {/* The foil: faint on every card, full rainbow on the rare one, sliding with the pointer. */}
              <div
                aria-hidden="true"
                className="cp-foil"
                style={{
                  opacity: c.rare ? 0.85 : 0.25,
                  backgroundImage:
                    'linear-gradient(115deg, transparent 15%, #ff4fd0 28%, #ffcf4a 38%, #3dffa0 48%, #3dc8ff 58%, #a070ff 70%, transparent 85%)',
                  backgroundSize: '260% 260%',
                  backgroundPosition: 'calc(100% - var(--cx, 30%)) calc(100% - var(--cy, 30%))',
                }}
              />
              <div aria-hidden="true" className="cp-glare" />
            </div>
            {/* The back: a white-bordered card with the pack's colour inside, scattered with small stars. */}
            <div aria-hidden="true" className="cp-back">
              <div className="cp-back-fill" style={{ background: pack.color }}>
                <div className="cp-back-dots" />
                <svg viewBox="0 0 100 100" className="cp-back-star">
                  <path
                    d="M50 4 C56 34 66 44 96 50 C66 56 56 66 50 96 C44 66 34 56 4 50 C34 44 44 34 50 4 Z"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="3"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>
      ))}

      {/* The pack. */}
      <button
        ref={packEl}
        type="button"
        aria-label={pack.label}
        disabled={phase !== 'sealed'}
        onClick={() => !drag.current?.moved && tear.current < 0.02 && open()}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        className="cp-pack"
        style={{ transform: 'rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg))' }}
      >
        <span className="cp-pack-float">
          {/* The body, below the perforation. */}
          <span className="cp-pack-body" style={{ clipPath: BODY_CLIP, ...foil(pack.color) }}>
            {/* The mouth of the pack, dark inside, opening behind the tear. */}
            <span ref={mouth} className="cp-mouth" style={{ clipPath: 'inset(0 100% 0 0)' }} />
            <span className="cp-pack-title">
              <span className="cp-pack-name">{pack.name}</span>
              <span className="cp-pack-note">{pack.note}</span>
            </span>
            {/* The emblem: a four-pointed star in polished metal. */}
            <svg viewBox="0 0 100 100" aria-hidden="true" className="cp-emblem">
              <defs>
                <linearGradient id={`metal-${which}`} x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#ffffff" />
                  <stop offset="0.35" stopColor="#c9d2ff" />
                  <stop offset="0.55" stopColor="#ffd6f0" />
                  <stop offset="0.8" stopColor="#9fb0d9" />
                  <stop offset="1" stopColor="#ffffff" />
                </linearGradient>
              </defs>
              <path
                d="M50 4 C56 34 66 44 96 50 C66 56 56 66 50 96 C44 66 34 56 4 50 C34 44 44 34 50 4 Z"
                fill={`url(#metal-${which})`}
              />
            </svg>
            <span className="cp-pack-hint">{pack.hint}</span>
          </span>
          {/* Light leaking out of the opening as it tears. */}
          <div ref={slit} aria-hidden="true" className="cp-slit" />
          {/* White fibres left along the torn edge of the body. */}
          <div
            ref={fibres}
            aria-hidden="true"
            className="cp-fibres"
            style={{ clipPath: 'inset(0 100% 0 0)' }}
          >
            <svg viewBox="0 0 100 100" preserveAspectRatio="none">
              <polyline
                points={RAG_LINE}
                fill="none"
                stroke="rgba(255,255,255,0.55)"
                strokeWidth="3"
                vectorEffect="non-scaling-stroke"
                strokeLinejoin="bevel"
              />
              <polyline
                points={RAG_LINE}
                fill="none"
                stroke="#fff"
                strokeWidth="1.2"
                vectorEffect="non-scaling-stroke"
                strokeLinejoin="bevel"
              />
            </svg>
          </div>
          {/* The strip above the tear, in slices: foil on the front, silver behind. */}
          <div ref={strip} aria-hidden="true" className="cp-strip">
            {Array.from({ length: SLICES }, (_, i) => (
              <div
                key={i}
                ref={(node) => {
                  slices.current[i] = node;
                }}
                className="cp-slice"
                style={{ left: `${(i / SLICES) * 100}%`, width: `${100 / SLICES}%` }}
              >
                {/* A hair wider than the slice, so the slices never show a seam as they curl. */}
                <div className="cp-slice-side" style={{ clipPath: 'inset(0 -0.5px)' }}>
                  <div
                    className="cp-slice-paint"
                    style={{
                      left: `${-i * 100}%`,
                      width: `${SLICES * 100}%`,
                      clipPath: STRIP_CLIP,
                      ...foil(pack.color),
                    }}
                  >
                    <span className="cp-perf" />
                    <span data-shade className="cp-shade" />
                  </div>
                </div>
                <div
                  className="cp-slice-side cp-slice-back"
                  style={{ clipPath: 'inset(0 -0.5px)' }}
                >
                  <div
                    className="cp-slice-paint"
                    style={{
                      left: `${-i * 100}%`,
                      width: `${SLICES * 100}%`,
                      clipPath: STRIP_CLIP,
                      background: SILVER,
                    }}
                  >
                    <span data-shade className="cp-shade" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </span>
      </button>

      <canvas ref={confetti} aria-hidden="true" className="cp-confetti" />

      <p className="cp-sr-only" aria-live="polite">
        {said}
      </p>
    </div>
  );
}

export default CardPack;
