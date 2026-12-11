/**
 * EVERYTHING ANITA SEES LIVES IN THIS FILE.
 *
 * ✍️  = your words go here (replace the [bracketed] text)
 * 📷  = a photo: put the file in /public/photos and set `src`, e.g. 'photos/first.jpg'
 *       Leave src as '' to show the placeholder box.
 * 🎵  = audio: put the file in /public/audio (paths below)
 *
 * Numbers marked "from chat" were counted from your WhatsApp export (14 Jun 2025 – 10 Dec 2026).
 */

export type Photo = { src: string; alt: string; label: string };
/** One memory in the collage. `tile` is the small version in the collage; `full` is the sharper one she sees when she taps it. */
export type Moment = { type: 'photo' | 'video'; tile: string; full: string; poster?: string; alt: string };

export const content = {
  her: 'Anita',
  him: 'Tife',

  /* 1 · Hello */
  hello: {
    greeting: 'Hey Baby.',
    headline: 'I made you something.', // ✍️
    hint: 'Turn your sound up, then tap.',
    cta: 'Begin',
  },

  /* 2 · Title */
  title: {
    names: 'Anita × Tife',
    lines: ['A year', '& four', 'months', 'of us.'],
    ticker: '476 days ✦ 138,504 messages ✦ 947 I love yous ✦', // from chat
  },

  /* 3 · Where it started */
  beginning: {
    kicker: 'Chapter one',
    lead: 'We met on',
    date: '14 June',
    year: '2025',
    firstText: 'First text: “Hii” · 8:08pm', // from chat (shown only if you use a photo instead of the chat)
    // Our first conversation, word for word from WhatsApp. It fills the Polaroid while photo.src is ''.
    firstChat: {
      day: '14 June 2025',
      messages: [
        { from: 'me', text: 'Hii🌚', time: '8:08 pm' },
        { from: 'her', text: 'Hello', time: '8:17 pm' },
        { from: 'me', text: 'I’m Ultimate\nEbenezer’s roommate…', time: '8:19 pm' },
        { from: 'me', text: 'And you’re Anita yeah?🌚', time: '8:19 pm' },
        { from: 'her', text: 'Yeah😂', time: '8:20 pm' },
      ],
    },
    photo: { src: '', alt: 'Our first photo', label: 'Our first photo' } as Photo, // 📷 optional: set src to show a photo instead of the chat
    caption: 'day one',
    sticker: ['Day', 'one'],
    official: '25 Aug 2025 · officially us',
    line: 'We met at Love Garden and I honestly had no idea of what treasure I found myself that day.', // ✍️
  },

  /* 4 · Days together (counted from 25 Aug 2025 to 14 Dec 2026) */
  days: {
    lead: 'Since 25 August 2025, we’ve had',
    days: 476,
    unit: 'days together.',
    hours: '11,424',
    minutes: '685,440',
    line: "I look back at where we started and I realize how far we've come, every achievement we've made, every disagreement we've had, through the ups and downs, the good and bad, and I realize what a woman you are. If I don't do life with you, then I'd rather be alone.", // ✍️
  },

  /* 5 · Our texts (from chat) */
  texts: {
    lead: 'Since 14 June 2025, on WhatsApp',
    total: 138504,
    unit: 'messages.',
    you: { label: 'You', count: '70,683', width: 100 },
    me: { label: 'Me', count: '67,821', width: 96 },
    diff: 'You out-texted me by 2,862.',
    tiles: [
      { n: '10,625', label: 'times I called you “baby”', color: '#D4FF3A' },
      { n: '614', label: 'times I asked if you’ve eaten', color: '#FFB3C7' },
      { n: '625', label: 'voice notes from you (I sent 77)', color: '#FFF7EA' },
      { n: '305', label: 'days in a row we texted, no breaks', color: '#D4FF3A' },
    ],
    pills: ['Busiest: 18 & 23 June 2025 · 904 each', '6,487 sent after midnight'],
  },

  /* 6 · Our song */
  song: {
    heading: ['Our song', 'of the year'],
    cover: { src: '', alt: 'Song cover', label: 'Cover' } as Photo, // 📷 square image
    nowPlaying: 'Now playing',
    title: 'Can’t Help Falling in Love',
    artist: 'Elvis Presley',
    line: "You introduced me to this song, and I actually can't help falling in love with you🥹", // ✍️
    // 🎵 your copy of the song, saved as public/audio/our-song.mp3. It loops through the whole story,
    //    starting the moment she first touches the screen (phones need one tap before any sound).
    audio: 'audio/our-song.mp3',
  },

  /* 7 · Our words (from chat) */
  words: {
    heading: 'Our most-said words',
    sub: 'From 138,504 messages since 14 June 2025',
    pills: [
      { word: 'baby', count: '13,050', size: 42, rot: -3, pad: '14px 22px', bg: '#FFB3C7', fg: '#022C22' },
      { word: 'chai', count: '694', size: 22, rot: 5, pad: '10px 16px', outline: true },
      { word: 'good morning', count: '850', size: 26, rot: 2, pad: '12px 20px', bg: '#047857', fg: '#FFF7EA' },
      { word: 'okay baby', count: '3,588', size: 30, rot: -2, pad: '12px 20px', bg: '#022C22', fg: '#D4FF3A' },
      { word: 'Papa', count: '330', size: 18, rot: 4, pad: '10px 14px', outline: true },
      { word: 'have you eaten?', count: '731', size: 24, rot: -4, pad: '10px 18px', bg: '#FFF7EA', fg: '#022C22' },
      { word: 'I love you', count: '947', size: 26, rot: 3, pad: '12px 20px', bg: '#022C22', fg: '#A7F3D0' },
    ],
    stats: [
      { label: 'Good morning first', value: 'Me, 287 days', color: '#D4FF3A' },
      { label: 'Longest call · 2 Dec 2025', value: '2 hours', color: '#FFF7EA' },
    ],
  },

  /* 8 · Top 5 */
  top5: {
    kicker: 'My top 5',
    heading: 'Things I love about you',
    items: ['You!', 'The way you look at me', 'How safe you make me feel', 'How you make ordinary days feel special'], // #1 to #4
    // #5 flicks through these like a slot machine, slowing down, then lands on `last`
    five: {
      flicks: ['Your eyes', 'Your laugh', 'Your smile', 'Your voice', 'Your sense of humor', 'Your kindness', 'How you listen to me', 'Your silly side', 'The way you tease me', 'Our inside jokes'],
      last: 'You again!',
    },
    closing: 'I love youu baby❤️', // ✍️
  },

  /* 9 · Moments */
  moments: {
    heading: 'Moments I keep on replay',
    // 📷🎬 A 3 × 2 collage, in this order: left to right, top row first. Files live in public/moments.
    //    Videos play silently on a loop (the song keeps playing over them). She can tap any one to see it full screen.
    items: [
      { type: 'video', tile: 'moments/moment-1-tile.mp4', poster: 'moments/moment-1-tile.jpg', full: 'moments/moment-1.mp4', alt: 'Two ghosts under the sheets' },
      { type: 'photo', tile: 'moments/moment-2-tile.jpg', full: 'moments/moment-2.jpg', alt: 'Us in the mirror' },
      { type: 'video', tile: 'moments/moment-3-tile.mp4', poster: 'moments/moment-3-tile.jpg', full: 'moments/moment-3.mp4', alt: 'You in your sunglasses' },
      { type: 'photo', tile: 'moments/moment-4-tile.jpg', full: 'moments/moment-4.jpg', alt: 'You with a flower in your hair' },
      { type: 'video', tile: 'moments/moment-5-tile.mp4', poster: 'moments/moment-5-tile.jpg', full: 'moments/moment-5.mp4', alt: 'Our selfie together' },
      { type: 'video', tile: 'moments/moment-6-tile.mp4', poster: 'moments/moment-6-tile.jpg', full: 'moments/moment-6.mp4', alt: 'You in your green dress' },
    ] as Moment[],
    pill: '974 photos sent to each other', // from chat
  },

  /* 10 · The letter */
  letter: {
    kicker: 'Okay. No more numbers.',
    title: 'Just me.',
    salutation: '', // optional greeting line above the letter, e.g. 'My baby girl,'
    paragraphs: [
      "On this special day, I want to say happy birthday to my favorite person.",
      "You have no idea how much happiness I've felt since the moment you walked into my life.",
      "Every challenge and every success we encountered made me realize that I do not want a life without you in it.",
      "I want to genuinely say thank you for everything you do.",
      "Thank you for being you, thank you for your patience, your understanding and your support.",
      "We don’t have a perfect story, but we’ve survived every challenge by facing it together, and that’s my favorite thing about us.",
      "On this day, I wish you all the good things that life has to offer.",
    ],
    closing: "Happy birthday once again, my baby girl!❤️",
    signature: '— Tife',
    voiceLabel: 'Tap to play',
    voice: 'audio/voice-note.mp3', // 🎵 your voice note; the button only shows once this file exists
  },

  /* 11 · Happy birthday */
  birthday: {
    ticker: 'Happy birthday ✦ Happy birthday ✦ Happy birthday ✦ Happy birthday ✦',
    date: 'December 14',
    lead: 'Happy birthday,',
    name: 'Baby',
    cta: 'Make a wish, then blow',
    hint: 'Blow towards your phone.',
    noMic: 'Tap the candle to blow it out.', // shown only if the phone can't listen
    tapToListen: 'Tap the candle, then blow.', // shown only if the phone needs one more tap before it can listen
    stuck: 'Still lit? Tap the candle.', // appears after 7 seconds if the candle hasn't gone out
    afterWish: "On this special day, I don't just wish you happiness, I wish you the peace you brought into my life, and I hope that every dream you've kept in your heart finds you, because no one deserves it more than you do❤️", // ✍️
    relight: 'Light it again',
  },

  /* 12 · Our story so far */
  summary: {
    kicker: 'Our story so far',
    photo: { src: 'photos/us.jpg', alt: 'Anita and Tife', label: 'Us' } as Photo, // 📷 square photo of you two
    names: 'Anita × Tife',
    since: 'a year & four months',
    days: '476',
    daysLabel: 'days together',
    grid: [
      { label: 'Our song', value: 'Can’t Help Falling in Love' },
      { label: 'Most said', value: '“baby” · 13,050' },
      { label: 'Messages', value: '138,504' },
      { label: 'Top thing I love', value: 'You!' },
    ],
    next: { label: 'Next chapter', value: 'Loading… forever' }, // ✍️
    again: 'Watch again',
  },
};
