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
  const settings = (stream.getAudioTracks()[0]?.getSettings?.() ?? {}) as MediaTrackSettings;
  const rate = settings.sampleRate;
  // Pick an audio engine that is running AND matches the mic's sample rate (iPhones give silence otherwise).
  // First choice: the one switched on during her earlier taps; else a fresh one made at the mic's rate.
  let ctx: AudioContext | null = null;
  let own = false;
  if (unlockedCtx) await unlockedCtx.resume().catch(() => {});
  if (unlockedCtx && unlockedCtx.state === 'running' && (!rate || unlockedCtx.sampleRate === rate)) ctx = unlockedCtx;
  if (!ctx) {
    try {
      ctx = rate ? new AC({ sampleRate: rate }) : new AC();
      own = true;
      await ctx.resume().catch(() => {});
    } catch {
      ctx = null;
    }
    if ((!ctx || ctx.state !== 'running') && unlockedCtx?.state === 'running') {
      if (own) ctx?.close().catch(() => {});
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
  // Connected through a silent volume control to the speaker so every browser keeps the sound flowing
  // (some iPhones stop processing a microphone that isn't connected to an output). Nothing is heard.
  const silent = audio.createGain();
  silent.gain.value = 0;
  source.connect(analyser);
  analyser.connect(silent);
  silent.connect(audio.destination);
  const wave = new Float32Array(analyser.fftSize);
  const spectrum = new Float32Array(analyser.frequencyBinCount);
  const lowBins = Math.max(2, Math.round(600 / (audio.sampleRate / analyser.fftSize)));
  // the loudest the room (and the song) has been over the last ~1.5 s; a breath must clearly beat it
  const recent: number[] = [];
  const RECENT = 90;
  let frames = 0;
  let hits = 0;
  let loudest = 0;
  let raf = 0;
  let stopped = false;
  const stop = () => {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(raf);
    source.disconnect();
    silent.disconnect();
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
    if (rms > loudest) loudest = rms;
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
        `audio ${audio.state} · engine ${audio.sampleRate} Hz · mic ${rate ?? '?'} Hz${own ? ' (new)' : ''}\nmic filters: echo ${settings.echoCancellation ?? '?'} · noise ${settings.noiseSuppression ?? '?'} · gain ${settings.autoGainControl ?? '?'}\nlevel ${rms.toFixed(3)}  loudest ${loudest.toFixed(3)}  peak ${peak.toFixed(2)}  low ${(lowShare * 100).toFixed(0)}%\nneeds ${threshold.toFixed(3)} (music ${ref.toFixed(3)})\nbreath ${breath ? 'YES' : 'no'}  ${hits}/6`,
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
