// Questions for the reflex drill: hear or read a short Japanese question, then type the answer in romaji.
// `cue` (Vietnamese) says which answer to give, so every question has one right answer.
// In `answers`, a part in brackets may be left out; the first entry is the one shown as the model answer.
// `jp`/`ansJp` are written in kana or easy kanji. Audio: public/audio/rf-<id>.mp3 (scripts/gen_audio.py).
export interface ReflexQ { id: string; jp: string; romaji: string; vi: string; emoji: string; cue: string; ansJp: string; answers: string[] }

const q = (id: string, emoji: string, jp: string, romaji: string, vi: string, cue: string, ansJp: string, ...answers: string[]): ReflexQ =>
  ({ id, emoji, jp, romaji, vi, cue, ansJp, answers });

export const REFLEX_QUESTIONS: ReflexQ[] = [
  q('genki', '😊', 'お元気ですか？', 'O-genki desu ka?', 'Bạn khoẻ không?', 'Vâng, khoẻ', 'はい、元気です。', '(hai) genki desu', 'hai (okagesama de) genki desu'),
  q('nihonjin', '🇻🇳', '日本人ですか？', 'Nihonjin desu ka?', 'Bạn là người Nhật à?', 'Không, người Việt Nam', 'いいえ、ベトナム人です。', '(iie) (watashi wa) betonamujin desu', 'iie betonamujin'),
  q('kuni', '🇻🇳', 'お国はどちらですか？', 'O-kuni wa dochira desu ka?', 'Bạn là người nước nào?', 'Việt Nam', 'ベトナムです。', '(kuni wa) betonamu (desu)', 'betonamu kara kimashita'),
  q('gakusei', '🎓', '学生ですか？', 'Gakusei desu ka?', 'Bạn là học sinh à?', 'Vâng, là học sinh', 'はい、学生です。', '(hai) gakusei desu', 'hai sou desu'),
  q('shigoto', '👩‍🏫', 'お仕事は何ですか？', 'O-shigoto wa nan desu ka?', 'Bạn làm nghề gì?', 'Giáo viên', '教師です。', '(shigoto wa) kyoushi (desu)', '(shigoto wa) sensei (desu)'),
  q('ringo', '🍎', 'これは何ですか？', 'Kore wa nan desu ka?', 'Đây là cái gì?', 'Quả táo', 'りんごです。', '(sore wa) ringo (desu)', 'kore wa ringo desu'),
  q('hon', '📖', 'それは何ですか？', 'Sore wa nan desu ka?', 'Đó là cái gì?', 'Quyển sách', '本です。', '(kore wa) hon (desu)', 'sore wa hon desu'),
  q('neko', '🐈', 'これは犬ですか？', 'Kore wa inu desu ka?', 'Đây là con chó à?', 'Không, con mèo', 'いいえ、猫です。', '(iie) neko desu', 'iie (sore wa) neko desu', 'iie neko'),
  q('nanji', '🕒', '今、何時ですか？', 'Ima, nanji desu ka?', 'Bây giờ là mấy giờ?', '3 giờ', '三時です。', '(ima) sanji (desu)'),
  q('okiru', '⏰', '何時に起きますか？', 'Nanji ni okimasu ka?', 'Bạn dậy lúc mấy giờ?', '6 giờ', '六時に起きます。', 'rokuji ni okimasu', 'rokuji (desu)', 'rokuji ni'),
  q('neru', '🌙', '何時に寝ますか？', 'Nanji ni nemasu ka?', 'Bạn ngủ lúc mấy giờ?', '10 giờ', '十時に寝ます。', 'juuji ni nemasu', 'juuji (desu)', 'juuji ni'),
  q('youbi', '📅', '今日は何曜日ですか？', 'Kyou wa nan-youbi desu ka?', 'Hôm nay là thứ mấy?', 'Thứ hai', '月曜日です。', '(kyou wa) getsuyoubi (desu)'),
  q('ashita', '📆', '明日は何曜日ですか？', 'Ashita wa nan-youbi desu ka?', 'Ngày mai là thứ mấy?', 'Chủ nhật', '日曜日です。', '(ashita wa) nichiyoubi (desu)'),
  q('tenki', '☀️', '今日の天気はどうですか？', 'Kyou no tenki wa dou desu ka?', 'Thời tiết hôm nay thế nào?', 'Trời nắng', '晴れです。', '(kyou wa) hare (desu)', '(kyou no tenki wa) hare desu', 'ii tenki desu'),
  q('atsui', '🥵', '暑いですか？', 'Atsui desu ka?', 'Bạn có nóng không?', 'Vâng, nóng', 'はい、暑いです。', '(hai) atsui desu', 'hai atsui'),
  q('samui', '🙅', '寒いですか？', 'Samui desu ka?', 'Bạn có lạnh không?', 'Không, không lạnh', 'いいえ、寒くないです。', '(iie) samukunai desu', '(iie) samuku arimasen', 'iie samukunai'),
  q('ikura', '💴', 'これはいくらですか？', 'Kore wa ikura desu ka?', 'Cái này bao nhiêu tiền?', '100 yên', '百円です。', '(sore wa) hyakuen (desu)', 'kore wa hyakuen desu'),
  q('nansai', '🎂', '何歳ですか？', 'Nansai desu ka?', 'Bạn bao nhiêu tuổi?', '20 tuổi', '二十歳です。', 'hatachi (desu)', 'nijussai (desu)', 'nijuusai (desu)'),
  q('kazoku', '👨‍👩‍👧‍👦', '何人家族ですか？', 'Nannin kazoku desu ka?', 'Nhà bạn có mấy người?', '4 người', '四人です。', 'yonin (desu)', 'yonin kazoku desu'),
  q('doko', '🏠', '今、どこにいますか？', 'Ima, doko ni imasu ka?', 'Bây giờ bạn ở đâu?', 'Ở nhà', '家にいます。', '(ima) ie ni imasu', '(ima) uchi ni imasu', 'ie (desu)', 'uchi (desu)'),
  q('iku', '🏫', 'どこへ行きますか？', 'Doko e ikimasu ka?', 'Bạn đi đâu đấy?', 'Đến trường', '学校へ行きます。', 'gakkou e ikimasu', 'gakkou ni ikimasu', 'gakkou (desu)', 'gakkou he ikimasu'),
  q('nande', '🚃', '何で行きますか？', 'Nan de ikimasu ka?', 'Bạn đi bằng gì?', 'Bằng tàu điện', '電車で行きます。', 'densha de ikimasu', 'densha (desu)', 'densha de'),
  q('nomu', '🍵', '何を飲みますか？', 'Nani o nomimasu ka?', 'Bạn uống gì?', 'Trà', 'お茶を飲みます。', '(o)cha o nomimasu', '(o)cha (desu)', '(o)cha ni shimasu'),
  q('taberu', '🍞', '朝ごはんは何を食べますか？', 'Asagohan wa nani o tabemasu ka?', 'Bữa sáng bạn ăn gì?', 'Bánh mì', 'パンを食べます。', 'pan o tabemasu', 'pan (desu)'),
  q('sushi', '🍣', '寿司が好きですか？', 'Sushi ga suki desu ka?', 'Bạn có thích sushi không?', 'Vâng, thích', 'はい、好きです。', '(hai) (sushi ga) suki desu', '(hai) daisuki desu', 'hai suki'),
  q('oishii', '😋', 'おいしいですか？', 'Oishii desu ka?', 'Có ngon không?', 'Vâng, ngon', 'はい、おいしいです。', '(hai) (totemo) oishii desu', 'hai oishii'),
  q('jikan', '🙅', '今日、時間がありますか？', 'Kyou, jikan ga arimasu ka?', 'Hôm nay bạn có thời gian không?', 'Không có', 'いいえ、ありません。', '(iie) (jikan ga) arimasen', '(iie) (jikan ga) nai desu'),
  q('kyoudai', '👧', '兄弟がいますか？', 'Kyoudai ga imasu ka?', 'Bạn có anh chị em không?', 'Vâng, có', 'はい、います。', '(hai) (kyoudai ga) imasu'),
  q('wakaru', '👌', 'わかりましたか？', 'Wakarimashita ka?', 'Bạn hiểu chưa?', 'Vâng, hiểu rồi', 'はい、わかりました。', '(hai) wakarimashita'),
  q('eigo', '🙅', '英語がわかりますか？', 'Eigo ga wakarimasu ka?', 'Bạn có hiểu tiếng Anh không?', 'Không hiểu', 'いいえ、わかりません。', '(iie) (eigo ga) wakarimasen', '(iie) (eigo wa) wakarimasen'),
  q('kinou', '🎬', '昨日、何をしましたか？', 'Kinou, nani o shimashita ka?', 'Hôm qua bạn đã làm gì?', 'Xem phim', '映画を見ました。', '(kinou) eiga o mimashita'),
  q('iro', '🔵', '何色が好きですか？', 'Naniiro ga suki desu ka?', 'Bạn thích màu gì?', 'Màu xanh dương', '青が好きです。', 'ao ga suki desu', 'ao (desu)'),
];

