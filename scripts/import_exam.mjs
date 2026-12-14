// Build src/data/exam.json (JLPT N5/N4 lessons) from scripts/exam-source/data-n5.js and data-n4.js.
// Source rows: "written|kana reading|Vietnamese meaning|Hán Việt (optional)", grouped by category.
// Each category is split into lessons of at most MAX words; romaji is generated from the kana.
// Usage: node scripts/import_exam.mjs   (then run gen_audio.py for the mp3 files)
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = fileURLToPath(new URL('..', import.meta.url));
const MAX = 20;

const ctx = { window: {} };
for (const f of ['data-n5.js', 'data-n4.js']) vm.runInNewContext(readFileSync(`${root}scripts/exam-source/${f}`, 'utf8'), ctx);

const EMOJI = {
  'Chào hỏi & Câu thường dùng': '👋', 'Số đếm': '🔢', 'Thời gian': '⏰', 'Gia đình & Con người': '👨‍👩‍👧',
  'Đồ ăn & Thức uống': '🍱', 'Động vật & Thiên nhiên': '🌿', 'Địa điểm': '📍', 'Phương hướng & Vị trí': '🧭',
  'Đồ vật': '🎒', 'Phương tiện & Giao thông': '🚃', 'Cơ thể': '🖐️', 'Động từ': '🏃', 'Tính từ -い': '🎨',
  'Tính từ -な': '✨', 'Trạng từ & Từ nối': '🔗', 'Động từ nhóm 1 & 2': '🏃', 'Tính từ N4': '🎨',
  'Danh từ đời sống': '🏠', 'Sức khoẻ & Cơ thể': '💊', 'Ăn uống & Mua sắm': '🛒', 'Giao thông & Nơi chốn': '🚉',
  'Thời gian & Số lượng': '⏳', 'Mẫu câu & Cách nói hay dùng': '💬',
};

// ---------- kana -> Hepburn romaji ----------
const toHira = (s) => s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
const BASE = {
  あ: 'a', い: 'i', う: 'u', え: 'e', お: 'o', か: 'ka', き: 'ki', く: 'ku', け: 'ke', こ: 'ko',
  さ: 'sa', し: 'shi', す: 'su', せ: 'se', そ: 'so', た: 'ta', ち: 'chi', つ: 'tsu', て: 'te', と: 'to',
  な: 'na', に: 'ni', ぬ: 'nu', ね: 'ne', の: 'no', は: 'ha', ひ: 'hi', ふ: 'fu', へ: 'he', ほ: 'ho',
  ま: 'ma', み: 'mi', む: 'mu', め: 'me', も: 'mo', や: 'ya', ゆ: 'yu', よ: 'yo',
  ら: 'ra', り: 'ri', る: 'ru', れ: 're', ろ: 'ro', わ: 'wa', を: 'o', ん: 'n',
  が: 'ga', ぎ: 'gi', ぐ: 'gu', げ: 'ge', ご: 'go', ざ: 'za', じ: 'ji', ず: 'zu', ぜ: 'ze', ぞ: 'zo',
  だ: 'da', ぢ: 'ji', づ: 'zu', で: 'de', ど: 'do', ば: 'ba', び: 'bi', ぶ: 'bu', べ: 'be', ぼ: 'bo',
  ぱ: 'pa', ぴ: 'pi', ぷ: 'pu', ぺ: 'pe', ぽ: 'po', ゔ: 'vu',
  ぁ: 'a', ぃ: 'i', ぅ: 'u', ぇ: 'e', ぉ: 'o',
};
const YOON = { ゃ: 'a', ゅ: 'u', ょ: 'o' };
function romaji(kana) {
  const s = toHira(kana);
  let out = '';
  for (let i = 0; i < s.length; i++) {
    const c = s[i], next = s[i + 1];
    if (c === 'っ') { const r = romajiAt(s, i + 1); if (r) out += r[0] === 'c' ? 't' : r[0]; continue; }
    if (c === 'ー') { const m = out.match(/[aiueo]$/); if (m) out += m[0]; continue; }
    if (c === 'ん') { out += /[aiueoy]/.test(romajiAt(s, i + 1)[0] ?? '') ? "n'" : 'n'; continue; }
    if (next && YOON[next] && BASE[c]) {
      const b = BASE[c];
      out += (/^(shi|chi|ji)$/.test(b) ? b.slice(0, -1) : b.slice(0, -1) + 'y') + YOON[next];
      i++; continue;
    }
    if (next && /[ぁぃぅぇぉ]/.test(next) && BASE[c]) { out += BASE[c].slice(0, -1) + BASE[next]; i++; continue; } // ティ, ファ
    if (BASE[c]) out += BASE[c];
    else if (c === ' ' || c === '・') out += ' ';
    else if (/[、。？！～〜]/.test(c)) { /* drop punctuation */ }
    else out += c;
  }
  return out.replace(/\s+/g, ' ').trim();
}
function romajiAt(s, i) {
  const c = s[i]; if (!c) return '';
  if (s[i + 1] && YOON[s[i + 1]] && BASE[c]) return BASE[c];
  return BASE[c] ?? '';
}

// ---------- build lessons ----------
const out = [];
for (const level of ['n5', 'n4']) {
  let n = 0, lessonNo = 0;
  const lessons = [];
  for (const [group, rows] of Object.entries(ctx.window.DECKS[level])) {
    const parts = Math.ceil(rows.length / MAX), size = Math.ceil(rows.length / parts);
    for (let p = 0; p < parts; p++) {
      lessonNo++;
      const words = rows.slice(p * size, (p + 1) * size).map((row) => {
        const [jp, kana, vi, hanviet] = row.split('|').map((x) => x?.trim());
        n++;
        return {
          id: `${level}-${String(n).padStart(3, '0')}`, jp, kana, vi, romaji: romaji(kana),
          ...(/[一-龯]/.test(jp) ? { kanji: jp } : {}), ...(hanviet ? { hanviet } : {}),
        };
      });
      lessons.push({
        id: `${level}-l${String(lessonNo).padStart(2, '0')}`, level, group,
        title: parts > 1 ? `${group} ${p + 1}/${parts}` : group,
        emoji: EMOJI[group] ?? '📘', words,
      });
    }
  }
  out.push(...lessons);
  console.log(level, lessons.length, 'lessons', n, 'words');
}
writeFileSync(`${root}src/data/exam.json`, JSON.stringify(out, null, 1) + '\n');
