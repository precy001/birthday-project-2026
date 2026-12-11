import './styles/app.css';
import { registerSW } from 'virtual:pwa-register';
import { cards } from './cards';
import { content as C } from './content';
import { countUp, listenForBlow, type BlowListener } from './effects';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const url = (p: string) => new URL(p, document.baseURI).href;

/* ---------- Build the stage once ---------- */
const SOUND_ON = '<svg class="on" aria-hidden="true" width="22" height="22" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 8v4h3l4 3.5v-11L6 8z"/><path d="M13.5 7.2a4 4 0 0 1 0 5.6M15.8 5a7 7 0 0 1 0 10"/></svg>';
const SOUND_OFF = '<svg class="off" aria-hidden="true" width="22" height="22" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 8v4h3l4 3.5v-11L6 8z"/><path d="m13 7.5 5 5m0-5-5 5"/></svg>';

const app = document.getElementById('app')!;
app.innerHTML = `<div class="frame"><div class="stage" role="region" aria-roledescription="story" aria-label="For ${C.her}">
<div class="progress" aria-hidden="true">${cards.map(() => '<span class="seg"><i></i></span>').join('')}</div>
<button class="sound" data-action="sound" aria-pressed="true" aria-label="Music">${SOUND_ON}${SOUND_OFF}</button>
${cards.map((c, i) => `<section class="card" tabindex="-1" data-card="${c.id}" aria-roledescription="slide" aria-label="${i + 1} of ${cards.length}" style="background:${c.bg}">${c.html}</section>`).join('')}
<div class="toast" role="status" aria-live="polite"></div>
<div class="lightbox" data-interactive role="dialog" aria-modal="true" aria-label="Memory" hidden>
  <div class="lb-media"></div>
  <button class="lb-close" data-action="close-view" aria-label="Close"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2"><path d="m4 4 10 10M14 4 4 14"/></svg></button>
</div>
</div></div>`;

const frame = app.firstElementChild as HTMLElement;
const stage = frame.firstElementChild as HTMLElement;
const progress = stage.querySelector<HTMLElement>('.progress')!;
const segs = [...progress.children] as HTMLElement[];
const cardEls = [...stage.querySelectorAll<HTMLElement>('.card')];
const soundBtn = stage.querySelector<HTMLButtonElement>('.sound')!;
const toastEl = stage.querySelector<HTMLElement>('.toast')!;
const themeMeta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
const lightbox = stage.querySelector<HTMLElement>('.lightbox')!;
const lbMedia = lightbox.querySelector<HTMLElement>('.lb-media')!;

/* ---------- Fit the 390×844 design to any screen ---------- */
function fit() {
  const w = frame.clientWidth;
  const h = frame.clientHeight;
  const s = Math.min(w / 390, h / 844, 1.25);
  stage.style.setProperty('--s', String(s));
  stage.classList.toggle('is-framed', w >= 600 && w > 390 * s + 48);
}
addEventListener('resize', fit, { passive: true });
fit();

/* ---------- Toast ---------- */
let toastT = 0;
function toast(msg: string) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastT);
  toastT = window.setTimeout(() => toastEl.classList.remove('show'), 2600);
}

/* ---------- Audio: the song and the voice note ---------- */
const music = new Audio();
music.loop = true;
music.preload = 'none';
music.src = url(C.song.audio);
let soundOn = true;
let musicStarted = false; // true once the song is actually playing
let musicMissing = false;
music.addEventListener('error', () => {
  musicMissing = true;
  stage.classList.remove('has-sound');
  console.warn(`[song] Couldn't load ${music.src} — put your song at public/${C.song.audio}`);
  // Only while you're testing with npm run dev: say so on screen instead of staying silent.
  if (import.meta.env.DEV) toast(`Song not found: public/${C.song.audio}`);
});

function startMusic() {
  if (musicStarted || musicMissing || !soundOn) return;
  // Safe to call on every tap until the song is really playing: whichever tap the browser accepts starts it.
  music
    .play()
    .then(() => {
      if (musicStarted) return;
      musicStarted = true;
      stage.classList.add('has-sound');
      fadeIn();
    })
    .catch(() => {});
}
/** A soft 1.5s fade-in (phones that don't allow volume changes just start at full volume). */
function fadeIn() {
  if (reduced) return;
  let v = 0;
  const step = () => {
    v = Math.min(1, v + 0.011);
    try {
      music.volume = v;
    } catch {
      return;
    }
    if (v < 1) requestAnimationFrame(step);
  };
  step();
}

