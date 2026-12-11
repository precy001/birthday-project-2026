import { content as C, type Photo } from './content';

export type Card = {
  id: string;
  bg: string;
  /** progress-bar track + fill colours on this card */
  seg: [string, string];
  /** ms before auto-advancing; 0 = waits for her */
  duration: number;
  html: string;
};

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const STAR = 'M50 0 57 31 82 12 67 39 100 38 70 51 96 70 63 64 70 97 50 70 30 97 37 64 4 70 30 51 0 38 33 39 18 12 43 31z';
const HEART = 'M12 21s-7.5-4.6-9.6-9.3C.9 8.3 3 4.5 6.6 4.5c2.1 0 3.6 1.2 5.4 3.2 1.8-2 3.3-3.2 5.4-3.2 3.6 0 5.7 3.8 4.2 7.2C19.5 16.4 12 21 12 21z';
const chevL = '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 3 5 8l5 5"/></svg>';
const chevR = '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 3 5 5-5 5"/></svg>';
/** A four-point sparkle, like the ones around the home-screen icon. */
const sparkle = (x: number, y: number, r: number, delay: number) =>
  `<svg class="twinkle" aria-hidden="true" width="${r * 2}" height="${r * 2}" viewBox="-1 -1 2 2" style="position:absolute;left:${x - r}px;top:${y - r}px;animation-delay:${delay}s"><path fill="#FFF7EA" d="M0 -1C.18 -.18 .18 -.18 1 0C.18 .18 .18 .18 0 1C-.18 .18 -.18 .18 -1 0C-.18 -.18 -.18 -.18 0 -1Z"/></svg>`;
/** A strip of washi tape holding a photo down. */
const tape = (style: string, color: string, rot: number) =>
  `<span class="tape" aria-hidden="true" style="${style};--tr:${rot}deg;background-color:${color}"></span>`;
/** Confetti that bursts out of the gift when she opens it: fixed spread, mostly upwards. */
const GIFT_BURST = Array.from({ length: 30 }, (_, i) => {
  const a = -Math.PI / 2 + ((i / 29) - 0.5) * 2.6 + (i % 3) * 0.07;
  const r = 110 + ((i * 41) % 120);
  const col = ['#D4FF3A', '#FFB3C7', '#FFF7EA', '#A7F3D0', '#FF8FAB'][i % 5];
  const round = i % 4 === 1;
  return `<i style="--x:${Math.round(Math.cos(a) * r)}px;--y:${Math.round(Math.sin(a) * r)}px;--rot:${(i * 53) % 360}deg;background:${col};animation-delay:${(i % 6) * 0.025}s${round ? ';border-radius:50%;width:10px;height:10px' : ''}"></i>`;
}).join('');
/** Picks a smaller font size as a line gets longer, so your words always fit their space: [up to N characters, px] steps, then the minimum. */
const fit = (text: string, steps: [number, number][], min: number) => steps.find(([n]) => text.length <= n)?.[1] ?? min;
/** Cards that move on by themselves stay up longer when there's more to read (about 15 characters a second). */
const readMs = (base: number, ...texts: string[]) => Math.max(base, 3500 + texts.join(' ').length * 65);
const IVORY_SEG: [string, string] = ['rgba(255,247,234,.28)', '#FFF7EA'];
const DARK_SEG: [string, string] = ['rgba(2,44,34,.2)', '#022C22'];

function nav(prev: [border: string, color: string] | null, next: { bg: string; fg: string }) {
  return (
    (prev ? `<button class="nav-prev" data-nav="prev" aria-label="Previous" style="border:1px solid ${prev[0]};color:${prev[1]}">${chevL}</button>` : '') +
    `<button class="nav-next" data-nav="next" style="background:${next.bg};color:${next.fg}">Next${chevR}</button>`
  );
}

/** A photo, or the design's placeholder box while `src` is empty. Images load just before their card. */
function photo(p: Photo, box: string, slot: string) {
  if (p.src) return `<img class="photo" data-src="${esc(p.src)}" alt="${esc(p.alt)}" style="${box}" decoding="async">`;
  return `<div class="slot" role="img" aria-label="${esc(p.alt)}" style="${box};${slot}">${esc(p.label)}</div>`;
}

/* ------------------------------------------------------------------ */

const hello: Card = {
  id: 'hello',
  bg: '#022C22',
  seg: IVORY_SEG,
  duration: 0,
  html: `
<div aria-hidden="true" class="abs" style="right:-170px;top:-120px;width:460px;height:460px;background:#10B981;animation:morph 9s ease-in-out infinite"></div>
<div aria-hidden="true" class="abs" style="left:-90px;bottom:130px;width:220px;height:220px;background:#047857;animation:morph 11s ease-in-out infinite reverse"></div>
<div class="gift abs" aria-hidden="true" style="left:85px;top:118px;width:220px;height:300px">
  <div class="gift-glow"></div>
  <svg class="gift-art" width="220" height="247" viewBox="118 136 276 310" style="position:absolute;left:0;bottom:0">
    <ellipse cx="256" cy="430" rx="150" ry="16" fill="#011C15" opacity=".45"/>
    <g class="gift-box">
      <rect x="146" y="262" width="220" height="164" rx="14" fill="#FFB3C7"/>
      <rect x="146" y="262" width="220" height="26" fill="#F48FAA" opacity=".55"/>
      <rect x="230" y="262" width="52" height="164" fill="#D4FF3A"/>
      <rect x="230" y="262" width="52" height="10" fill="#B8E21F"/>
    </g>
    <g class="gift-lid">
      <rect x="128" y="214" width="256" height="58" rx="14" fill="#FF8FAB"/>
      <rect x="230" y="214" width="52" height="58" fill="#D4FF3A"/>
      <path d="M256 206 C214 146 150 142 152 182 C154 214 210 218 256 206Z" fill="#D4FF3A"/>
      <path d="M256 206 C298 146 362 142 360 182 C358 214 302 218 256 206Z" fill="#D4FF3A"/>
      <path d="M244 200 C214 168 182 166 180 184 C178 198 212 204 244 200Z" fill="#9FC514"/>
      <path d="M268 200 C298 168 330 166 332 184 C334 198 300 204 268 200Z" fill="#9FC514"/>
      <rect x="238" y="186" width="36" height="34" rx="12" fill="#C3EB25"/>
    </g>
  </svg>
  <div class="gift-burst">${GIFT_BURST}</div>
  ${sparkle(14, 96, 13, 0)}${sparkle(206, 70, 9, 1.1)}${sparkle(214, 214, 7, 0.6)}${sparkle(4, 238, 6, 1.7)}
</div>
<div class="abs" style="left:28px;right:28px;bottom:120px;display:flex;flex-direction:column;gap:18px;color:#FFF7EA">
  <p class="up" style="font-family:var(--serif);font-style:italic;font-size:54px;line-height:1;animation-delay:.2s">${esc(C.hello.greeting)}</p>
  <h1 class="up" style="font-weight:800;font-size:52px;line-height:.95;letter-spacing:-.03em;color:#D4FF3A;animation-delay:.7s">${esc(C.hello.headline)}</h1>
  <p class="up" style="margin-top:6px;display:flex;align-items:center;gap:10px;font-size:16px;font-weight:500;color:#A7F3D0;animation-delay:1.3s"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 8v4h3l4 3.5v-11L6 8z"/><path d="M13.5 7.2a4 4 0 0 1 0 5.6M15.8 5a7 7 0 0 1 0 10"/></svg>${esc(C.hello.hint)}</p>
</div>
<button class="nav-next" data-action="begin" style="background:#D4FF3A;color:#022C22">${esc(C.hello.cta)}${chevR}</button>`,
};

