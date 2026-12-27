import { kanjiAudioId, kanjiParts, type Kanji } from '../data/kanji';
import { speakClip } from '../lib/audio';
import { kanaToRomaji } from '../lib/kanaRomaji';
import { toHira } from '../lib/kana';

const romaji = (kana: string) => kanaToRomaji(toHira(kana.replace(/[()]/g, '')));

// On/kun readings, each with romaji. The part after the bracket is written in kana: た(べる) = 食べる
function Readings({ label, list }: { label: string; list: string[] }) {
  if (!list.length) return null;
  return (
    <div className="kj-read">
      <span className="kj-read-l">{label}</span>
      <span className="kj-read-v">{list.map((r) => {
        const [head, tail] = r.replace(')', '').split('(');
        return <span key={r}><b className="jp">{head}{tail && <i>{tail}</i>}</b><small>{romaji(r)}</small></span>;
      })}</span>
    </div>
  );
}

export function KanjiReadings({ k }: { k: Kanji }) {
  if (!k.on.length && !k.kun.length) return null;
  return <div className="kj-box"><Readings label="Âm on" list={k.on} /><Readings label="Âm kun" list={k.kun} /></div>;
}

// The parts a kanji is built from, and the trick that ties them together. Kanji outside the lessons have neither.
export function KanjiParts({ k }: { k: Kanji }) {
  if (!k.parts) return null;
  const parts = kanjiParts(k);
  return (
    <section className="kj-box kj-parts">
      <h2>🧩 Các bộ tạo nên chữ</h2>
      {parts.length ? (
        <ul>
          {parts.map((p) => (
            <li key={p.c}>
              <span className="kj-part-c jp">{p.c}</span>
              <span className="kj-part-main">
                <b>{p.hv !== '—' && p.hv}{p.n > 1 && ` ×${p.n}`}{p.sound && <i>gợi âm</i>}</b>
                <small>{p.vi}</small>
              </span>
            </li>
          ))}
        </ul>
      ) : <p className="muted">Chữ này không tách thành bộ nhỏ hơn, nên nhớ cả hình chữ.</p>}
      <h2>💡 Cách nhớ</h2>
      <p className="kj-trick">{k.tip}</p>
    </section>
  );
}

export function KanjiWords({ k }: { k: Kanji }) {
  return (
    <ul className="kj-words">
      {k.words.map((w, n) => (
        <li key={w.jp}>
          <button onClick={() => speakClip(kanjiAudioId(k, n), w.kana)}>
            <span className="kj-w-jp jp">{w.jp}</span>
            <span className="kj-w-main"><b>{w.vi}</b><small><span className="jp">{w.kana}</span> · {romaji(w.kana)}</small></span>
            <span>🔊</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
