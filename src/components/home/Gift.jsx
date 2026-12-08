// Gift: any #gift-open button (home hero, About ending) opens a sealed card pack, rolled fresh on every open.
// Pack, tear, deal and turn: @react-cards-opening. Then the card up close: FlipCard, with a HoloCard portrait on
// the front and the contact links on the back.
import { usePrefersReducedMotion } from '@react-cards-opening/core';
import { CARD_PACK_LABELS, CardPack, customTheme } from '@react-cards-opening/ui';
import '@react-cards-opening/ui/styles.css';
import { useEffect, useRef, useState } from 'react';
import { Skeleton } from 'skullet/react';
import 'skullet/styles.css';
import FlipCard from '../about/FlipCard.jsx';
import HoloCard from '../about/HoloCard.jsx';
import '../../styles/gift-pack.css';

// Gacha rarity, 1 to 6 stars; weight = relative odds. The ids are the library's own six tiers, so each keeps its
// colour, and the effects follow the library's loudness: the top two get the full show.
const RARITIES = [
  { id: 'common', label: 'Entry Level', weight: 30, effect: 'quiet' },
  { id: 'uncommon', label: 'Reguler', weight: 25, effect: 'quiet' },
  { id: 'rare', label: 'Pro Max', weight: 20, effect: 'quiet' },
  { id: 'epic', label: 'Super Unique', weight: 13, effect: 'loud' },
  { id: 'legendary', label: 'Ultra Rare', weight: 8, effect: 'legendary' },
  { id: 'mythic', label: 'Irredeemable Special', weight: 4, effect: 'mythic' },
];
const STATS = ['Aura', 'Rizz', 'Whimsy', 'Delulu'];
const THEME = customTheme('#d6ff50'); // the intro lime (DESIGN.md, "Intro pack")
const LABELS = {
  tear: 'Buka pack kartu',
  hint: (state) => (state.stage === 'sealed' ? 'tap to open' : CARD_PACK_LABELS.hint(state)),
};
const QUOTE_API = 'https://dummyjson.com/quotes/random'; // free, no key, allows any site to read it
const SAMPLE_QUOTE = '"Sample quote, about as long as the ones the service sends." — Author'; // sizes the skeleton only
const SHOW_MS = 1400; // the turn's rays and flash play on the table before the card comes up close

const randomInt = (min, max) => min + Math.floor(Math.random() * (max - min + 1));

function rollCard() {
  let roll = Math.random() * RARITIES.reduce((sum, rarity) => sum + rarity.weight, 0);
  const index = RARITIES.findIndex((rarity) => (roll -= rarity.weight) < 0);
  return {
    id: String(Date.now()),
    name: 'ARLO DENDI',
    rarity: RARITIES[index].id,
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

// Keeps a link's press and Enter to the link: FlipCard would take them as a flip.
const keepToLink = (event) => event.stopPropagation();

export default function Gift({ links }) {
  const [card, setCard] = useState(null); // null: closed
  const [opened, setOpened] = useState([]);
  const [landed, setLanded] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const quote = useQuote(card?.id);
  const reduced = usePrefersReducedMotion();
  const screen = useRef(null);
  const open = card !== null;

  // Caught on the document: on About the #gift-open button is a React island that may hydrate later.
  useEffect(() => {
    const onClick = (event) => {
      if (!event.target.closest('#gift-open')) return;
      setCard(rollCard());
      setOpened([]);
      setLanded(false);
      setFlipped(false);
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
    screen.current.querySelector('.rco-pack-sealed')?.focus({ preventScroll: true });
    return () => {
      site.inert = false;
      document.removeEventListener('keydown', onKeydown);
    };
  }, [open]);

  useEffect(() => {
    if (opened.length === 0) return;
    const timer = setTimeout(() => setLanded(true), reduced ? 0 : SHOW_MS);
    return () => clearTimeout(timer);
  }, [opened, reduced]);

  useEffect(() => {
    if (landed) document.getElementById('pack-done')?.focus({ preventScroll: true });
  }, [landed]);

  function close() {
    setCard(null);
    setOpened([]);
    document.getElementById('gift-open')?.focus({ preventScroll: true });
  }

  const width = Math.min(300, Math.round(window.innerWidth * 0.72));

  return (
    <div
      ref={screen}
      className={`pack-screen${open ? ' is-open' : ''}`}
      id="pack-screen"
      role="dialog"
      aria-modal="true"
      aria-label="Claim your gift!"
      inert={!open}
    >
      <button className="pack-skip" id="pack-close" type="button" onClick={close}>
        Close ✕
      </button>
      {/* keyed on the pull: every open mounts a fresh, sealed pack with no state from the last one */}
      {open && !landed ? (
        <CardPack
          key={card.id}
          cards={[card]}
          opened={opened}
          onOpen={(id) => setOpened([id])}
          theme={THEME}
          rarities={RARITIES}
          labels={LABELS}
        />
      ) : null}
      {open && landed ? (
        <>
          <div className="card" id="card" key={card.id}>
            <FlipCard
              flipped={flipped}
              onFlipChange={setFlipped}
              width={width}
              height={Math.round((width * 88) / 63)}
              radius={14}
              background="transparent"
              ariaLabel="Tap to flip"
              front={
                <div className="card-face card-front">
                  <div className="card-head">
                    <b>{card.name}</b>
                    <span className="card-type">🌍 Earth-{card.earth}</span>
                  </div>
                  <HoloCard
                    image="/assets/img/card.webp"
                    alt="Ilustrasi Arlo Dendi di pantai saat senja"
                    width={width}
                    radius={8}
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
              }
              back={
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
              }
            />
          </div>
          <div className="pack-actions">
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