const title: Card = {
  id: 'title',
  bg: '#047857',
  seg: ['rgba(255,247,234,.3)', '#FFF7EA'],
  duration: 6500,
  html: `
<div aria-hidden="true" class="abs" style="right:-60px;top:70px;width:170px;height:170px;border-radius:50%;background:#FFB3C7;animation:pulseBig 3s ease-in-out infinite"></div>
<svg aria-hidden="true" class="abs" width="230" height="230" viewBox="0 0 100 100" style="left:170px;top:560px;animation:spin 22s linear infinite"><path fill="#022C22" d="${STAR}"/></svg>
<p class="up abs" style="left:28px;top:44px;font-size:15px;font-weight:600;letter-spacing:.02em;color:#FFF7EA">${esc(C.title.names)}</p>
<div class="abs" style="left:26px;right:20px;top:116px">
  <h1 style="font-weight:800;font-size:84px;line-height:.86;letter-spacing:-.045em;text-transform:uppercase;color:#FFF7EA">${C.title.lines
    .map((l, i, a) => `<span class="up" style="display:block;${i === a.length - 1 ? 'color:#D4FF3A;' : ''}animation-delay:${0.15 + i * 0.2}s">${esc(l)}</span>`)
    .join('')}</h1>
</div>
<div aria-hidden="true" class="abs" style="left:-60px;top:478px;width:520px;height:54px;background:#D4FF3A;transform:rotate(-6deg);overflow:hidden;display:flex;align-items:center">
  <div style="display:flex;white-space:nowrap;animation:marquee 14s linear infinite;font-weight:800;font-size:20px;letter-spacing:.02em;text-transform:uppercase;color:#022C22">
    <span style="padding-right:24px">${esc(C.title.ticker)} ${esc(C.title.ticker)}</span><span style="padding-right:24px">${esc(C.title.ticker)} ${esc(C.title.ticker)}</span>
  </div>
</div>
${nav(['rgba(255,247,234,.5)', '#FFF7EA'], { bg: '#FFF7EA', fg: '#022C22' })}`,
};

const B = C.beginning;
/** The first WhatsApp conversation, drawn as a little chat inside the Polaroid; each message pops in like it's arriving. */
function firstChat() {
  const bubbles = B.firstChat.messages
    .map((m, i) => {
      const me = m.from === 'me';
      return `<div style="align-self:${me ? 'flex-end' : 'flex-start'};max-width:84%;padding:5px 8px 4px;border-radius:${me ? '9px 9px 2px 9px' : '9px 9px 9px 2px'};background:${me ? '#CDEFD9' : '#FFFFFF'};color:#04342C;box-shadow:0 1px 1px rgba(2,44,34,.12);transform-origin:${me ? 'right' : 'left'} bottom;animation:popIn .5s ${(1.7 + i * 0.45).toFixed(2)}s cubic-bezier(.2,.8,.2,1) both">${esc(m.text).replace(/\n/g, '<br>')}<span style="float:right;margin:4px 0 0 8px;font-size:9.5px;line-height:1;color:${me ? '#0F6E56' : '#6B6B66'}">${esc(m.time)}</span></div>`;
    })
    .join('');
  return `<div role="img" aria-label="Our first messages on ${esc(B.firstChat.day)}" style="width:230px;height:236px;padding:9px 9px;background:#EFE7DA;display:flex;flex-direction:column;gap:5px;overflow:hidden;font-family:var(--sans);font-size:12.5px;font-weight:500;line-height:1.3;text-align:left">
    <p style="align-self:center;margin-bottom:2px;padding:2px 8px;border-radius:6px;background:#FFF7EA;color:#064E3B;font-size:10.5px;font-weight:600;animation:popIn .4s 1.4s both">${esc(B.firstChat.day)}</p>
    ${bubbles}
  </div>`;
}
const beginning: Card = {
  id: 'beginning',
  bg: '#FFB3C7',
  seg: DARK_SEG,
  duration: readMs(9000, B.line),
  html: `
<svg aria-hidden="true" class="abs" width="300" height="300" viewBox="0 0 100 100" style="left:-110px;bottom:120px;animation:spin 30s linear infinite"><circle cx="50" cy="50" r="46" fill="none" stroke="#FF8FAB" stroke-width="7" stroke-dasharray="2 7"/></svg>
<p class="up abs" style="left:28px;top:44px;font-size:15px;font-weight:600;color:#022C22">${esc(B.kicker)}</p>
<div class="abs" style="left:26px;right:20px;top:84px;color:#022C22">
  <p class="up" style="font-size:22px;font-weight:600;animation-delay:.15s">${esc(B.lead)}</p>
  <p class="up" style="margin-top:8px;font-weight:800;font-size:70px;line-height:.9;letter-spacing:-.04em;text-transform:uppercase;color:#064E3B;animation-delay:.35s">${esc(B.date)}</p>
  <p class="up" style="font-weight:800;font-size:70px;line-height:.9;letter-spacing:-.04em;color:transparent;-webkit-text-stroke:2px #064E3B;animation-delay:.5s">${esc(B.year)}</p>
</div>
${B.photo.src ? `<p class="up abs" style="left:26px;top:252px;padding:7px 13px;border-radius:999px;border:2px solid #064E3B;color:#064E3B;font-size:13px;font-weight:700;animation-delay:.65s">${esc(B.firstText)}</p>` : ''}
<figure class="abs" style="left:72px;top:290px;width:250px;padding:10px 10px 0;background:#FFF7EA;box-shadow:0 22px 44px rgba(2,44,34,.28);animation:dropTilt 1s .8s cubic-bezier(.2,.8,.2,1) both">
  ${tape('left:50%;top:-13px;width:74px', 'rgba(212,255,58,.78)', -4)}
  ${B.photo.src ? photo(B.photo, 'width:230px;height:236px', 'background:#F7D5DE;color:#6B2D3E;font-size:13px;font-weight:500') : firstChat()}
  <figcaption style="font-family:var(--serif);font-style:italic;font-size:22px;text-align:center;padding:8px 0 10px;color:#064E3B">${esc(B.caption)}</figcaption>
</figure>
<div aria-hidden="true" class="abs" style="right:${B.photo.src ? '34px;top:262px' : '16px;top:496px'};width:88px;height:88px;border-radius:50%;background:#D4FF3A;display:flex;align-items:center;justify-content:center;text-align:center;font-weight:800;font-size:17px;line-height:1;text-transform:uppercase;color:#022C22;animation:stamp .7s 1.5s cubic-bezier(.2,.8,.2,1) both">${B.sticker.map(esc).join('<br>')}</div>
<p class="up abs" style="left:26px;top:596px;padding:8px 14px;border-radius:999px;background:#022C22;color:#FFB3C7;font-size:14px;font-weight:700;animation-delay:1.7s">${esc(B.official)}</p>
<p class="up abs" style="left:28px;right:28px;top:652px;font-family:var(--serif);font-style:italic;font-size:${fit(B.line, [[70, 28]], 24)}px;line-height:1.15;color:#022C22;animation-delay:2s">${esc(B.line)}</p>
${nav(['rgba(2,44,34,.45)', '#022C22'], { bg: '#022C22', fg: '#FFF7EA' })}`,
};