/* Start the song as early as the browser allows:
   1. try straight away (works where sound is allowed before a tap, e.g. a laptop she has used the site on);
   2. otherwise the very first touch, click or key press anywhere starts it — phones require one tap before any sound. */
const UNLOCK = ['pointerdown', 'mousedown', 'pointerup', 'touchend', 'click', 'keydown'] as const;
const unlock = () => startMusic();
UNLOCK.forEach((t) => addEventListener(t, unlock, { capture: true, passive: true }));
const stopUnlocking = () => UNLOCK.forEach((t) => removeEventListener(t, unlock, { capture: true }));
music.addEventListener('playing', stopUnlocking, { once: true });
music.addEventListener('error', stopUnlocking, { once: true });

/* Buffer the song quietly once the page has finished loading, so it starts instantly on that first tap.
   Skipped when the phone is in data-saver mode; the song then streams when it starts. */
function warmMusic() {
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  if (saveData || musicStarted || musicMissing || !music.paused) return;
  music.preload = 'auto';
}
addEventListener('load', () => {
  if ('requestIdleCallback' in window) requestIdleCallback(warmMusic, { timeout: 2500 });
  else setTimeout(warmMusic, 1200);
});
function resumeMusic() {
  if (soundOn && musicStarted && !hushed && voice.paused && !document.hidden) music.play().catch(() => {});
}

/* While she makes her wish the song pauses, so the phone hears only her breath; it comes back the moment
   the candle goes out. (iPhones don't let a web page turn the song down, so it can't just get quieter.) */
let hushed = false;
let fadeRaf = 0;
function fadeMusic(to: number, done?: () => void, speed = 0.25) {
  cancelAnimationFrame(fadeRaf);
  const step = () => {
    const before = music.volume;
    const v = Math.abs(to - before) < 0.05 ? to : before + (to - before) * speed;
    try {
      music.volume = v;
    } catch {
      /* some phones don't allow it */
    }
    // finished, or a phone that ignores volume changes (iPhone): stop here
    if (music.volume === to || music.volume === before) return done?.();
    fadeRaf = requestAnimationFrame(step);
  };
  step();
}
function hushMusic(on: boolean) {
  if (on === hushed) return;
  hushed = on;
  if (on) fadeMusic(0, () => hushed && music.pause());
  else {
    resumeMusic();
    fadeMusic(1);
  }
}
function toggleSound() {
  soundOn = !soundOn;
  soundBtn.setAttribute('aria-pressed', String(soundOn));
  if (soundOn) {
    if (musicStarted) resumeMusic();
    else startMusic();
  } else music.pause();
}

declare const __BUILD__: string;
// ?v= changes with every deploy, so a phone never plays an older copy of the voice note it kept
const voiceUrl = `${url(C.letter.voice)}?v=${__BUILD__}`;
const voice = new Audio();
voice.preload = 'none';
voice.src = voiceUrl;
let voiceBtn: HTMLElement | null = null;
function setVoiceUI(on: boolean) {
  voiceBtn?.classList.toggle('is-playing', on);
}
/* The song stops the moment the voice note starts, and fades back in from the same spot afterwards. */
function toggleVoice(btn: HTMLElement) {
  voiceBtn = btn;
  if (voice.paused) {
    cancelAnimationFrame(fadeRaf);
    music.pause();
    voice
      .play()
      .then(() => setVoiceUI(true))
      .catch(() => {
        toast('Couldn’t play the voice note. Tap to try again.');
        songBack();
      });
  } else stopVoice();
}
function songBack() {
  try {
    music.volume = 0;
  } catch {
    /* iPhones ignore this and just carry on at full volume */
  }
  resumeMusic();
  fadeMusic(1, undefined, 0.05);
}
function stopVoice() {
  if (!voice.paused) {
    voice.pause();
    songBack();
  }
  setVoiceUI(false);
}
voice.addEventListener('error', () => {
  if (!voiceBtn?.classList.contains('is-playing')) return;
  setVoiceUI(false);
  toast('Couldn’t play the voice note. Tap to try again.');
  songBack();
});
voice.addEventListener('ended', () => {
  setVoiceUI(false);
  voice.currentTime = 0;
  songBack();
});

