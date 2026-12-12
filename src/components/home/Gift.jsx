// Gift: the #gift-open button (the About page's "Reveal It Now!") opens a sealed card pack, rolled fresh on every open.
// The pack tears and deals the card face down (the 21st.dev card pack, ./card-pack.tsx); the card comes up close
// still face down, then turns over in FlipCard to its front (HoloCard portrait) with a shine behind it. After
// that it flips between the front and the contact links.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Skeleton } from 'skullet/react';
import 'skullet/styles.css';
import FlipCard from '../about/FlipCard.jsx';
import HoloCard from '../about/HoloCard.jsx';
import { CardPack, PackBack } from './card-pack.tsx';
import '../../styles/gift-pack.css';

// Gacha rarity, 1 to 6 stars; weight = relative odds, so the top tiers are rare pulls.
const RARITIES = [
  { label: 'Entry Level', weight: 30 },
  { label: 'Regular', weight: 25 },
  { label: 'Pro Max', weight: 20 },
  { label: 'Super Unique', weight: 13 },
  { label: 'Ultra Rare', weight: 8 },
  { label: 'Irredeemable Special', weight: 4 },
];
const RARE_FROM = 5; // 5 and 6 stars get the rainbow shine behind the card
const STATS = ['Aura', 'Rizz', 'Whimsy', 'Delulu'];
const PORTRAIT = {
  src: '/assets/img/card.webp',
  alt: 'Illustration of Arlo Dendi on a beach at sunset',
};
// the old pack's pink-to-blue foil (DESIGN.md, "Intro pack")
const PACK_COLOR = 'linear-gradient(160deg, #ff5b88, #b57bff 45%, #93d6ff)';
const QUOTE_API = 'https://dummyjson.com/quotes/random'; // free, no key, allows any site to read it
const SAMPLE_QUOTE = '"Sample quote, about as long as the ones the service sends." — Author'; // sizes the skeleton only
const GROW_MS = 1100; // the pack's card coming from far away up to the viewer
const TURN_MS = 600; // the reveal flip, until the front is fully round (FlipCard's spring)

const randomInt = (min, max) => min + Math.floor(Math.random() * (max - min + 1));

function rollCard() {
  let roll = Math.random() * RARITIES.reduce((sum, rarity) => sum + rarity.weight, 0);
  const index = RARITIES.findIndex((rarity) => (roll -= rarity.weight) < 0);
  return {
    id: String(Date.now()),
    name: 'ARLO DENDI',
    rarityLabel: RARITIES[index].label,
    stars: index + 1,
    earth: randomInt(100, 9999),
    stats: STATS.map(() => randomInt(1, 99)),
  };
}

// null while loading, false when the service is down (the quote is then left out)
function useQuote(cardId) {
  const [quote, setQuote] = useState(null);
  useEffect(() => {
    if (!cardId) return;
    let live = true;
    setQuote(null);
    fetch(QUOTE_API)
      .then((response) => (response.ok ? response.json() : Promise.reject(response.status)))
      .then(({ quote: text, author }) => live && setQuote(`"${text}" — ${author}`))
      .catch(() => live && setQuote(false));
    return () => {
      live = false;
    };
  }, [cardId]);
  return quote;
}

function CardFront({ card, quote, width }) {
  return (
    <div className="card-face card-front">
      <div className="card-head">
        <b>{card.name}</b>
        <span className="card-type">🌍 Earth-{card.earth}</span>
      </div>
      <HoloCard
        image={PORTRAIT.src}
        alt={PORTRAIT.alt}
        width={width}
        radius={8}
        preset="swirl"
        intensity={0.45}
        edgeSparkle={0.6}
        tiltMax={0}
        hoverScale={1}
        shadow={false}
        className="card-art"
      />
      <div className="card-stats">
        {STATS.map((name, i) => (
          <span key={name}>
            {name} <b>{card.stats[i]}</b>
          </span>
        ))}
      </div>
      <div className="card-foot">
        <span>
          <span aria-hidden="true">{'★'.repeat(card.stars)}</span> {card.rarityLabel}
        </span>
        {quote === false ? null : (
          <Skeleton data={quote} sample={SAMPLE_QUOTE} label="Loading quote">
            {(text) => <i>{text}</i>}
          </Skeleton>
        )}
      </div>
    </div>
  );
}

// Keeps a link's press and Enter to the link: FlipCard would take them as a flip.
const keepToLink = (event) => event.stopPropagation();