const D = C.days;
const days: Card = {
  id: 'days',
  bg: '#022C22',
  seg: IVORY_SEG,
  duration: readMs(9000, D.line),
  html: `
<div class="rp" aria-hidden="true"></div><div class="rp" aria-hidden="true" style="animation-delay:1.2s"></div><div class="rp" aria-hidden="true" style="animation-delay:2.4s"></div>
<div class="abs" style="left:26px;right:24px;top:64px;display:flex;flex-direction:column;color:#FFF7EA">
  <p class="up" style="font-size:22px;font-weight:600;color:#A7F3D0">${esc(D.lead)}</p>
  <p data-count="${D.days}" aria-label="${D.days}" style="margin-top:14px;font-weight:800;font-size:168px;line-height:.85;letter-spacing:-.05em;color:#D4FF3A;font-variant-numeric:tabular-nums">${D.days}</p>
  <p class="up" style="margin-top:10px;font-size:34px;font-weight:700;letter-spacing:-.02em;animation-delay:1.4s">${esc(D.unit)}</p>
  <div style="margin-top:44px;display:flex;flex-direction:column;gap:10px">
    <p class="up" style="font-size:26px;font-weight:600;color:#A7F3D0;animation-delay:2.1s">That’s <span style="color:#FFF7EA">${esc(D.hours)}</span> hours.</p>
    <p class="up" style="font-size:26px;font-weight:600;color:#A7F3D0;animation-delay:2.6s"><span style="color:#FFF7EA">${esc(D.minutes)}</span> minutes.</p>
  </div>
  <p class="up" style="margin-top:${D.line.length > 120 ? 34 : 52}px;font-family:var(--serif);font-style:italic;font-size:${fit(D.line, [[60, 36], [120, 30], [190, 26]], 23)}px;line-height:${D.line.length > 60 ? 1.2 : 1.05};color:#FFB3C7;animation-delay:3.3s">${esc(D.line)}</p>
</div>
${nav(['rgba(255,247,234,.5)', '#FFF7EA'], { bg: '#D4FF3A', fg: '#022C22' })}`,
};

const T = C.texts;
const texts: Card = {
  id: 'texts',
  bg: '#A7F3D0',
  seg: DARK_SEG,
  duration: 11000,
  html: `
<p class="up abs" style="left:26px;top:44px;font-size:15px;font-weight:600;color:#064E3B">${esc(T.lead)}</p>
<p class="abs" data-count="${T.total}" aria-label="${T.total.toLocaleString('en-US')}" style="left:22px;top:80px;font-weight:800;font-size:84px;line-height:.85;letter-spacing:-.05em;font-variant-numeric:tabular-nums;color:#022C22">${T.total.toLocaleString('en-US')}</p>
<p class="up abs" style="left:26px;top:166px;font-size:30px;font-weight:700;letter-spacing:-.02em;color:#022C22;animation-delay:1.2s">${esc(T.unit)}</p>
<div class="abs" style="left:26px;right:26px;top:228px;display:flex;flex-direction:column;gap:12px;color:#022C22">
  ${[T.you, T.me]
    .map(
      (p, i) => `<div style="display:flex;flex-direction:column;gap:5px">
    <div style="display:flex;justify-content:space-between;font-size:14px;font-weight:700"><span>${esc(p.label)}</span><span>${esc(p.count)}</span></div>
    <div class="bar" style="width:${p.width}%;background:${i ? '#047857' : '#022C22'};animation-delay:${1.4 + i * 0.2}s"></div>
  </div>`,
    )
    .join('')}
  <p class="up" style="margin-top:2px;font-size:15px;font-weight:600;color:#064E3B;animation-delay:2s">${esc(T.diff)}</p>
</div>
<div class="abs" style="left:20px;right:20px;top:376px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px">
  ${T.tiles
    .map(
      (t, i) =>
        `<div class="tile" style="animation-delay:${2.3 + i * 0.2}s"><p style="font-weight:800;font-size:32px;line-height:1;color:${t.color}">${esc(t.n)}</p><p style="margin-top:6px;font-size:13px;font-weight:600;line-height:1.3;color:#A7F3D0">${esc(t.label)}</p></div>`,
    )
    .join('')}
</div>
<div class="up abs" style="left:20px;right:20px;top:648px;display:flex;flex-wrap:wrap;gap:8px;color:#022C22;animation-delay:3.3s">
  <span style="padding:8px 14px;border-radius:999px;background:#FFF7EA;font-size:14px;font-weight:700">${esc(T.pills[0])}</span>
  <span style="padding:8px 14px;border-radius:999px;border:2px solid #022C22;font-size:14px;font-weight:700">${esc(T.pills[1])}</span>
</div>
${nav(['rgba(2,44,34,.5)', '#022C22'], { bg: '#022C22', fg: '#D4FF3A' })}`,
};