/* ---------- Keep the screen awake while she's reading ---------- */
let wakeLock: WakeLockSentinel | null = null;
async function keepAwake() {
  try {
    wakeLock = (await navigator.wakeLock?.request('screen')) ?? null;
  } catch {
    /* not supported — fine */
  }
}

/* ---------- Navigation ---------- */
let index = -1;
let cleanup: (() => void)[] = [];

function hydrate(el: Element | undefined) {
  el?.querySelectorAll<HTMLImageElement>('img[data-src]').forEach((img) => {
    img.src = url(img.dataset.src!);
    img.removeAttribute('data-src');
  });
  // collage videos: the small, silent versions start loading two cards before she gets there
  el?.querySelectorAll<HTMLVideoElement>('video[data-src]').forEach((v) => {
    if (v.dataset.poster) v.poster = url(v.dataset.poster);
    v.preload = 'auto';
    v.src = url(v.dataset.src!);
    v.removeAttribute('data-src');
  });
}

function go(i: number) {
  if (i < 0 || i >= cards.length || i === index) return;
  closeView();
  cleanup.forEach((f) => f());
  cleanup = [];
  if (index >= 0) cardEls[index].classList.remove('is-active', 'is-listening');
  if (cards[index]?.id === 'letter') stopVoice();
  stage.classList.remove('is-paused');

  clearTimeout(openT);
  if (i === 0) cardEls[0].classList.remove('is-opening'); // back on the first card: the gift is wrapped again
  index = i;
  const c = cards[i];
  // while she reads the letter, quietly load the voice note so it starts the instant she taps it
  if (c.id === 'letter' && voice.preload === 'none') voice.preload = 'auto';
  const el = cardEls[i];
  el.classList.add('is-active');
  el.focus({ preventScroll: true });

  stage.style.setProperty('--seg-track', c.seg[0]);
  stage.style.setProperty('--seg-fill', c.seg[1]);
  document.documentElement.style.setProperty('--page-bg', c.bg);
  themeMeta?.setAttribute('content', c.bg);

  segs.forEach((s, j) => (s.className = j < i ? 'seg done' : 'seg'));
  const seg = segs[i];
  void seg.offsetWidth; // restart the fill
  const timed = c.duration > 0 && !reduced;
  seg.className = `seg now ${timed ? 'timed' : 'manual'}`;
  if (timed) seg.style.setProperty('--d', `${c.duration}ms`);

  for (let k = i; k <= i + 2; k++) hydrate(cardEls[k]);
  el.querySelectorAll<HTMLElement>('[data-count]').forEach((n) => cleanup.push(countUp(n)));
  if (c.id === 'letter') cleanup.push(revealLetter(el));
  if (c.id === 'song') cleanup.push(songProgress(el));
  const vids = [...el.querySelectorAll<HTMLVideoElement>('.mtile video')];
  if (!reduced) vids.forEach((v) => v.play().catch(() => {}));
  cleanup.push(() => vids.forEach((v) => v.pause()));
  if (c.id === 'birthday') {
    startListening(el);
    cleanup.push(() => stopListeningNow(el));
  }

  history.replaceState(null, '', i ? `#${i + 1}` : location.pathname + location.search);
}
const next = () => (index === 0 ? begin() : go(index + 1));
const prev = () => go(index - 1);
/* Begin: the song starts on this tap, the gift's lid flies off and confetti bursts out, then the story starts. */
let openT = 0;
function begin() {
  startMusic();
  keepAwake();
  const hello = cardEls[0];
  if (reduced || index !== 0 || hello.classList.contains('is-opening')) return go(1); // a second tap skips ahead
  hello.classList.add('is-opening');
  navigator.vibrate?.(20);
  openT = window.setTimeout(() => go(1), 1050);
}

// auto-advance when the progress segment finishes filling
progress.addEventListener('animationend', (e) => {
  const seg = (e.target as HTMLElement).parentElement;
  if (seg === segs[index] && seg.classList.contains('timed')) go(index + 1);
});

