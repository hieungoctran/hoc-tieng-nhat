import { useState } from 'react';
import { sayText } from '../lib/audio';
import type { Lookup } from '../lib/jpText';

type Result = Lookup & { meaning?: string; meaningError?: string; wordMeanings: Record<string, string> };

// Home-screen box: type or paste a Japanese sentence, get its romaji, meaning and a word-by-word breakdown.
export default function JpLookup() {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState<'' | 'dict' | 'meaning'>('');
  const [error, setError] = useState('');
  const [res, setRes] = useState<Result | null>(null);

  const run = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const q = text.trim();
    if (!q || busy) return;
    if (!/[぀-ヿ一-鿿]/.test(q)) { setError('Hãy nhập chữ tiếng Nhật (hiragana, katakana hoặc kanji).'); return; }
    setError('');
    setBusy('dict');
    try {
      const { analyze, translate } = await import('../lib/jpText');
      const look = await analyze(q);
      setRes({ ...look, wordMeanings: {} });
      setBusy('meaning');
      await fetchMeaning(look, translate);
    } catch (err) {
      console.error('lookup failed', err);
      setError('Chưa tải được từ điển. Kiểm tra mạng rồi thử lại.');
    } finally {
      setBusy('');
    }
  };

  const fetchMeaning = async (look: Lookup, translate: typeof import('../lib/jpText').translate) => {
    try {
      const tr = await translate(look);
      setRes({ ...look, meaning: tr.sentence, wordMeanings: tr.words });
    } catch (err) {
      setRes({ ...look, meaningError: err instanceof Error && !/fetch|network|load/i.test(err.message) ? err.message : 'dịch vụ dịch miễn phí đang chặn hoặc mất mạng', wordMeanings: {} });
    }
  };

  const retryMeaning = async () => {
    if (!res || busy) return;
    setBusy('meaning');
    const { translate } = await import('../lib/jpText');
    await fetchMeaning(res, translate);
    setBusy('');
  };

  return (
    <section className="lookup">
      <form className="lookup-form" onSubmit={run}>
        <span className="lookup-icon">🔍</span>
        <input
          className="jp"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Nhập câu tiếng Nhật… vd: 猫が好きです"
          lang="ja"
          enterKeyHint="search"
          aria-label="Câu tiếng Nhật cần tra"
        />
        {text && <button type="button" className="lookup-clear" onClick={() => { setText(''); setRes(null); setError(''); }} aria-label="Xóa">✕</button>}
        <button className="lookup-go" disabled={!text.trim() || !!busy}>Tra</button>
      </form>

      {busy === 'dict' && <p className="lookup-note">⏳ Đang phân tích… (lần đầu tải từ điển ~17 MB, các lần sau dùng ngay, cả khi offline)</p>}
      {error && <p className="lookup-note err">{error}</p>}

      {res && (
        <div className="lookup-result">
          <button className="lookup-sentence tap-speak" onClick={() => sayText(res.text)} aria-label="Nghe câu">
            <span className="jp">{res.text}</span>
            <span className="mini-speak">🔊</span>
          </button>
          <div className="lookup-romaji">{res.romaji}</div>
          {res.reading !== res.text && <div className="lookup-reading jp">{res.reading}</div>}
          <div className="lookup-meaning">
            {busy === 'meaning' ? '⏳ Đang dịch…' : res.meaningError ? (
              <>
                ⚠️ Chưa dịch được cả câu ({res.meaningError}). Xem nghĩa từng từ bên dưới.
                <button type="button" className="btn small lookup-retry" onClick={retryMeaning}>↻ Thử lại</button>
              </>
            ) : <>Nghĩa: <b>{res.meaning}</b></>}
          </div>

          <ul className="lookup-words">
            {res.words.map((w, i) => (
              <li key={i} className={w.content ? '' : 'minor'}>
                <button className="tap-speak" onClick={() => sayText(w.surface)}>
                  <span className="lw-jp jp">{w.surface}</span>
                  {w.reading && <span className="lw-kana jp">{w.reading}</span>}
                  <span className="lw-romaji">{w.romaji}</span>
                </button>
                <span className="lw-info">
                  <small>{w.pos}{w.base !== w.surface ? ` · gốc ${w.base}` : ''}</small>
                  {(w.meaning ?? res.wordMeanings[w.base]) && <span>{w.meaning ?? res.wordMeanings[w.base]}</span>}
                </span>
              </li>
            ))}
          </ul>
          <p className="lookup-note">Romaji và tách từ tính tự động; nghĩa dịch bằng máy nên có thể chưa chuẩn.</p>
        </div>
      )}
    </section>
  );
}