const S = C.song;
/** An original record label for the middle of the vinyl: the song's name and artist around the ring, a heart in the centre. */
function recordLabel() {
  const ring = `${S.title} • ${S.artist} • `.toUpperCase();
  return `<svg width="112" height="112" viewBox="0 0 112 112" aria-hidden="true">
    <defs><path id="label-ring" d="M56 56 m-41 0 a41 41 0 1 1 82 0 a41 41 0 1 1 -82 0"/></defs>
    <circle cx="56" cy="56" r="56" fill="#FFB3C7"/>
    <circle cx="56" cy="56" r="50" fill="none" stroke="#FF8FAB" stroke-width="1"/>
    <circle cx="56" cy="56" r="33" fill="none" stroke="#FF8FAB" stroke-width="1"/>
    <text font-family="'Bricolage Grotesque', sans-serif" font-weight="800" font-size="7.2" fill="#064E3B"><textPath href="#label-ring" textLength="250" lengthAdjust="spacing">${esc(ring)}</textPath></text>
    <path transform="translate(41.5 40.5) scale(1.2)" fill="#047857" d="${HEART}"/>
    <circle cx="56" cy="56" r="3.2" fill="#0B0F0D"/>
  </svg>`;
}
const song: Card = {
  id: 'song',
  bg: '#065F46',
  seg: IVORY_SEG,
  duration: readMs(11000, S.line),
  html: `
<div aria-hidden="true" class="abs" style="left:-80px;top:380px;width:200px;height:200px;border-radius:50%;background:#047857"></div>
<div aria-hidden="true" class="abs" style="right:-50px;top:120px;width:130px;height:130px;border-radius:50%;background:#FFB3C7"></div>
<h2 class="up abs" style="left:26px;right:26px;top:48px;font-weight:800;font-size:40px;line-height:.95;letter-spacing:-.03em;color:#D4FF3A">${S.heading.map(esc).join('<br>')}</h2>
<div aria-hidden="true" class="abs" style="left:60px;top:160px;width:270px;height:270px;border-radius:50%;background:repeating-radial-gradient(circle,#0B0F0D 0 3px,#1C2520 3px 4px);box-shadow:0 24px 50px rgba(0,0,0,.4);display:flex;align-items:center;justify-content:center;animation:spin 7s linear infinite">
  ${S.cover.src ? photo(S.cover, 'width:112px;height:112px;border-radius:50%', 'background:#A7F3D0;color:#064E3B') : recordLabel()}
</div>
<div class="vinyl-shine abs" aria-hidden="true" style="left:60px;top:160px;width:270px;height:270px"></div>
<svg class="tonearm abs" aria-hidden="true" width="110" height="230" viewBox="0 0 110 230" style="left:262px;top:128px">
  <rect x="78" y="22" width="22" height="16" rx="4" fill="#2A332E" transform="rotate(-22 89 30)"/>
  <path d="M78 46 L44 168 L30 196" fill="none" stroke="#DCE3DE" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="18" y="188" width="22" height="30" rx="4" fill="#2A332E" transform="rotate(28 29 203)"/>
  <circle cx="78" cy="46" r="19" fill="#1C2520" stroke="#3E4C45" stroke-width="2"/>
  <circle cx="78" cy="46" r="8" fill="#C9D3CE"/>
</svg>
<div class="abs" style="left:26px;right:26px;top:452px;display:flex;flex-direction:column;gap:6px;color:#FFF7EA">
  <div class="up" style="display:flex;align-items:center;gap:10px;animation-delay:.6s">
    <div aria-hidden="true" style="display:flex;align-items:flex-end;gap:3px;height:22px"><span class="eq"></span><span class="eq" style="animation-delay:.2s"></span><span class="eq" style="animation-delay:.4s"></span><span class="eq" style="animation-delay:.1s"></span></div>
    <p style="font-size:13px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:#A7F3D0">${esc(S.nowPlaying)}</p>
  </div>
  <p class="up" style="margin-top:4px;font-weight:800;font-size:34px;line-height:1;letter-spacing:-.03em;text-wrap:balance;animation-delay:.8s">${esc(S.title)}</p>
  <p class="up" style="font-size:20px;font-weight:500;color:#A7F3D0;animation-delay:.9s">${esc(S.artist)}</p>
  <div class="up sp" aria-hidden="true" style="margin-top:12px;animation-delay:1.1s">
    <div style="height:4px;border-radius:2px;background:rgba(255,247,234,.22);overflow:hidden"><div class="sp-fill"></div></div>
    <div style="margin-top:7px;display:flex;justify-content:space-between;font-size:12px;font-weight:600;color:#A7F3D0;font-variant-numeric:tabular-nums"><span class="sp-now">0:00</span><span class="sp-total"></span></div>
  </div>
  <p class="up" style="margin-top:18px;font-family:var(--serif);font-style:italic;font-size:${fit(S.line, [[60, 28], [110, 24]], 21)}px;line-height:1.1;animation-delay:1.8s">${esc(S.line)}</p>
</div>
${nav(['rgba(255,247,234,.5)', '#FFF7EA'], { bg: '#FFF7EA', fg: '#022C22' })}`,
};

