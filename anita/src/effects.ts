import { content as C } from './content';

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const fmt = (n: number) => n.toLocaleString('en-US');

/** Counts a number up from 0 (e.g. 476 days, 138,504 messages). Returns a stop function. */
export function countUp(el: HTMLElement, dur = 1700, delay = 300): () => void {
  const to = Number(el.dataset.count);
  if (reduced()) {
    el.textContent = fmt(to);
    return () => {};
  }
  let raf = 0;
  const start = performance.now() + delay;
  const tick = (t: number) => {
    const p = Math.max(0, Math.min(1, (t - start) / dur));
    el.textContent = fmt(Math.round(to * (1 - Math.pow(1 - p, 3))));
    if (p < 1) raf = requestAnimationFrame(tick);
  };
  el.textContent = '0';
  raf = requestAnimationFrame(tick);
  return () => {
    cancelAnimationFrame(raf);
    el.textContent = fmt(to);
  };
}

export type BlowListener = {
  stop: () => void;
  /** false if the phone hasn't let the page start listening yet (needs one tap) */
  running: () => boolean;
  /** call from a tap to start listening when running() is false */
  resume: () => Promise<boolean>;
};
type AudioCtor = typeof AudioContext;
const audioCtor = (): AudioCtor =>
  window.AudioContext || (window as unknown as { webkitAudioContext: AudioCtor }).webkitAudioContext;

/**
 * Listens to the microphone and calls onBlow when she blows on it.
 * onLevel(0..1) reports how hard she's blowing, so the flame can bend with her breath.
 * Returns null if there's no microphone or she says no; the candle can still be tapped out.
 *
 * How it tells a breath from the song or talking: a breath on a phone mic is loud, mostly low
 * frequencies (wind rumble) and held for a moment. The threshold follows the room, so the song
 * playing in the background doesn't put the candle out on its own.
 */
export async function listenForBlow(
  unlockedCtx: AudioContext | null,
  onLevel: (level: number) => void,
  onBlow: () => void,
  onDebug?: (text: string) => void,
): Promise<BlowListener | null> {
  const md = navigator.mediaDevices;
  if (!md?.getUserMedia) return null;
  let stream: MediaStream;
  try {
    // The raw mic: iPhones' voice processing (used for echo cancellation) strips out wind and breath noise.
    stream = await md.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
  } catch {
    return null;
  }
  const AC = audioCtor();
  const rate = stream.getAudioTracks()[0]?.getSettings?.().sampleRate;
  // A fresh audio engine at the mic's own sample rate (iPhones can give silence when they don't match).
  // Phones allow it to start once the mic is on; if not, fall back to the one unlocked by her earlier taps.
  let ctx: AudioContext | null = null;
  let own = true;
  try {
    ctx = rate ? new AC({ sampleRate: rate }) : new AC();
  } catch {
    try {
      ctx = new AC();
    } catch {
      ctx = null;
    }
  }
  if (ctx) await ctx.resume().catch(() => {});
  if ((!ctx || ctx.state !== 'running') && unlockedCtx) {
    await unlockedCtx.resume().catch(() => {});
    if (unlockedCtx.state === 'running' || !ctx) {
      ctx?.close().catch(() => {});
      ctx = unlockedCtx;
      own = false;
    }
  }
  if (!ctx) {
    stream.getTracks().forEach((t) => t.stop());
    return null;
  }
  const audio = ctx;
  const source = audio.createMediaStreamSource(stream);
  const analyser = audio.createAnalyser();
  analyser.fftSize = 1024;
  analyser.smoothingTimeConstant = 0.2;
  source.connect(analyser);
  const wave = new Float32Array(analyser.fftSize);
  const spectrum = new Float32Array(analyser.frequencyBinCount);
  const lowBins = Math.max(2, Math.round(600 / (audio.sampleRate / analyser.fftSize)));
  // the loudest the room (and the song) has been over the last ~1.5 s; a breath must clearly beat it
  const recent: number[] = [];
  const RECENT = 90;
  let frames = 0;
  let hits = 0;
  let raf = 0;
  let stopped = false;
  const stop = () => {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(raf);
    source.disconnect();
    stream.getTracks().forEach((t) => t.stop());
    if (own) audio.close().catch(() => {});
    onLevel(0);
  };
  const loop = () => {
    if (stopped) return;
    analyser.getFloatTimeDomainData(wave);
    let sum = 0;
    let peak = 0;
    for (let i = 0; i < wave.length; i++) {
      const x = wave[i];
      sum += x * x;
      const ax = Math.abs(x);
      if (ax > peak) peak = ax;
    }
    const rms = Math.sqrt(sum / wave.length);
    analyser.getFloatFrequencyData(spectrum);
    let low = 0;
    let all = 0;
    for (let i = 1; i < spectrum.length; i++) {
      const power = Math.pow(10, spectrum[i] / 10);
      all += power;
      if (i <= lowBins) low += power;
    }
    const lowShare = all > 0 ? low / all : 0;
    frames++;
    const ref = recent.length ? Math.max(...recent) : 0;
    const threshold = Math.max(0.06, ref * 1.8);
    const warm = frames > 20; // first third of a second: just listen to the room
    const breath = warm && rms > threshold && (lowShare > 0.3 || peak > 0.9);
    if (!breath) {
      recent.push(rms);
      if (recent.length > RECENT) recent.shift();
    }
    onLevel(Math.min(1, Math.max(0, (rms - ref) / (threshold * 1.2))));
    hits = breath ? hits + 1 : Math.max(0, hits - 1);
    if (onDebug && frames % 6 === 0)
      onDebug(
        `audio ${audio.state} · ${audio.sampleRate} Hz\nlevel ${rms.toFixed(3)}  peak ${peak.toFixed(2)}  low ${(lowShare * 100).toFixed(0)}%\nneeds ${threshold.toFixed(3)} (music ${ref.toFixed(3)})\nbreath ${breath ? 'YES' : 'no'}  ${hits}/6`,
      );
    if (hits >= 6) {
      stop();
      onBlow();
      return;
    }
    raf = requestAnimationFrame(loop);
  };
  loop();
  return {
    stop,
    running: () => audio.state === 'running',
    resume: async () => {
      await audio.resume().catch(() => {});
      return audio.state === 'running';
    },
  };
}