/* ---------- Tap right = next, tap left = back, hold = pause, swipe ---------- */
let down: { x: number; y: number; tile: boolean } | null = null;
let holdT = 0;
let held = false;
frame.addEventListener('pointerdown', (e) => {
  const target = e.target as Element;
  const tile = !!target.closest('.mtile'); // a memory: tap opens it, a swipe still changes the card
  if (!tile && target.closest('button, a, [data-interactive]')) return;
  down = { x: e.clientX, y: e.clientY, tile };
  held = false;
  holdT = window.setTimeout(() => {
    held = true;
    stage.classList.add('is-paused');
  }, 260);
});
/* A tap that changes the card must not also "press" whatever appears under the finger on the new card
   (phones send a click right after the touch ends). Swallow that one click. */
let swallowUntil = 0;
frame.addEventListener(
  'click',
  (e) => {
    if (performance.now() < swallowUntil) {
      swallowUntil = 0;
      e.stopPropagation();
      e.preventDefault();
    }
  },
  true,
);
function endPress(e: PointerEvent, cancelled = false) {
  clearTimeout(holdT);
  if (!down) return;
  const d = down;
  down = null;
  const wasHeld = held;
  held = false;
  if (wasHeld) stage.classList.remove('is-paused');
  if (cancelled) return;
  const dx = e.clientX - d.x;
  const dy = e.clientY - d.y;
  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
    swallowUntil = performance.now() + 450;
    return dx < 0 ? next() : prev();
  }
  if (wasHeld || Math.hypot(dx, dy) > 12 || d.tile) return;
  swallowUntil = performance.now() + 450;
  const r = frame.getBoundingClientRect();
  if ((e.clientX - r.left) / r.width < 0.35) prev();
  else next();
}
// moving the finger means a swipe, not a hold
frame.addEventListener(
  'pointermove',
  (e) => {
    if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 12) clearTimeout(holdT);
  },
  { passive: true },
);
frame.addEventListener('pointerup', (e) => endPress(e));
frame.addEventListener('pointercancel', (e) => endPress(e, true));
frame.addEventListener('contextmenu', (e) => e.preventDefault());

stage.addEventListener('click', (e) => {
  const t = (e.target as Element).closest<HTMLElement>('[data-nav], [data-action]');
  if (!t) return;
  const card = t.closest<HTMLElement>('.card');
  switch (t.dataset.nav ?? t.dataset.action) {
    case 'next': return next();
    case 'prev': return prev();
    case 'restart': return go(1);
    case 'begin': return begin();
    case 'sound': return toggleSound();
    case 'voice': return toggleVoice(t);
    case 'blow': return card && tapCandle(card);
    case 'relight': return card && relight(card);
    case 'view': return openView(Number(t.dataset.i));
    case 'close-view': return closeView();
  }
});

addEventListener('keydown', (e) => {
  if (!lightbox.hidden) {
    if (e.key === 'Escape') closeView();
    return;
  }
  if (e.key === 'ArrowRight' || e.key === 'PageDown') next();
  else if (e.key === 'ArrowLeft' || e.key === 'PageUp') prev();
});

document.addEventListener('visibilitychange', () => {
  const candle = cards[index]?.id === 'birthday' ? cardEls[index] : null;
  if (document.hidden) {
    stage.classList.add('is-paused');
    music.pause();
    if (!voice.paused) stopVoice();
    // let go of the microphone while she's away (phones cut it off anyway); it listens again when she's back
    if (candle && listener) {
      clearTimeout(stuckT);
      listener.stop();
      listener = null;
    }
  } else {
    if (lightbox.hidden) stage.classList.remove('is-paused'); // a memory she has open keeps the story paused
    resumeMusic();
    if (wakeLock?.released) keepAwake();
    if (candle?.classList.contains('is-listening') && !candle.classList.contains('is-out')) startListening(candle);
  }
});

/* ---------- The song card: the progress bar follows the song that's actually playing ---------- */
function songProgress(card: HTMLElement) {
  const fill = card.querySelector<HTMLElement>('.sp-fill');
  const now = card.querySelector<HTMLElement>('.sp-now');
  const total = card.querySelector<HTMLElement>('.sp-total');
  if (!fill || !now || !total) return () => {};
  const time = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
  const tick = () => {
    const d = music.duration;
    if (!Number.isFinite(d) || d <= 0) return;
    fill.style.transform = `scaleX(${Math.min(1, music.currentTime / d)})`;
    now.textContent = time(music.currentTime);
    total.textContent = time(d);
  };
  tick();
  const t = window.setInterval(tick, 300);
  return () => clearInterval(t);
}

