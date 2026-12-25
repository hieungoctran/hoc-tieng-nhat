import { useEffect, useState } from 'react';
import { go } from '../lib/store';

// Keyboard use for the whole app, in one place. It works on what is on screen (the same buttons a finger would tap),
// so a new screen gets it for free: arrows move between buttons, numbers pick an answer, Enter goes on, Esc goes back.

const FOCUSABLE = 'button, a[href], input, [tabindex="0"]';
const CHOICE = '.options .opt, .g-options .opt, .talk-opt, .order-bank .piece, .pic-chip:not(.ghost)';
// what Enter does when no button is selected: the first of these on screen
const GO_ON = ['.btn.next', '.pack-big', '.gp-order > .btn.primary', '.st-card .btn.primary, .levelup .btn.primary, .keys-card .btn.primary',
  '.talk-end .btn.primary, .pic-end .btn.primary, .stack .btn.primary', '.kj-actions .btn.primary', '.bottom-bar .btn.primary', '.st-card .btn.ghost'];
const SOUND = '.st-jp, .fb-word .icon-btn, .gp-sol-jp, .listen-btn, .prompt-jp.tappable, .speak-fab, .daily-jp, .kj-words button';
const PINNED = '.tabbar, .bottom-bar';

const usable = (el: Element) => {
  if ((el as HTMLButtonElement).disabled) return false;
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
};
const first = (root: ParentNode, selector: string) => [...root.querySelectorAll<HTMLElement>(selector)].find(usable);
const dialog = () => [...document.querySelectorAll<HTMLElement>('.sheet-backdrop')].at(-1);

// The next button in the direction of an arrow key, or undefined at the edge.
function neighbour(list: HTMLElement[], from: DOMRect, key: string): HTMLElement | undefined {
  const [cx, cy] = [from.left + from.width / 2, from.top + from.height / 2];
  let best: HTMLElement | undefined, bestScore = Infinity;
  for (const el of list) {
    const r = el.getBoundingClientRect();
    const [x, y] = [r.left + r.width / 2, r.top + r.height / 2];
    let score: number;
    if (key === 'ArrowLeft' || key === 'ArrowRight') {
      const ahead = key === 'ArrowRight' ? x - cx : cx - x;
      if (ahead <= 2 || Math.min(r.bottom, from.bottom) - Math.max(r.top, from.top) <= 0) continue;   // same row only
      score = ahead + Math.abs(y - cy) * 2;
    } else {
      const ahead = key === 'ArrowDown' ? y - cy : cy - y;
      const side = Math.max(0, r.left - from.right, from.left - r.right);   // 0 when one is above the other
      if (ahead <= 2 || Math.min(r.bottom, from.bottom) - Math.max(r.top, from.top) > Math.min(r.height, from.height) / 2) continue;
      score = ahead + side * 2 + Math.abs(x - cx) * 0.3;
    }
    if (score < bestScore) { bestScore = score; best = el; }
  }
  return best;
}