/* ------------------------------------------------------------------ */
/* The "share to my status" picture: a 1080×1920 story image of the last card */

const STAR: [number, number][] = [[50, 0], [57, 31], [82, 12], [67, 39], [100, 38], [70, 51], [96, 70], [63, 64], [70, 97], [50, 70], [30, 97], [37, 64], [4, 70], [30, 51], [0, 38], [33, 39], [18, 12], [43, 31]];

function rr(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

function wrap(g: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, lh: number): number {
  const words = text.split(' ');
  let line = '';
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (g.measureText(test).width > max && line) {
      g.fillText(line, x, y);
      line = w;
      y += lh;
    } else line = test;
  }
  g.fillText(line, x, y);
  return y;
}

function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = src;
  });
}

export async function makeShareImage(): Promise<Blob> {
  const U = C.summary;
  await Promise.all([
    document.fonts.load('800 80px "Bricolage Grotesque"'),
    document.fonts.load('600 40px "Bricolage Grotesque"'),
    document.fonts.load('italic 40px "Instrument Serif"'),
  ]).catch(() => {});
  const W = 1080, H = 1920;
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const g = cv.getContext('2d')!;
  const sans = (w: number, s: number) => `${w} ${s}px "Bricolage Grotesque", system-ui, sans-serif`;
  const serif = (s: number) => `italic ${s}px "Instrument Serif", Georgia, serif`;

  g.fillStyle = '#022C22';
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#065F46';
  g.beginPath(); g.arc(980, 150, 230, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#FFB3C7';
  g.beginPath(); g.arc(120, 1790, 110, 0, Math.PI * 2); g.fill();

  g.fillStyle = '#A7F3D0';
  g.font = sans(600, 42);
  g.fillText(U.kicker, 90, 300);

  // the card
  const cx = 60, cy = 360, cw = 960, ch = 1260;
  g.save();
  rr(g, cx, cy, cw, ch, 72);
  g.fillStyle = '#047857';
  g.fill();
  g.clip();
  g.translate(760, 700);
  g.scale(4.6, 4.6);
  g.beginPath();
  STAR.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  g.fillStyle = '#065F46';
  g.fill();
  g.restore();

  // photo
  const px = 110, py = 410, ps = 300;
  g.save();
  rr(g, px, py, ps, ps, 44);
  g.clip();
  let drew = false;
  if (U.photo.src) {
    try {
      const img = await loadImg(new URL(U.photo.src, document.baseURI).href);
      const s = Math.max(ps / img.width, ps / img.height);
      g.drawImage(img, px + (ps - img.width * s) / 2, py + (ps - img.height * s) / 2, img.width * s, img.height * s);
      drew = true;
    } catch { /* fall through to the placeholder */ }
  }
  if (!drew) {
    g.fillStyle = '#A7F3D0';
    g.fillRect(px, py, ps, ps);
    g.fillStyle = '#064E3B';
    g.font = sans(600, 34);
    g.textAlign = 'center';
    g.fillText(U.photo.label, px + ps / 2, py + ps / 2 + 12);
    g.textAlign = 'left';
  }
  g.restore();

  g.fillStyle = '#FFF7EA';
  g.font = sans(800, 64);
  const ny = wrap(g, U.names, 450, 520, 520, 70);
  g.fillStyle = '#D4FF3A';
  g.font = serif(58);
  g.fillText(U.since, 450, ny + 80);

  // the big number
  g.fillStyle = '#D4FF3A';
  g.font = sans(800, 250);
  const nw = g.measureText(U.days).width;
  g.fillText(U.days, 100, 980);
  g.fillStyle = '#FFF7EA';
  g.font = sans(600, 46);
  g.fillText(U.daysLabel, 100 + nw + 28, 975);

  // 2×2 grid
  U.grid.forEach((item, i) => {
    const x = i % 2 ? 570 : 110;
    const y = i < 2 ? 1090 : 1310;
    g.fillStyle = '#D1FAE5';
    g.font = sans(600, 30);
    g.fillText(item.label.toUpperCase(), x, y);
    g.fillStyle = '#FFF7EA';
    g.font = sans(800, 50);
    wrap(g, item.value, x, y + 66, 410, 56);
  });

  // next chapter
  g.fillStyle = '#D1FAE5';
  g.font = sans(600, 30);
  g.fillText(U.next.label.toUpperCase(), 110, 1500);
  g.fillStyle = '#D4FF3A';
  g.textAlign = 'right';
  g.fillText(U.next.value.toUpperCase(), 970, 1500);
  g.textAlign = 'left';
  rr(g, 110, 1530, 860, 22, 11);
  g.fillStyle = 'rgba(2,44,34,.45)';
  g.fill();
  rr(g, 110, 1530, 600, 22, 11);
  g.fillStyle = '#D4FF3A';
  g.fill();

  g.fillStyle = '#A7F3D0';
  g.font = serif(50);
  g.fillText(`${C.birthday.date}, 2026`, 90, 1740);

  return new Promise((res, rej) => cv.toBlob((b) => (b ? res(b) : rej(new Error('toBlob'))), 'image/png'));
}
