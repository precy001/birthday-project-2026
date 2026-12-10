# For Anita

A story she taps through: twelve full-screen cards, built as a fast, installable PWA.

**Stack:** Vite + plain TypeScript (no framework), `vite-plugin-pwa` (Workbox) for offline and install, self-hosted fonts (Bricolage Grotesque + Instrument Serif, Latin only).
First load is about 14 KB of JavaScript and 3 KB of CSS (gzipped), plus fonts. After the first visit everything opens instantly, even offline.

## Where to put your words, photos and music

Everything she sees is in **`src/content.ts`**:

- ✍️ marks a line that needs your own words: replace the `[bracketed]` text.
- 📷 marks a photo: drop the file into `public/photos/` and set `src`, e.g. `src: 'photos/first.jpg'`. Leave `src: ''` to keep the placeholder box.
  JPG or WebP, about 1200 px on the long side, keeps it fast. Use square photos for the song cover and the "Us" photo.
- 🎵 audio:
  - `public/audio/our-song.mp3`: your song. It starts softly when she taps **Begin** and loops. A sound button appears at the top right.
  - `public/audio/voice-note.mp3`: your voice note, played from the letter card. The song pauses while it plays.
  - If a file isn't there yet, the app simply carries on without it.

## Run it

```bash
npm install
npm run dev        # open the address it prints, on your laptop or your phone on the same Wi-Fi
npm run build      # makes the finished site in dist/
npm run preview    # tries the finished site locally
```

Open a specific card while you edit with `#` and its number, e.g. `http://localhost:5173/#10` for the letter.

## Put it online (free)

- **Netlify:** run `npm run build`, then drag the `dist` folder onto https://app.netlify.com/drop
- **Vercel:** `npx vercel` in this folder (framework: Vite, output: `dist`)

After it's online:

1. In `index.html`, change `og.png` in the `og:image` line to the full address (e.g. `https://your-site.netlify.app/og.png`) so the WhatsApp link preview shows the picture.
2. Build and deploy again.

She can install it from the browser menu ("Add to Home Screen") and it opens full-screen like an app.

## How it behaves

- Tap the right side for the next card, the left side to go back, or swipe. **Hold to pause.** Arrow keys work on a computer.
- Stats cards move on by themselves; the first card, the letter, the candle and the last card wait for her.
- The letter scrolls inside the paper, and each paragraph fades in as she reads.
- Candle: she taps **Make a wish, then blow**, and the phone listens for her breath. If she doesn't allow the microphone, the candle simply goes out.
- **Share to my status** makes a 1080×1920 picture of the last card (no letter, no private text) and opens the share sheet. On a computer it downloads the picture instead.
- The design is a fixed 390×844 layout that scales to fit any screen. On a computer it sits in a phone-shaped frame.

## Files

```
src/content.ts      every word, number, photo and sound
src/cards.ts        the twelve cards (layout from the design)
src/main.ts         the story player: taps, progress, music, candle, share
src/effects.ts      count-ups, microphone blow detection, the share picture
src/styles/app.css  fonts, motion, layout
public/             icons, link-preview image, your photos and audio
```