export default function Keyboard() {
  const [help, setHelp] = useState(false);

  useEffect(() => {
    let last: { rect: DOMRect; hash: string } | null = null;   // where the focus was, for when its button goes away
    const html = document.documentElement;

    const move = (root: HTMLElement, key: string, active: HTMLElement | null): boolean => {
      const all = [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el !== active && usable(el));
      const loose = all.filter((el) => !el.closest(PINNED));
      let to: HTMLElement | undefined;
      if (active?.closest('.tabbar') && key === 'ArrowDown') {   // below the tabs: back to the top of the page
        scrollTo(0, 0);
        to = loose.find((el) => !el.closest('header')) ?? loose[0];
      } else if (active) {
        // buttons pinned to the bottom of the window come after everything else
        to = (active.closest(PINNED) ? undefined : neighbour(loose, active.getBoundingClientRect(), key))
          ?? neighbour(active.closest(PINNED) && key === 'ArrowUp' ? loose : all, active.getBoundingClientRect(), key);
      } else {
        const inView = loose.filter((el) => { const r = el.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; });
        const body = inView.filter((el) => !el.closest('header'));
        const from = last?.hash === location.hash ? last.rect : null;
        const near = (el: HTMLElement) => { const r = el.getBoundingClientRect(); return Math.hypot(r.left - from!.left, r.top - from!.top); };
        to = from ? body.sort((a, b) => near(a) - near(b))[0] : body.find((el) => el.matches(CHOICE)) ?? body[0] ?? inView[0] ?? all[0];
      }
      if (!to) return false;
      const r = to.getBoundingClientRect();
      // far away: scroll there first, so text between two buttons is not skipped
      if (r.top > innerHeight * 1.4 || r.bottom < -innerHeight * 0.4) return false;
      to.focus({ preventScroll: true });
      // at once, not smoothly: a held key would restart the animation again and again and leave the page behind
      if (!to.closest(PINNED)) to.scrollIntoView({ block: 'nearest' });
      return true;
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
      const box = dialog();
      const root = box ?? document.getElementById('root')!;
      const focused = document.activeElement as HTMLElement | null;
      const active = focused && focused !== document.body && root.contains(focused) ? focused : null;
      // once the answer is in, the text box no longer takes letters and the shortcuts work again
      const typing = !!active?.matches('input:not([type=checkbox]):not(:read-only)') && !root.querySelector('.btn.next');
      const card = !box && root.querySelector('.flashcard');   // the flashcard screen has its own Space, ← and →
      const take = () => { e.preventDefault(); e.stopPropagation(); };
      const press = (el?: HTMLElement) => { take(); if (el && !e.repeat) el.click(); };
      if (!typing && e.key !== 'Shift' && e.key !== 'Tab') html.dataset.keys = '1';

      if (e.key === 'Escape') {
        if (box) return press(box);
        const back = first(root, 'header .icon-btn:not(.placeholder):not(.keys-btn)');
        if (back) return press(back);
        if (typing) return active!.blur();
        if (location.hash.length > 2) go('/');
        return;
      }
      if (e.key.startsWith('Arrow')) {
        const sideways = e.key === 'ArrowLeft' || e.key === 'ArrowRight';
        if (sideways && (typing || card)) return;
        if (move(root, e.key, active) || box) take();
        else if (active) { take(); scrollBy({ top: e.key === 'ArrowDown' ? innerHeight * 0.4 : e.key === 'ArrowUp' ? -innerHeight * 0.4 : 0 }); }
        return;
      }
      if (typing) return;

      if (e.key === 'Enter' || e.key === ' ') {
        if (card && (e.key === ' ' || !active)) return;
        // a button that already did its job (an answer picked, a name placed) gives way to "go on"
        const next = GO_ON.map((s) => first(root, s)).find(Boolean);
        const spent = active?.matches(CHOICE) && root.querySelector('.btn.next');
        if (active && !spent) { if (e.repeat) take(); return; }
        if (next || box) press(next);
        return;
      }
      if (/^[1-9]$/.test(e.key)) {
        const choices = [...root.querySelectorAll<HTMLButtonElement>(CHOICE)];
        const list = choices.length ? choices : [...root.querySelectorAll<HTMLButtonElement>('.tabbar .tab')];
        const el = list[Number(e.key) - 1];
        if (el && !el.disabled) { press(el); if (el.matches('.pic-chip')) el.focus(); }   // next, arrows go up into the picture
        return;
      }
      if (e.key === 'Backspace') { const back = [...root.querySelectorAll<HTMLElement>('.order-line .piece')].filter(usable).at(-1); if (back) press(back); return; }
      if (e.key === '?') { take(); setHelp((h) => !h); return; }
      if (e.key === '/') { const input = first(root, '.lookup-form input'); if (input) { take(); input.focus(); } return; }
      const k = e.key.toLowerCase();
      if (k === 's') return press(first(root, SOUND) ?? [...root.querySelectorAll<HTMLElement>('.talk-row.npc .talk-bubble')].at(-1));
      if (k === 't') return press(first(root, '.word-tip > button'));
      if (k === 'b') return press(first(root, '.save-kanji button:not(.on)') ?? first(root, '.save-kanji button'));
    };
    const onFocus = (e: FocusEvent) => { if (e.target instanceof Element) last = { rect: e.target.getBoundingClientRect(), hash: location.hash }; };
    // leaving because the whole screen changed must not count for the new screen
    const onBlur = (e: FocusEvent) => { if (last?.hash === location.hash) onFocus(e); };
    const onPointer = () => { delete html.dataset.keys; };
    const onHelp = () => setHelp(true);
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('focusout', onBlur);
    window.addEventListener('focusin', onFocus);
    window.addEventListener('pointerdown', onPointer, true);
    window.addEventListener('nihongo-keys', onHelp);
    return () => {
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('focusout', onBlur);
      window.removeEventListener('focusin', onFocus);
      window.removeEventListener('pointerdown', onPointer, true);
      window.removeEventListener('nihongo-keys', onHelp);
    };
  }, []);

  if (!help) return null;
  return (
    <div className="sheet-backdrop center" onClick={() => setHelp(false)}>
      <div className="keys-card" role="dialog" aria-modal="true" aria-label="Phím tắt" onClick={(e) => e.stopPropagation()}>
        <h2>⌨️ Phím tắt</h2>
        <dl>
          {KEYS.map(([keys, what]) => <div key={what}><dt>{keys.map((k) => <kbd key={k}>{k}</kbd>)}</dt><dd>{what}</dd></div>)}
        </dl>
        <p>Viết kanji vẫn cần chuột hoặc ngón tay.</p>
        <button className="btn primary big" onClick={() => setHelp(false)}>Đã hiểu</button>
      </div>
    </div>
  );
}

const KEYS: [string[], string][] = [
  [['↑', '↓', '←', '→'], 'Di chuyển giữa các nút'],
  [['Enter'], 'Chọn, hoặc sang câu tiếp'],
  [['Esc'], 'Quay lại, đóng'],
  [['1', '–', '9'], 'Chọn đáp án; ở màn chính: đổi tab'],
  [['Space', '←', '→'], 'Thẻ từ: lật, chưa nhớ, đã nhớ'],
  [['⌫'], 'Xếp câu: bỏ mảnh cuối'],
  [['S'], 'Nghe lại'],
  [['T'], 'Giải thích và mẹo nhớ ở đáp án'],
  [['B'], 'Lưu kanji ở đáp án'],
  [['/'], 'Tra câu ở Trang chủ'],
  [['?'], 'Mở bảng này'],
];

// Opens the list of keys. Only shown where there is a mouse, so not on phones.
export function KeysButton() {
  return <button className="icon-btn keys-btn" aria-label="Phím tắt" title="Phím tắt (?)" onClick={() => window.dispatchEvent(new Event('nihongo-keys'))}>⌨️</button>;
}
