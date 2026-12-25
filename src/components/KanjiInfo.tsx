import { kanjiAudioId, type Kanji } from '../data/kanji';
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
