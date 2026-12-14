import type { Word } from '../data/decks';

let current: HTMLAudioElement | null = null;

// Plays the word's mp3; falls back to the browser's Japanese voice if the file can't play.
export function speak(word: Word) {
  current?.pause();
  const a = new Audio(`${import.meta.env.BASE_URL}audio/${word.id}.mp3`);
  current = a;
  a.play().catch(() => {
    if (current !== a) return;
    if (!('speechSynthesis' in window)) return;
    const u = new SpeechSynthesisUtterance(word.kana);
    u.lang = 'ja-JP';
    u.rate = 0.9;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  });
}

// Short UI sounds made with WebAudio so there are no extra files.
let ctx: AudioContext | null = null;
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