const W = C.words;
const words: Card = {
  id: 'words',
  bg: '#D4FF3A',
  seg: DARK_SEG,
  duration: 10000,
  html: `
<h2 class="up abs" style="left:26px;right:26px;top:48px;font-weight:800;font-size:42px;line-height:.95;letter-spacing:-.035em;color:#022C22">${esc(W.heading)}</h2>
<p class="up abs" style="left:26px;right:26px;top:148px;font-size:16px;font-weight:600;color:#064E3B;animation-delay:.2s">${esc(W.sub)}</p>
<div class="abs" style="left:22px;right:22px;top:200px;display:flex;flex-wrap:wrap;align-items:center;gap:12px 10px;color:#022C22">
  ${W.pills
    .map(
      (p, i) =>
        `<span class="pill" style="--r:${p.rot}deg;padding:${p.pad};${p.outline ? 'border:2px solid #022C22' : `background:${p.bg};color:${p.fg}`};font-size:${p.size}px;animation-delay:${(0.5 + i * 0.15).toFixed(2)}s">${esc(p.word)}<small>${esc(p.count)}</small></span>`,
    )
    .join('')}
</div>
<div class="up abs" style="left:22px;right:22px;top:646px;padding:16px 18px;border-radius:22px;background:#022C22;color:#FFF7EA;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;animation-delay:1.9s">
  ${W.stats
    .map(
      (s) =>
        `<div><p style="font-size:12px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:#A7F3D0">${esc(s.label)}</p><p style="margin-top:4px;font-size:24px;font-weight:800;color:${s.color}">${esc(s.value)}</p></div>`,
    )
    .join('')}
</div>
${nav(['rgba(2,44,34,.5)', '#022C22'], { bg: '#022C22', fg: '#D4FF3A' })}`,
};

const F = C.top5;
/* #5: a slot-machine reel. Each line holds a little longer than the one before, then it lands on the last one. */
const REEL_LH = 30; // px per line
const REEL_START = 2.3; // s: when the reel starts, once rows 1-4 are in
const reelLines = [...F.five.flicks, F.five.last];
const reelGaps = F.five.flicks.map((_, k) => 0.16 + 0.3 * Math.pow(k / Math.max(1, F.five.flicks.length - 1), 2));
const REEL_TIME = reelGaps.reduce((a, g) => a + g, 0);
const REEL_LAND = REEL_START + REEL_TIME;
let reelT = 0;
const reelFrames = reelGaps
  .map((g, k) => {
    const at = (reelT / REEL_TIME) * 100;
    reelT += g;
    return `${at.toFixed(2)}%{transform:translateY(${-k * REEL_LH}px);animation-timing-function:steps(1,end)}`;
  })
  .join('');
const REEL_CSS = `@keyframes reel{${reelFrames}100%{transform:translateY(${-(reelLines.length - 1) * REEL_LH}px)}}`;
const top5: Card = {
  id: 'top5',
  bg: '#022C22',
  seg: IVORY_SEG,
  duration: Math.max(12000, readMs(11000, F.closing, ...F.items)),
  html: `
<style>${REEL_CSS}</style>
<svg aria-hidden="true" class="abs" width="190" height="190" viewBox="0 0 100 100" style="right:-60px;top:30px;animation:spin 26s linear infinite"><path fill="#047857" d="${STAR}"/></svg>
<p class="up abs" style="left:26px;top:46px;font-size:15px;font-weight:600;color:#A7F3D0">${esc(F.kicker)}</p>
<h2 class="up abs" style="left:26px;right:26px;top:72px;font-weight:800;font-size:40px;line-height:.95;letter-spacing:-.03em;color:#FFF7EA;animation-delay:.15s">${esc(F.heading)}</h2>
<ol class="abs" style="left:22px;right:22px;top:186px;padding:0;list-style:none;display:flex;flex-direction:column;gap:8px;color:#FFF7EA">
  ${F.items
    .map((t, i) =>
      i === 0
        ? `<li class="row" style="padding:16px 18px;border-radius:20px;background:#FFB3C7;color:#022C22;animation-delay:.5s"><span style="font-weight:800;font-size:54px;line-height:1;letter-spacing:-.04em;width:40px;flex:none">1</span><span style="font-weight:800;font-size:26px;line-height:1.05;letter-spacing:-.02em">${esc(t)}</span></li>`
        : `<li class="row" style="padding:12px 18px;border-bottom:1px solid rgba(167,243,208,.2);animation-delay:${(0.5 + i * 0.4).toFixed(1)}s"><span style="font-weight:800;font-size:38px;line-height:1;color:#D4FF3A;width:40px;flex:none">${i + 1}</span><span style="font-weight:600;font-size:22px;line-height:1.15">${esc(t)}</span></li>`,
    )
    .join('')}
  <li class="row five" aria-label="5. ${esc(F.five.last)}" style="padding:12px 18px;border-radius:20px;animation:slideIn .7s cubic-bezier(.2,.8,.2,1) ${(0.5 + F.items.length * 0.4).toFixed(1)}s both,fiveGlow .45s ease ${REEL_LAND.toFixed(2)}s both">
    <span class="five-num" aria-hidden="true" style="font-weight:800;font-size:38px;line-height:1;width:40px;flex:none;animation:fiveNum .45s ease ${REEL_LAND.toFixed(2)}s both">5</span>
    <span aria-hidden="true" style="position:relative;flex:1;min-width:0;height:${REEL_LH}px;overflow:hidden">
      <span style="display:block;animation:reel ${REEL_TIME.toFixed(2)}s linear ${REEL_START}s both">${reelLines
        .map((t, k) =>
          k === reelLines.length - 1
            ? `<span style="display:block;height:${REEL_LH}px;line-height:${REEL_LH}px;font-weight:800;font-size:26px;letter-spacing:-.02em;white-space:nowrap;transform-origin:left center;animation:landPop .5s cubic-bezier(.2,.8,.2,1) ${REEL_LAND.toFixed(2)}s both">${esc(t)}</span>`
            : `<span style="display:block;height:${REEL_LH}px;line-height:${REEL_LH}px;font-weight:600;font-size:22px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(t)}</span>`,
        )
        .join('')}</span>
    </span>
  </li>
</ol>
<p class="up abs" style="left:26px;right:26px;top:640px;font-family:var(--serif);font-style:italic;font-size:${fit(F.closing, [[50, 26], [100, 22]], 19)}px;line-height:1.1;color:#FFB3C7;animation-delay:${(REEL_LAND + 0.6).toFixed(1)}s">${esc(F.closing)}</p>
${nav(['rgba(255,247,234,.5)', '#FFF7EA'], { bg: '#D4FF3A', fg: '#022C22' })}`,
};

const M = C.moments;
/** 3 × 2 collage of 9:16 tiles; the middle column sits a little lower so it feels hand-placed. */
const TILES = [
  { left: 16, top: 140, r: -3 }, { left: 139, top: 176, r: 2 }, { left: 262, top: 140, r: -2 },
  { left: 16, top: 352, r: 2.5 }, { left: 139, top: 388, r: -1.5 }, { left: 262, top: 352, r: 3 },
];
const moments: Card = {
  id: 'moments',
  bg: '#FFF7EA',
  seg: ['rgba(2,44,34,.15)', '#064E3B'],
  duration: 14000,
  html: `