// Where an open stands: 'pack' (sealed, tearing, dealing), 'coming' (face down, coming up close), 'turning'
// (turning over to the front, the shine lighting up) and 'shown' (the viewer can flip it and close).
export default function Gift({ links }) {
  const [card, setCard] = useState(null); // null: closed
  const [stage, setStage] = useState('pack');
  const [flipped, setFlipped] = useState(false);
  const quote = useQuote(card?.id);
  const screen = useRef(null);
  const packCard = useRef(null); // where the pack's card was when the close-up took over
  const open = card !== null;
  const shown = stage === 'shown';

  // Caught on the document: on About the #gift-open button is a React island that may hydrate later.
  useEffect(() => {
    const onClick = (event) => {
      if (!event.target.closest('#gift-open')) return;
      setCard(rollCard());
      setStage('pack');
      setFlipped(true); // the close-up starts face down, like the pack's card
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  useEffect(() => {
    if (!open) return;
    const site = document.querySelector('main');
    const onKeydown = (event) => event.key === 'Escape' && close();
    site.inert = true;
    document.addEventListener('keydown', onKeydown);
    screen.current.querySelector('.cp-pack')?.focus({ preventScroll: true });
    return () => {
      site.inert = false;
      document.removeEventListener('keydown', onKeydown);
    };
  }, [open]);

  // The card is out of the pack, face down: it comes up close as it is.
  function dealt() {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    packCard.current = reduced
      ? null
      : screen.current.querySelector('.cp-card-inner')?.getBoundingClientRect();
    setStage('coming');
  }

  // The close-up starts where the pack's card is, at its size, and comes toward the viewer (FLIP), before it is
  // painted: tipped back a little while far away, settling flat as it arrives. Then it turns over.
  useLayoutEffect(() => {
    const from = packCard.current;
    const el = document.getElementById('card');
    if (stage !== 'coming') return;
    if (!from || !el) {
      setStage('turning');
      return;
    }
    const to = el.getBoundingClientRect();
    const dx = from.left + from.width / 2 - (to.left + to.width / 2);
    const dy = from.top + from.height / 2 - (to.top + to.height / 2);
    let live = true;
    el.animate(
      [
        {
          transform: `translate(${dx}px, ${dy}px) scale(${from.width / to.width}) perspective(1200px) rotateX(14deg)`,
        },
        { transform: 'translate(0, 0) scale(1) perspective(1200px) rotateX(0deg)' },
      ],
      { duration: GROW_MS, easing: 'cubic-bezier(0.65, 0, 0.35, 1)' },
    )
      .finished.then(() => live && setStage('turning'))
      .catch(() => {}); // cancelled: the gift was closed on the way
    return () => {
      live = false;
    };
  }, [stage]);

  // The reveal: the card turns to its front; once round, its back becomes the contacts.
  useEffect(() => {
    if (stage !== 'turning') return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    setFlipped(false);
    const timer = setTimeout(() => setStage('shown'), reduced ? 0 : TURN_MS);
    return () => clearTimeout(timer);
  }, [stage]);

  useEffect(() => {
    if (shown) document.getElementById('pack-done')?.focus({ preventScroll: true });
  }, [shown]);

  function close() {
    setCard(null);
    document.getElementById('gift-open')?.focus({ preventScroll: true });
  }

  const width = Math.min(300, Math.round(window.innerWidth * 0.72));
  const packWidth = Math.min(184, Math.round(window.innerWidth * 0.4)); // the pack's own card size, min(11.5rem, 40vw)

  return (
    <div
      ref={screen}
      className={`pack-screen${open ? ' is-open' : ''}`}
      data-landed={stage === 'pack' ? undefined : ''}
      id="pack-screen"
      role="dialog"
      aria-modal="true"
      aria-label="Claim your gift!"
      inert={!open}
      style={{ '--card': `${packWidth}px` }}
    >
      <button className="pack-skip" id="pack-close" type="button" onClick={close}>
        Close ✕
      </button>
      {/* keyed on the pull: every open mounts a fresh, sealed pack with no state from the last one. It stays under
          the close-up so its rays and confetti play out instead of being cut off. */}
      {open ? (
        <CardPack
          key={card.id}
          packs={[
            {
              name: 'AUTHENTIC CARD',
              note: 'Good Luck!',
              hint: 'tap to open',
              label: 'Open the card pack',
              color: PACK_COLOR,
              cards: [{ name: card.name }],
            },
          ]}
          onDealt={dealt}
        />
      ) : null}
      {/* mounted with the pack, hidden until the card is dealt, so the grow doesn't start with a heavy first render */}
      {open ? (
        <>
          <div className="card" id="card" key={card.id}>
            <div
              className="card-shine"
              aria-hidden="true"
              data-on={shown ? '' : undefined}
              data-rare={card.stars >= RARE_FROM ? '' : undefined}
            />
            <FlipCard
              flipped={flipped}
              onFlipChange={setFlipped}
              disabled={!shown}
              width={width}
              height={Math.round((width * 88) / 63)}
              radius={14}
              background="transparent"
              ariaLabel="Tap to flip"
              front={<CardFront card={card} quote={quote} width={width} />}
              back={
                shown ? (
                  <div className="card-face card-back">
                    <span className="brand-mark">✦</span>
                    <p>Let's connect?</p>
                    {links.map(({ label, url }) => (
                      <a
                        className="cta"
                        href={url}
                        key={label}
                        onPointerDown={keepToLink}
                        onKeyDown={keepToLink}
                      >
                        <span>{label}</span>
                        <b>↗</b>
                      </a>
                    ))}
                  </div>
                ) : (
                  <div className="cp-back">
                    <PackBack color={PACK_COLOR} />
                  </div>
                )
              }
            />
          </div>
          <div className="pack-actions" data-on={shown ? '' : undefined} inert={!shown}>
            <button
              className="pack-flip"
              id="pack-flip"
              type="button"
              onClick={() => setFlipped(!flipped)}
            >
              Tap to flip ↻
            </button>
            <button className="cta" id="pack-done" type="button" onClick={close}>
              <span>Close</span>
              <b>✕</b>
            </button>
          </div>
        </>
      ) : null}
    </div>
  );
}