/* ---------- The letter: paragraphs appear as she reads ---------- */
function revealLetter(card: HTMLElement) {
  const art = card.querySelector<HTMLElement>('.letter')!;
  const ps = [...art.querySelectorAll<HTMLElement>('.lp')];
  ps.forEach((p) => {
    p.classList.remove('in');
    p.style.transitionDelay = '';
  });
  art.scrollTop = 0;
  const t0 = performance.now();
  let n = 0;
  const io = new IntersectionObserver(
    (entries) => {
      for (const en of entries) {
        if (!en.isIntersecting) continue;
        const p = en.target as HTMLElement;
        p.style.transitionDelay = performance.now() - t0 < 1200 ? `${1.4 + n++ * 0.9}s` : '0.05s';
        p.classList.add('in');
        io.unobserve(p);
      }
    },
    { root: art, threshold: 0.3 },
  );
  ps.forEach((p) => io.observe(p));
  return () => io.disconnect();
}

/* ---------- The candle: she just blows ---------- */
/* Phones only let a page use sound after a tap, so the audio engine is switched on during her
   taps on the cards before; when she reaches the candle it's ready, and the phone starts listening at once. */
let audioCtx: AudioContext | null = null;
function audioContext() {
  if (!audioCtx) {
    const AC: typeof AudioContext = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    // 48 kHz is the rate phone microphones use, so the mic can plug straight into it later
    try {
      audioCtx = new AC({ sampleRate: 48000 });
    } catch {
      audioCtx = new AC();
    }
  }
  if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  return audioCtx;
}
const BIRTHDAY = cards.findIndex((c) => c.id === 'birthday');
['pointerup', 'touchend', 'click', 'keydown'].forEach((t) =>
  addEventListener(t, () => index >= BIRTHDAY - 2 && audioContext(), { capture: true, passive: true }),
);

let listener: BlowListener | null = null;
let listenStarting = false;
let stuckT = 0;
// Add ?debug=mic to the link to see what the microphone hears on the candle card.
const micDebug = new URLSearchParams(location.search).get('debug') === 'mic' ? document.createElement('div') : null;
if (micDebug) {
  micDebug.className = 'mic-debug';
  micDebug.textContent = 'mic: waiting…';
  stage.append(micDebug);
}
function setWind(card: HTMLElement, level: number) {
  card.style.setProperty('--wind', level.toFixed(2));
}
async function startListening(card: HTMLElement) {
  if (card.classList.contains('is-out') || listener || listenStarting) return;
  listenStarting = true;
  card.classList.remove('no-mic', 'needs-tap');
  card.classList.add('is-listening');
  hushMusic(true); // the song pauses for her wish, so the phone hears her breath
  const l = await listenForBlow(
    audioContext(),
    (level) => setWind(card, level),
    () => blowOut(card),
    micDebug ? (text) => (micDebug.textContent = text) : undefined,
  );
  listenStarting = false;
  if (!card.classList.contains('is-active') || card.classList.contains('is-out')) return l?.stop();
  if (!l) {
    // no microphone, or she said no: tapping the candle blows it out instead
    card.classList.remove('is-listening');
    card.classList.add('no-mic');
    hushMusic(false);
    if (micDebug) micDebug.textContent = 'mic: not available or not allowed';
    return;
  }
  listener = l;
  card.classList.add('is-listening');
  hushMusic(true);
  // the phone wants one more tap before it lets the page listen: the candle asks for it
  if (!l.running()) card.classList.add('needs-tap');
  // safety net: if nothing has happened after 7 seconds, quietly offer the tap
  stuckT = window.setTimeout(() => card.classList.contains('is-listening') && card.classList.add('stuck'), 7000);
}
function stopListeningNow(card: HTMLElement) {
  clearTimeout(stuckT);
  listener?.stop();
  listener = null;
  card.classList.remove('is-listening', 'needs-tap', 'stuck');
  setWind(card, 0);
  hushMusic(false);
}
function tapCandle(card: HTMLElement) {
  if (card.classList.contains('needs-tap') && listener) {
    listener.resume().then((ok) => ok && card.classList.remove('needs-tap'));
    return;
  }
  blowOut(card);
}
function blowOut(card: HTMLElement) {
  if (card.classList.contains('is-out')) return;
  stopListeningNow(card);
  card.classList.add('is-out');
  navigator.vibrate?.([30, 40, 60]);
}
function relight(card: HTMLElement) {
  card.classList.remove('is-out');
  startListening(card);
}