<h2 class="up abs" style="left:26px;right:26px;top:48px;font-weight:800;font-size:40px;line-height:.95;letter-spacing:-.03em;color:#064E3B">${esc(M.heading)}</h2>
${M.items
  .slice(0, TILES.length)
  .map((m, i) => {
    const t = TILES[i];
    const media =
      m.type === 'video'
        ? `<video data-src="${esc(m.tile)}" data-poster="${esc(m.poster ?? '')}" muted playsinline loop preload="none" disablepictureinpicture aria-hidden="true"></video>`
        : `<img data-src="${esc(m.tile)}" alt="" decoding="async">`;
    const tapeColor = ['rgba(255,179,199,.85)', 'rgba(212,255,58,.8)', 'rgba(167,243,208,.85)'][i % 3];
    return `<button class="mtile" data-action="view" data-i="${i}" aria-label="Open: ${esc(m.alt)}" style="--r:${t.r}deg;left:${t.left}px;top:${t.top}px;animation-delay:${(0.3 + i * 0.12).toFixed(2)}s"><span class="mt-in">${media}</span>${tape('left:50%;top:-12px;width:50px', tapeColor, [-6, 4, -3, 5, -4, 3][i])}</button>`;
  })
  .join('')}
<svg aria-hidden="true" class="abs" width="60" height="60" viewBox="0 0 24 24" style="left:318px;top:516px;z-index:3;animation:beat 1.6s ease-in-out infinite"><path fill="#FF8FAB" d="${HEART}"/></svg>
<p class="up abs" style="left:22px;top:636px;padding:10px 16px;border-radius:999px;background:#064E3B;color:#FFF7EA;font-size:15px;font-weight:700;animation-delay:1.4s">${esc(M.pill)}</p>
${nav(['rgba(6,78,59,.45)', '#064E3B'], { bg: '#064E3B', fg: '#FFF7EA' })}`,
};

const L = C.letter;
const letter: Card = {
  id: 'letter',
  bg: '#022C22',
  seg: IVORY_SEG,
  duration: 0,
  html: `
<p class="up-soft abs" style="left:26px;top:50px;font-weight:800;font-size:28px;letter-spacing:-.02em;color:#A7F3D0">${esc(L.kicker)}</p>
<p class="up-soft abs" style="left:26px;top:88px;font-family:var(--serif);font-style:italic;font-size:54px;line-height:1;color:#FFF7EA;animation-delay:.9s">${esc(L.title)}</p>
<article class="abs letter" data-interactive style="left:18px;right:18px;top:172px;max-height:504px;overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;padding:26px 24px;border-radius:6px;background:#FFF7EA;color:#10261C;box-shadow:0 26px 60px rgba(0,0,0,.4);font-family:var(--serif);display:flex;flex-direction:column;gap:14px;user-select:text;-webkit-user-select:text">
  ${L.salutation ? `<p class="lp" style="font-style:italic;font-size:30px;line-height:1.1;color:#064E3B">${esc(L.salutation)}</p>` : ''}
  ${L.paragraphs.map((p) => `<p class="lp" style="font-size:20px;line-height:1.4">${esc(p)}</p>`).join('')}
  <p class="lp" style="font-style:italic;font-size:27px;line-height:1.15;color:#064E3B">${esc(L.closing)}</p>
  <div class="lp" style="display:flex;align-items:center;justify-content:flex-end;gap:16px">
    <p style="font-size:20px;color:#4A5E54">${esc(L.signature)}</p>
    <span class="seal" aria-hidden="true"><svg width="60" height="60" viewBox="0 0 60 60"><defs><radialGradient id="wax" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#0F9468"/><stop offset=".7" stop-color="#047857"/><stop offset="1" stop-color="#05654A"/></radialGradient></defs><path d="M58.8 30.0 L59.3 35.2 L55.8 39.4 L53.3 43.5 L51.8 48.3 L47.9 51.4 L43.2 52.8 L38.8 54.2 L34.3 54.2 L30.0 54.5 L25.3 56.9 L20.3 56.8 L16.6 53.2 L12.6 50.8 L7.9 48.6 L5.1 44.4 L3.4 39.7 L2.7 34.8 L4.8 30.0 L6.1 25.8 L5.1 20.9 L6.6 16.5 L10.5 13.6 L13.2 10.0 L16.2 6.0 L20.4 3.5 L24.9 1.0 L30.0 0.5 L34.6 3.7 L38.7 6.0 L43.6 6.4 L47.3 9.4 L49.2 13.9 L51.8 17.4 L54.1 21.2 L55.9 25.4Z" fill="url(#wax)"/><circle cx="30" cy="30" r="19.5" fill="#05694C"/><circle cx="30" cy="30" r="20.5" fill="none" stroke="rgba(255,255,255,.2)" stroke-width="1.3"/><circle cx="30" cy="30" r="18.6" fill="none" stroke="rgba(2,44,34,.3)" stroke-width="1.6"/><path transform="translate(19.6 19.4) scale(.88)" fill="rgba(255,255,255,.22)" d="M12 21s-7.5-4.6-9.6-9.3C.9 8.3 3 4.5 6.6 4.5c2.1 0 3.6 1.2 5.4 3.2 1.8-2 3.3-3.2 5.4-3.2 3.6 0 5.7 3.8 4.2 7.2C19.5 16.4 12 21 12 21z"/><path transform="translate(19 18.6) scale(.88)" fill="#034D37" d="M12 21s-7.5-4.6-9.6-9.3C.9 8.3 3 4.5 6.6 4.5c2.1 0 3.6 1.2 5.4 3.2 1.8-2 3.3-3.2 5.4-3.2 3.6 0 5.7 3.8 4.2 7.2C19.5 16.4 12 21 12 21z"/></svg></span>
  </div>
</article>
<button class="abs up voice" data-action="voice" aria-label="${esc(L.voiceLabel)}" style="left:18px;top:692px;z-index:6;height:50px;padding:0 20px 0 16px;border-radius:25px;border:1px solid #FFB3C7;background:transparent;color:#FFB3C7;display:flex;align-items:center;gap:12px;font-family:var(--sans);font-weight:700;font-size:15px;animation-delay:4s">
  <svg class="i-play" aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="currentColor"><path d="M3 1.5v11L12.5 7z"/></svg>
  <svg class="i-pause" aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="currentColor" style="display:none"><path d="M3 1.5h3v11H3zM8 1.5h3v11H8z"/></svg>
  <span aria-hidden="true" style="display:flex;align-items:center;gap:3px"><span class="wv"></span><span class="wv" style="animation-delay:.15s"></span><span class="wv" style="animation-delay:.3s"></span><span class="wv" style="animation-delay:.45s"></span><span class="wv" style="animation-delay:.6s"></span></span>
  ${esc(L.voiceLabel)}
