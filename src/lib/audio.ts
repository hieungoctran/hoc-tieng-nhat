import type { Word } from '../data/decks';

// One shared <audio> element. iOS Safari only lets a page play sound from inside a tap, unless the element
// was already played once during a tap; a new card's sound plays after the swipe animation (outside the
// tap), so the element is unlocked with a silent clip on the first touch and reused for every word.
const player = typeof Audio !== 'undefined' ? new Audio() : null;
let unlocked = false;

function silentWav() {
  const b = new DataView(new ArrayBuffer(46));
  const str = (o: number, t: string) => [...t].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0)));
  str(0, 'RIFF'); b.setUint32(4, 38, true); str(8, 'WAVE'); str(12, 'fmt ');
  b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true);
  b.setUint32(24, 8000, true); b.setUint32(28, 16000, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true);
  str(36, 'data'); b.setUint32(40, 2, true); b.setInt16(44, 0, true);
  return URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
}

function unlock() {
  if (unlocked || !player) return;
  unlocked = true;
  // a word already playing means this element is unlocked; otherwise play the silent clip inside this tap
  if (player.paused) { player.src = silentWav(); player.play().catch(() => { unlocked = false; }); }
  if ('speechSynthesis' in window) speechSynthesis.speak(new SpeechSynthesisUtterance(''));
}
if (typeof window !== 'undefined') {
  for (const ev of ['touchend', 'pointerdown', 'keydown']) window.addEventListener(ev, unlock, { capture: true, passive: true });
}

// Plays the word's mp3; falls back to the browser's Japanese voice if the file can't play.
export const speak = (word: Word) => speakClip(word.id, word.kana);

// Plays audio/<id>.mp3, or reads `text` with the browser's Japanese voice when the file can't play.
export function speakClip(id: string, text: string) {
  if (!player) return;
  player.pause();
  player.src = `${import.meta.env.BASE_URL}audio/${id}.mp3`;
  const src = player.src;
  player.play().catch((e: DOMException) => {
    if (player.src !== src || e.name === 'AbortError') return;
    if (!('speechSynthesis' in window)) return;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ja-JP';
    u.rate = 0.9;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  });
}

// Reads any Japanese text with the browser's Japanese voice (for text with no mp3, like a typed sentence).
export function sayText(text: string) {
  if (!('speechSynthesis' in window)) return;
  player?.pause();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'ja-JP';
  u.rate = 0.9;
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}

// Short UI sounds made with WebAudio so there are no extra files.
let ctx: AudioContext | null = null;

// Rising arpeggio for a level-up.
export function fanfare() {
  try {
    ctx ??= new AudioContext();
    const t = ctx.currentTime;
    [523, 659, 784, 1047].forEach((f, i) => {
      const o = ctx!.createOscillator();
      const g = ctx!.createGain();
      o.type = 'triangle';
      o.frequency.value = f;
      const s = t + i * 0.11;
      g.gain.setValueAtTime(0.0001, s);
      g.gain.exponentialRampToValueAtTime(0.2, s + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, s + (i === 3 ? 0.6 : 0.2));
      o.connect(g).connect(ctx!.destination);
      o.start(s);
      o.stop(s + 0.65);
    });
  } catch { /* audio not available */ }
}
export function blip(kind: 'good' | 'bad') {
  try {
    ctx ??= new AudioContext();
    const t = ctx.currentTime;
    const notes = kind === 'good' ? [660, 990] : [220, 180];
    notes.forEach((f, i) => {
      const o = ctx!.createOscillator();
      const g = ctx!.createGain();
      o.type = kind === 'good' ? 'sine' : 'square';
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t + i * 0.09);
      g.gain.exponentialRampToValueAtTime(kind === 'good' ? 0.18 : 0.06, t + i * 0.09 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.09 + 0.16);
      o.connect(g).connect(ctx!.destination);
      o.start(t + i * 0.09);
      o.stop(t + i * 0.09 + 0.18);
    });
  } catch { /* audio not available */ }
  if (kind === 'bad') navigator.vibrate?.(120);
}