// '(hai) genki desu' -> 'hai genki desu', 'genki desu'
export function expand(a: string): string[] {
  const m = /\(([^)]*)\)/.exec(a);
  if (!m) return [a];
  const [before, after] = [a.slice(0, m.index), a.slice(m.index + m[0].length)];
  return [...expand(before + m[1] + after), ...expand(before + after)];
}
export const acceptedAnswers = (x: ReflexQ) => x.answers.flatMap(expand);
// The model answer matches `ansJp`: it keeps hai/iie, desu and the polite o-, and drops the other optional parts.
export const modelAnswer = (x: ReflexQ) =>
  x.answers[0].replace(/\(([^)]*)\)/g, (_, part: string) => (['hai', 'iie', 'desu', 'o'].includes(part) ? part : '')).replace(/\s+/g, ' ').trim();

// Half of an answer: the first half of every word, the rest as dots, so no word is ever given away whole.
// 'neko' -> 'ne··', 'hon desu' -> 'h·· de··'
export const canHint = (romaji: string) => /[a-z]{2}/i.test(romaji);
export const halfHint = (romaji: string) =>
  romaji.replace(/[a-z]+/gi, (w) => w.slice(0, Math.floor(w.length / 2)).padEnd(w.length, '·'));

// ---------- modes and speeds ----------
export type ReflexMode = 'mix' | 'topic' | 'n5' | 'n4' | 'question';
export const REFLEX_MODES: { id: ReflexMode; emoji: string; title: string; vi: string }[] = [
  { id: 'mix', emoji: '🎲', title: 'Trộn ngẫu nhiên', vi: 'Từ chủ đề, N5, N4 và câu hỏi, đổi liên tục' },
  { id: 'topic', emoji: '🍙', title: 'Từ vựng chủ đề', vi: 'Nhìn hình và nghĩa, gõ từ tiếng Nhật' },
  { id: 'n5', emoji: '🌱', title: 'Từ vựng N5', vi: 'Nhìn nghĩa, gõ từ tiếng Nhật' },
  { id: 'n4', emoji: '🌿', title: 'Từ vựng N4', vi: 'Nhìn nghĩa, gõ từ tiếng Nhật' },
  { id: 'question', emoji: '💬', title: 'Trả lời câu hỏi', vi: 'Nghe câu hỏi, gõ câu trả lời theo gợi ý' },
];
export const reflexModeById = (id: string) => REFLEX_MODES.find((m) => m.id === id);
export const reflexKey = (mode: ReflexMode) => `reflex:${mode}`;   // best % of a round, in the store's bestQuiz
export const reflexAudioId = (id: string) => `rf-${id}`;

export type ReflexSpeed = 'slow' | 'normal' | 'fast';
// seconds per word / per question
export const REFLEX_SPEEDS: { id: ReflexSpeed; name: string; word: number; question: number }[] = [
  { id: 'slow', name: 'Chậm', word: 15, question: 25 },
  { id: 'normal', name: 'Vừa', word: 10, question: 17 },
  { id: 'fast', name: 'Nhanh', word: 6, question: 11 },
];
export const REFLEX_COUNT = 10;