/* ---------- Moments: tap a photo or video to see it full screen ---------- */
/** The collage videos on the card she's looking at. */
const collageVideos = () => [...stage.querySelectorAll<HTMLVideoElement>('.card.is-active .mtile video')];
/** Fully unload a video so the browser frees its video decoder (laptops can only hold a few at once). */
function unload(v: HTMLVideoElement) {
  v.pause();
  v.removeAttribute('src');
  v.load();
}
function openView(i: number) {
  const m = C.moments.items[i];
  if (!m) return;
  lbMedia.querySelectorAll('video').forEach(unload);
  lbMedia.replaceChildren();
  collageVideos().forEach((v) => v.pause()); // only one video plays at a time while she's looking
  if (m.type === 'video') {
    const v = document.createElement('video');
    v.muted = true;
    v.defaultMuted = true;
    v.loop = true;
    v.autoplay = true;
    v.playsInline = true;
    v.preload = 'auto';
    v.setAttribute('muted', '');
    v.setAttribute('playsinline', '');
    v.setAttribute('aria-label', m.alt);
    // The still frame sits behind the video; the video fades in only once it's really playing,
    // so she never sees an empty or black box.
    const frameEl = document.createElement('div');
    frameEl.className = 'lb-frame';
    if (m.poster) frameEl.style.backgroundImage = `url("${url(m.poster)}")`;
    v.addEventListener('playing', () => v.classList.add('ready'));
    // If the sharp version fails, or hasn't started after 4 seconds, play the small one from the collage instead.
    let fellBack = false;
    const fallBack = () => {
      if (fellBack || !v.isConnected) return;
      fellBack = true;
      console.warn(`[moments] ${m.full} didn't play — showing ${m.tile} instead`);
      if (import.meta.env.DEV) toast(`Couldn’t play public/${m.full}`);
      v.classList.remove('ready');
      v.src = url(m.tile);
      v.play().catch(() => {});
    };
    v.addEventListener('error', fallBack);
    const slow = setTimeout(() => v.readyState < 2 && fallBack(), 4000);
    v.addEventListener('playing', () => clearTimeout(slow), { once: true });
    v.src = url(m.full);
    frameEl.append(v);
    lbMedia.append(frameEl);
    v.play().catch(() => {});
  } else {
    const img = new Image();
    img.alt = m.alt;
    img.style.background = `center / cover no-repeat url("${url(m.tile)}")`;
    img.src = url(m.full);
    lbMedia.append(img);
  }
  lightbox.hidden = false;
  requestAnimationFrame(() => lightbox.classList.add('open'));
  stage.classList.add('is-paused', 'lb-open');
  lightbox.querySelector<HTMLButtonElement>('.lb-close')!.focus({ preventScroll: true });
}
function closeView() {
  if (lightbox.hidden) return;
  lightbox.classList.remove('open');
  lightbox.hidden = true;
  lbMedia.querySelectorAll('video').forEach(unload);
  lbMedia.replaceChildren();
  stage.classList.remove('is-paused', 'lb-open');
  if (!reduced) collageVideos().forEach((v) => v.play().catch(() => {}));
}
lightbox.addEventListener('click', closeView);

/* The voice-note button only shows once public/audio/voice-note.mp3 exists */
const letterCard = cardEls[cards.findIndex((c) => c.id === 'letter')];
const noVoice = () => letterCard?.classList.add('no-voice');
fetch(voiceUrl, { method: 'HEAD' })
  .then((r) => {
    if (!r.ok || !(r.headers.get('content-type') ?? '').startsWith('audio')) noVoice();
  })
  .catch(noVoice);

/* ---------- Start ---------- */
const startAt = Math.min(Math.max(parseInt(location.hash.slice(1), 10) - 1 || 0, 0), cards.length - 1);
go(startAt);
startMusic();

if (import.meta.env.VITE_NO_SW !== '1') registerSW({ immediate: true });