</button>
${nav(['rgba(255,247,234,.5)', '#FFF7EA'], { bg: '#FFF7EA', fg: '#022C22' })}`,
};

/* confetti burst pieces: fixed pseudo-random spread so it looks the same every time */
const BURST = Array.from({ length: 26 }, (_, i) => {
  const a = (i / 26) * Math.PI * 2 + (i % 3) * 0.3;
  const r = 120 + ((i * 37) % 110);
  const col = ['#D4FF3A', '#FFB3C7', '#FFF7EA', '#A7F3D0'][i % 4];
  return `<i style="--x:${Math.round(Math.cos(a) * r)}px;--y:${Math.round(Math.sin(a) * r * 1.4 + 120)}px;--rot:${(i * 47) % 360}deg;background:${col};animation-delay:${(i % 5) * 0.03}s"></i>`;
}).join('');
const CONFETTI = [
  ['6%', 8, 14, '#D4FF3A', 0, 4.6, 0], ['16%', 10, 10, '#FFB3C7', 1.2, 5.4, 1], ['27%', 7, 16, '#FFF7EA', 2.6, 5, 0], ['38%', 9, 12, '#D4FF3A', 0.5, 6, 0],
  ['50%', 10, 10, '#FFF7EA', 3.3, 4.8, 1], ['61%', 8, 15, '#FFB3C7', 1.8, 5, 0], ['72%', 9, 9, '#D4FF3A', 4, 5.6, 1], ['82%', 7, 14, '#FFF7EA', 0.9, 4.4, 0],
  ['92%', 10, 12, '#FFB3C7', 2.2, 5.8, 0], ['45%', 6, 12, '#A7F3D0', 3.8, 5.2, 0],
] as const;
const Y = C.birthday;
const birthday: Card = {
  id: 'birthday',
  bg: '#047857',
  seg: ['rgba(255,247,234,.3)', '#FFF7EA'],
  duration: 0,
  html: `
${CONFETTI.map(([l, w, h, c, d, dur, round]) => `<span class="cf" aria-hidden="true" style="left:${l};width:${w}px;height:${h}px;background:${c};animation-delay:${d}s;animation-duration:${dur}s${round ? ';border-radius:50%' : ''}"></span>`).join('')}
<div aria-hidden="true" class="abs" style="left:-20px;top:42px;width:430px;height:46px;background:#D4FF3A;transform:rotate(-3deg);overflow:hidden;display:flex;align-items:center">
  <div style="display:flex;white-space:nowrap;animation:marquee 10s linear infinite;font-weight:800;font-size:19px;text-transform:uppercase;color:#022C22"><span style="padding-right:20px">${esc(Y.ticker)}</span><span style="padding-right:20px">${esc(Y.ticker)}</span></div>
</div>
<div class="abs" style="left:24px;right:24px;top:118px;display:flex;flex-direction:column;align-items:center;gap:14px;text-align:center;color:#FFF7EA">
  <button class="candle" data-action="blow" aria-label="Blow out the candle" style="position:relative;width:230px;height:196px;padding:0;border:0;background:transparent;display:flex;flex-direction:column;align-items:center;justify-content:flex-end">
    <div class="glow" style="position:absolute;top:-58px;left:50%;width:220px;height:220px;margin-left:-110px;border-radius:50%;background:radial-gradient(circle,rgba(255,226,150,.42),rgba(255,226,150,0) 65%)"></div>
    <div class="burst" style="position:absolute;left:50%;top:40px;width:0;height:0">${BURST}</div>
    <div class="smoke" aria-hidden="true"><span></span><span style="--dx:-14px;animation-delay:.35s"></span><span style="--dx:10px;animation-delay:.7s"></span></div>
    <div class="flame-wrap"><div class="flame" style="width:22px;height:40px;margin-bottom:2px;border-radius:50% 50% 50% 50% / 62% 62% 38% 38%;background:#FFE296;box-shadow:0 0 26px 8px rgba(255,226,150,.55);transform-origin:50% 100%;animation:flicker 1.4s ease-in-out infinite"></div></div>
    <div style="width:2px;height:8px;background:#1A1A14"></div>
    <div style="position:relative;z-index:1;width:24px;height:64px;margin-bottom:-26px;border-radius:5px 5px 2px 2px;background:repeating-linear-gradient(135deg,#FFF7EA 0 10px,#FFB3C7 10px 18px)"></div>
    <svg width="230" height="110" viewBox="0 0 230 110" style="display:block">
      <ellipse cx="115" cy="98" rx="110" ry="10" fill="#065F46"/>
      <ellipse cx="115" cy="95" rx="104" ry="9" fill="#D1FAE5"/>
      <rect x="27" y="30" width="176" height="64" rx="12" fill="#FFF7EA"/>
      <rect x="27" y="66" width="176" height="7" fill="#FFB3C7"/>
      <rect x="183" y="30" width="20" height="64" rx="10" fill="#022C22" opacity=".06"/>
      <path fill="#FF8FAB" d="M27 44 Q27 24 47 24 H183 Q203 24 203 44 V48 Q203 54 198 54 Q193 54 193 48 V47 Q193 62 186 62 Q179 62 179 50 Q179 46 172 46 Q165 46 165 52 Q165 57 159 57 Q153 57 153 49 Q153 46 146 46 Q139 46 139 56 Q139 68 131 68 Q123 68 123 52 Q123 46 116 46 Q109 46 109 50 Q109 55 103 55 Q97 55 97 48 Q97 46 90 46 Q83 46 83 58 Q83 65 76 65 Q69 65 69 52 Q69 46 62 46 Q55 46 55 50 Q55 54 50 54 Q45 54 45 47 Q45 46 38 46 Q31 46 31 53 Q31 58 28 58 Q27 58 27 52Z"/>
      <g fill="#D4FF3A"><rect x="52" y="31" width="9" height="3" rx="1.5" transform="rotate(-25 56 32)"/><rect x="150" y="34" width="9" height="3" rx="1.5" transform="rotate(30 154 35)"/><rect x="104" y="80" width="9" height="3" rx="1.5" transform="rotate(-15 108 81)"/></g>
      <g fill="#FFF7EA"><rect x="78" y="34" width="9" height="3" rx="1.5" transform="rotate(35 82 35)"/><rect x="170" y="31" width="9" height="3" rx="1.5" transform="rotate(-30 174 32)"/></g>
      <g fill="#047857"><rect x="130" y="31" width="9" height="3" rx="1.5" transform="rotate(-40 134 32)"/><rect x="62" y="80" width="9" height="3" rx="1.5" transform="rotate(25 66 81)"/><rect x="150" y="82" width="9" height="3" rx="1.5" transform="rotate(-30 154 83)"/></g>
    </svg>
  </button>
  <p class="up" style="margin-top:8px;font-size:14px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:#D4FF3A">${esc(Y.date)}</p>
  <p class="up" style="font-family:var(--serif);font-style:italic;font-size:48px;line-height:1;animation-delay:.3s">${esc(Y.lead)}</p>
  <h1 class="up" style="margin-top:-4px;font-weight:800;font-size:62px;line-height:.95;letter-spacing:-.04em;animation-delay:.5s">${esc(Y.name)}</h1>
  <div class="when-lit" style="display:flex;flex-direction:column;align-items:center;gap:14px">
    <p data-interactive style="margin-top:16px;height:52px;padding:0 24px;border-radius:26px;background:#D4FF3A;color:#022C22;display:flex;align-items:center;gap:12px;font-weight:800;font-size:16px"><span class="mic-dot" aria-hidden="true"></span>${esc(Y.cta)}</p>
    <p class="when-mic" style="font-size:15px;font-weight:500;color:#D1FAE5">${esc(Y.hint)}</p>
    <p class="when-nomic" style="font-size:15px;font-weight:500;color:#D1FAE5">${esc(Y.noMic)}</p>
    <p class="when-tap" style="font-size:15px;font-weight:500;color:#D1FAE5">${esc(Y.tapToListen)}</p>
    <p class="when-stuck" style="font-size:15px;font-weight:600;color:#D4FF3A">${esc(Y.stuck)}</p>
  </div>
  <div class="when-out" style="flex-direction:column;align-items:center;gap:14px">
    <p style="margin-top:14px;font-family:var(--serif);font-style:italic;font-size:${fit(Y.afterWish, [[50, 34], [100, 28]], 24)}px;line-height:1.05;color:#FFF7EA">${esc(Y.afterWish)}</p>
    <button data-action="relight" style="height:44px;padding:0 16px;border:none;background:transparent;color:#D1FAE5;font-family:var(--sans);font-weight:600;font-size:14px;text-decoration:underline;text-underline-offset:5px">${esc(Y.relight)}</button>
  </div>
