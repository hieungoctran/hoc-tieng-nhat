// Vocabulary decks. To add a topic: append a Deck below, then run `npm run audio` to make its mp3 files.
// `jp` = how the word is usually written; `kana` = its reading. `kanji` is empty for words written only in kana.

export interface Word {
  id: string;
  emoji: string;
  jp: string;
  kanji?: string;
  kana: string;
  romaji: string;
  vi: string;
}

export interface Deck {
  id: string;
  title: string;
  titleJp: string;
  emoji: string;
  color: string;
  words: Word[];
}

const w = (id: string, emoji: string, jp: string, kana: string, romaji: string, vi: string, kanji?: string): Word => ({
  id, emoji, jp, kana, romaji, vi,
  kanji: kanji ?? (/[一-龯]/.test(jp) ? jp : undefined),
});

export const DECKS: Deck[] = [
  {
    id: 'family', title: 'Gia đình', titleJp: 'かぞく', emoji: '👨‍👩‍👧', color: '#ff8a5b',
    words: [
      w('family-kazoku', '👨‍👩‍👧‍👦', '家族', 'かぞく', 'kazoku', 'gia đình'),
      w('family-otousan', '👨', 'お父さん', 'おとうさん', 'otousan', 'bố'),
      w('family-okaasan', '👩', 'お母さん', 'おかあさん', 'okaasan', 'mẹ'),
      w('family-oniisan', '👦', 'お兄さん', 'おにいさん', 'oniisan', 'anh trai'),
      w('family-oneesan', '👱‍♀️', 'お姉さん', 'おねえさん', 'oneesan', 'chị gái'),
      w('family-otouto', '🧒', '弟', 'おとうと', 'otouto', 'em trai'),
      w('family-imouto', '👧', '妹', 'いもうと', 'imouto', 'em gái'),
      w('family-ojiisan', '👴', 'おじいさん', 'おじいさん', 'ojiisan', 'ông', 'お祖父さん'),
      w('family-obaasan', '👵', 'おばあさん', 'おばあさん', 'obaasan', 'bà', 'お祖母さん'),
      w('family-akachan', '👶', '赤ちゃん', 'あかちゃん', 'akachan', 'em bé'),
      w('family-otto', '🤵', '夫', 'おっと', 'otto', 'chồng'),
      w('family-tsuma', '👰', '妻', 'つま', 'tsuma', 'vợ'),
    ],
  },
  {
    id: 'animals', title: 'Con vật', titleJp: 'どうぶつ', emoji: '🐾', color: '#3fb27f',
    words: [
      w('animals-inu', '🐕', '犬', 'いぬ', 'inu', 'con chó'),
      w('animals-neko', '🐈', '猫', 'ねこ', 'neko', 'con mèo'),
      w('animals-tori', '🐦', '鳥', 'とり', 'tori', 'con chim'),
      w('animals-sakana', '🐟', '魚', 'さかな', 'sakana', 'con cá'),
      w('animals-uma', '🐎', '馬', 'うま', 'uma', 'con ngựa'),
      w('animals-ushi', '🐄', '牛', 'うし', 'ushi', 'con bò'),
      w('animals-buta', '🐖', '豚', 'ぶた', 'buta', 'con lợn'),
      w('animals-usagi', '🐇', 'うさぎ', 'うさぎ', 'usagi', 'con thỏ', '兎'),
      w('animals-saru', '🐒', '猿', 'さる', 'saru', 'con khỉ'),
      w('animals-zou', '🐘', '象', 'ぞう', 'zou', 'con voi'),
      w('animals-kuma', '🐻', '熊', 'くま', 'kuma', 'con gấu'),
      w('animals-raion', '🦁', 'ライオン', 'ライオン', 'raion', 'sư tử'),
    ],
  },
  {
    id: 'street', title: 'Đường xá', titleJp: 'まち', emoji: '🚦', color: '#4f7cff',
    words: [
      w('street-michi', '🛣️', '道', 'みち', 'michi', 'con đường'),
      w('street-kuruma', '🚗', '車', 'くるま', 'kuruma', 'ô tô'),
      w('street-densha', '🚆', '電車', 'でんしゃ', 'densha', 'tàu điện'),
      w('street-eki', '🚉', '駅', 'えき', 'eki', 'nhà ga'),
      w('street-shingou', '🚦', '信号', 'しんごう', 'shingou', 'đèn giao thông'),
      w('street-hashi', '🌉', '橋', 'はし', 'hashi', 'cây cầu'),
      w('street-jitensha', '🚲', '自転車', 'じてんしゃ', 'jitensha', 'xe đạp'),
      w('street-basu', '🚌', 'バス', 'バス', 'basu', 'xe buýt'),
      w('street-takushii', '🚕', 'タクシー', 'タクシー', 'takushii', 'taxi'),
      w('street-hikouki', '✈️', '飛行機', 'ひこうき', 'hikouki', 'máy bay'),
      w('street-fune', '🚢', '船', 'ふね', 'fune', 'con tàu thủy'),
      w('street-chizu', '🗺️', '地図', 'ちず', 'chizu', 'bản đồ'),
    ],
  },
  {
    id: 'food', title: 'Đồ ăn', titleJp: 'たべもの', emoji: '🍙', color: '#f2b33d',
    words: [
      w('food-gohan', '🍚', 'ご飯', 'ごはん', 'gohan', 'cơm'),
      w('food-pan', '🍞', 'パン', 'パン', 'pan', 'bánh mì'),
      w('food-tamago', '🥚', '卵', 'たまご', 'tamago', 'quả trứng'),
      w('food-niku', '🥩', '肉', 'にく', 'niku', 'thịt'),
      w('food-sushi', '🍣', '寿司', 'すし', 'sushi', 'sushi'),
      w('food-raamen', '🍜', 'ラーメン', 'ラーメン', 'raamen', 'mì ramen'),
      w('food-ringo', '🍎', 'りんご', 'りんご', 'ringo', 'quả táo', '林檎'),
      w('food-mizu', '💧', '水', 'みず', 'mizu', 'nước'),
      w('food-ocha', '🍵', 'お茶', 'おちゃ', 'ocha', 'trà'),
      w('food-gyuunyuu', '🥛', '牛乳', 'ぎゅうにゅう', 'gyuunyuu', 'sữa bò'),
      w('food-yasai', '🥬', '野菜', 'やさい', 'yasai', 'rau'),
      w('food-keeki', '🍰', 'ケーキ', 'ケーキ', 'keeki', 'bánh ngọt'),
    ],
  },
  {
    id: 'colors', title: 'Màu sắc', titleJp: 'いろ', emoji: '🎨', color: '#b45cf0',
    words: [
      w('colors-aka', '🔴', '赤', 'あか', 'aka', 'màu đỏ'),
      w('colors-ao', '🔵', '青', 'あお', 'ao', 'màu xanh dương'),
      w('colors-kiiro', '🟡', '黄色', 'きいろ', 'kiiro', 'màu vàng'),
      w('colors-midori', '🟢', '緑', 'みどり', 'midori', 'màu xanh lá'),
      w('colors-shiro', '⚪', '白', 'しろ', 'shiro', 'màu trắng'),
      w('colors-kuro', '⚫', '黒', 'くろ', 'kuro', 'màu đen'),
      w('colors-chairo', '🟤', '茶色', 'ちゃいろ', 'chairo', 'màu nâu'),
      w('colors-murasaki', '🟣', '紫', 'むらさき', 'murasaki', 'màu tím'),
      w('colors-pinku', '🩷', 'ピンク', 'ピンク', 'pinku', 'màu hồng'),
      w('colors-orenji', '🟠', 'オレンジ', 'オレンジ', 'orenji', 'màu cam'),
      w('colors-haiiro', '🩶', '灰色', 'はいいろ', 'haiiro', 'màu xám'),
      w('colors-kiniro', '🥇', '金色', 'きんいろ', 'kiniro', 'màu vàng kim'),
    ],
  },
  {
    id: 'body', title: 'Cơ thể', titleJp: 'からだ', emoji: '🖐️', color: '#ef5a7a',
    words: [
      w('body-kao', '🙂', '顔', 'かお', 'kao', 'khuôn mặt'),
      w('body-me', '👁️', '目', 'め', 'me', 'mắt'),
      w('body-mimi', '👂', '耳', 'みみ', 'mimi', 'tai'),
      w('body-hana', '👃', '鼻', 'はな', 'hana', 'mũi'),
      w('body-kuchi', '👄', '口', 'くち', 'kuchi', 'miệng'),
      w('body-ha', '🦷', '歯', 'は', 'ha', 'răng'),
      w('body-shita', '👅', '舌', 'した', 'shita', 'lưỡi'),
      w('body-te', '✋', '手', 'て', 'te', 'bàn tay'),
      w('body-ude', '💪', '腕', 'うで', 'ude', 'cánh tay'),
      w('body-ashi', '🦶', '足', 'あし', 'ashi', 'bàn chân'),
      w('body-kami', '💇', '髪', 'かみ', 'kami', 'tóc'),
      w('body-shinzou', '🫀', '心臓', 'しんぞう', 'shinzou', 'tim'),
    ],
  },
];

export const deckById = (id: string) => DECKS.find((d) => d.id === id);
