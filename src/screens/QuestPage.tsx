import { useState } from 'react';
import { QuestRow, useToday } from '../components/Quests';
import { Pack, Sticker } from '../components/Sticker';
import StickerScene from '../components/StickerScene';
import { isGold, ownedStickers, pieces, RARITY, stickerAudioId, stickerById, STICKER_SETS, STICKERS, type StickerItem } from '../data/stickers';
import { blip, fanfare, speakClip } from '../lib/audio';
import { actions, go, useStore } from '../lib/store';

const say = (x: StickerItem) => speakClip(stickerAudioId(x.id), x.kana);

// Today's quest, the packs they paid, and the sticker collection.
export default function QuestPage() {
  const s = useStore();
  const { level, tasks, done, gold, packs } = useToday();
  const owned = ownedStickers(s.stickers);
  const left = pieces(s.stickers);
  const [opening, setOpening] = useState(false);
  const [shown, setShown] = useState<StickerItem | null>(null);

  return (
    <div className="screen quests">
      <header className="topbar">
        <button className="icon-btn" onClick={() => go('/')} aria-label="Quay lại">←</button>
        <span className="topbar-title">🎒 Nhiệm vụ &amp; Sưu tập</span>
        <span className="icon-btn placeholder" />
      </header>

      {packs.length > 0 && (
        <button className="pack-open" onClick={() => setOpening(true)}>
          <Pack gold={isGold(packs[0])} />
          <span><b>Bạn có {packs.length} gói sticker</b><small>Chạm để mở</small></span>
          <span className="chev-r">›</span>
        </button>
      )}

      <section className="quest-list">
        <span className="quest-head"><b>Quest {level} hôm nay</b><span>{done}/{tasks.length}</span></span>
        {tasks.map((q) => <QuestRow key={q.kind} q={q} open />)}
        <p className="quest-note">{level > 1 && <>✓ Hôm nay đã xong {level - 1} quest. </>}Làm xong cả {tasks.length} nhiệm vụ để nhận {gold ? <><b>1 gói vàng</b> (chắc chắn có sticker hiếm trở lên)</> : <b>1 gói sticker</b>} và mở Quest {level + 1}. Quest sau khó và dài hơn quest trước, sang ngày mới bắt đầu lại từ Quest 1.</p>
      </section>

      <div className="col-head">
        <h2>Bộ sưu tập</h2>
        <span>{owned.size}/{STICKERS.length}</span>
        <span className="col-pieces">🧩 {left} mảnh</span>
      </div>
      <p className="quest-note">Mỗi chủ đề là một bức tranh, tìm đủ 8 sticker để hoàn thành. Sticker trùng đổi thành mảnh, đủ mảnh thì chạm vào hình bóng còn thiếu để ghép.</p>

      {STICKER_SETS.map((set) => {
        const have = set.items.filter((x) => owned.has(x.id)).length;
        return (
          <section key={set.id} className="col-set">
            <h3>{set.emoji} {set.title} <small className="jp">{set.jp}</small><span className={have === set.items.length ? 'full' : ''}>{have === set.items.length ? '✓ Đủ bộ' : `${have}/${set.items.length}`}</span></h3>
            <StickerScene set={set} owned={owned} onPick={(x) => { setShown(x); if (owned.has(x.id)) say(x); }} />
          </section>
        );
      })}

      {shown && <Detail x={shown} count={owned.get(shown.id) ?? 0} left={left} onClose={() => setShown(null)} />}
      {opening && <Opening onClose={() => setOpening(false)} />}
    </div>
  );
}

function Detail({ x, count, left, onClose }: { x: StickerItem; count: number; left: number; onClose: () => void }) {
  const r = RARITY[x.r];
  return (
    <div className="sheet-backdrop center" onClick={onClose}>
      <div className={`st-card r${x.r}`} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <div className="st-stage"><Sticker id={x.id} hidden={!count} /></div>
        <div className="st-rarity">{r.stars} {r.name}</div>
        {count ? (
          <>
            <button className="st-jp jp" onClick={() => say(x)}>{x.jp} <span className="mini-speak">🔊</span></button>
            <div className="st-ro">{x.jp !== x.kana && <span className="jp">{x.kana} · </span>}{x.ro}</div>
            <b className="st-vi">{x.vi}</b>
            <p>{x.story}</p>
            {count > 1 && <small className="muted">Bạn đã nhận sticker này {count} lần</small>}
          </>
        ) : (
          <>
            <b className="st-vi">Chưa tìm thấy</b>
            <p>Làm nhiệm vụ để mở gói sticker, hoặc ghép bằng {r.cost} mảnh. Bạn đang có {left} mảnh.</p>
            <button className="btn primary big" disabled={left < r.cost} onClick={() => { if (actions.craftSticker(x.id)) { fanfare(); window.setTimeout(() => say(x), 900); } }}>🧩 Ghép ({r.cost} mảnh)</button>
          </>
        )}
        <button className="btn ghost" onClick={onClose}>Đóng</button>
      </div>
    </div>
  );
}

// Opens the waiting packs one at a time.
function Opening({ onClose }: { onClose: () => void }) {
  const s = useStore();
  const { packs } = useToday();
  const [got, setGot] = useState<{ x: StickerItem; isNew: boolean } | null>(null);
  const open = () => {
    const isNewBefore = ownedStickers(s.stickers);
    const id = actions.openPack(packs[0]);
    const x = id ? stickerById(id) : undefined;
    if (!x) return;
    setGot({ x, isNew: !isNewBefore.has(x.id) });
    if (x.r > 1) fanfare(); else blip('good');
    window.setTimeout(() => say(x), x.r > 1 ? 1000 : 500);
  };
  if (!got && !packs.length) return null;
  return (
    <div className="sheet-backdrop center" onClick={onClose}>
      {!got ? (
        <div className="pack-stage" onClick={(e) => e.stopPropagation()}>
          <button className="pack-big" onClick={open} aria-label="Mở gói"><Pack gold={isGold(packs[0])} /></button>
          <b>{isGold(packs[0]) ? 'Gói vàng' : 'Gói sticker'}</b>
          <span>Chạm vào gói để mở</span>
        </div>
      ) : (
        <div key={s.stickers.opened.length} className={`st-card reveal r${got.x.r}`} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
          <div className="st-stage"><Sticker id={got.x.id} /></div>
          <div className="st-rarity">{RARITY[got.x.r].stars} {RARITY[got.x.r].name}</div>
          <button className="st-jp jp" onClick={() => say(got.x)}>{got.x.jp} <span className="mini-speak">🔊</span></button>
          <div className="st-ro">{got.x.ro}</div>
          <b className="st-vi">{got.x.vi}</b>
          <div className={`st-new ${got.isNew ? '' : 'dup'}`}>{got.isNew ? '✨ Sticker mới!' : `Đã có rồi · +${RARITY[got.x.r].dup} mảnh 🧩`}</div>
          {got.isNew && <p>{got.x.story}</p>}
          {packs.length > 0 && <button className="btn primary big" onClick={() => setGot(null)}>Mở gói tiếp ({packs.length})</button>}
          <button className={`btn ${packs.length ? 'ghost' : 'primary big'}`} onClick={onClose}>{packs.length ? 'Để sau' : 'Cất vào bộ sưu tập'}</button>
        </div>
      )}
    </div>
  );
}