</div>
${nav(['rgba(255,247,234,.5)', '#FFF7EA'], { bg: '#FFF7EA', fg: '#022C22' })}`,
};

const U = C.summary;
const summary: Card = {
  id: 'summary',
  bg: '#022C22',
  seg: IVORY_SEG,
  duration: 0,
  html: `
<p class="up abs" style="left:26px;top:44px;font-size:15px;font-weight:600;color:#A7F3D0">${esc(U.kicker)}</p>
<div class="abs" style="left:18px;right:18px;top:76px;padding:20px;border-radius:28px;background:#047857;color:#FFF7EA;overflow:hidden;display:flex;flex-direction:column;gap:18px;box-shadow:0 26px 60px rgba(0,0,0,.35);animation:cardPop .9s .2s cubic-bezier(.2,.8,.2,1) both">
  <svg aria-hidden="true" class="abs" width="170" height="170" viewBox="0 0 100 100" style="right:-50px;top:150px;animation:spin 24s linear infinite"><path fill="#065F46" d="${STAR}"/></svg>
  <div style="position:relative;display:flex;gap:14px;align-items:center">
    ${photo(U.photo, 'flex:none;width:110px;height:110px;border-radius:16px', 'background:#A7F3D0;color:#064E3B')}
    <div style="min-width:0">
      <p style="font-weight:800;font-size:24px;line-height:1.05;letter-spacing:-.02em">${esc(U.names)}</p>
      <p style="margin-top:6px;font-family:var(--serif);font-style:italic;font-size:22px;color:#D4FF3A">${esc(U.since)}</p>
    </div>
  </div>
  <div style="position:relative;display:flex;align-items:baseline;gap:10px">
    <p style="font-weight:800;font-size:88px;line-height:.85;letter-spacing:-.05em;color:#D4FF3A">${esc(U.days)}</p>
    <p style="font-size:18px;font-weight:600">${esc(U.daysLabel)}</p>
  </div>
  <div style="position:relative;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px">
    ${U.grid
      .map(
        (g) =>
          `<div><p style="font-size:12px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:#D1FAE5">${esc(g.label)}</p><p style="margin-top:4px;font-size:20px;font-weight:800;line-height:1.1">${esc(g.value)}</p></div>`,
      )
      .join('')}
  </div>
  <div style="position:relative;display:flex;flex-direction:column;gap:8px">
    <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:#D1FAE5"><span>${esc(U.next.label)}</span><span style="color:#D4FF3A">${esc(U.next.value)}</span></div>
    <div style="height:8px;border-radius:4px;background:rgba(2,44,34,.45);overflow:hidden"><div style="height:100%;width:40%;border-radius:4px;background:#D4FF3A;animation:load 4s ease-in-out infinite"></div></div>
  </div>
</div>
<div class="up abs" style="left:18px;right:18px;top:566px;display:flex;animation-delay:1.2s">
  <button data-nav="restart" style="flex:1;height:52px;border-radius:26px;border:none;background:#D4FF3A;color:#022C22;display:flex;align-items:center;justify-content:center;gap:8px;font-family:var(--sans);font-weight:800;font-size:15px"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2.5 8a5.5 5.5 0 1 0 1.6-3.9M2.5 2.5v3h3"/></svg>${esc(U.again)}</button>
</div>
<button class="nav-prev" data-nav="prev" aria-label="Previous" style="border:1px solid rgba(255,247,234,.5);color:#FFF7EA">${chevL}</button>`,
};

export const cards: Card[] = [hello, title, beginning, days, texts, song, words, top5, moments, letter, birthday, summary];
