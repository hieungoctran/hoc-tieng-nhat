// Vocabulary decks. To add a topic: append a Deck below, then run `npm run audio` to make its mp3 files.
// `jp` = how the word is usually written; `kana` = its reading. `kanji` is empty for words written only in kana.

import EXAM from './exam.json';

export interface Word {
  id: string;
  emoji: string;        // '' for JLPT lesson words, which have no picture
  hanviet?: string;
  jp: string;
  kanji?: string;
  kana: string;
  romaji: string;
  vi: string;
}

export type ExamLevel = 'n5' | 'n4';

export interface Deck {
  id: string;
  title: string;
  titleJp: string;
  emoji: string;
  color: string;
  words: Word[];
  level?: ExamLevel;   // set on JLPT lessons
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
      w('colors-kiiro', '🟡', '黄色', 'きいろ', 'ki iro', 'màu vàng'),
      w('colors-midori', '🟢', '緑', 'みどり', 'midori', 'màu xanh lá'),
      w('colors-shiro', '⚪', '白', 'しろ', 'shiro', 'màu trắng'),
      w('colors-kuro', '⚫', '黒', 'くろ', 'kuro', 'màu đen'),
      w('colors-chairo', '🟤', '茶色', 'ちゃいろ', 'cha iro', 'màu nâu'),
      w('colors-murasaki', '🟣', '紫', 'むらさき', 'murasaki', 'màu tím'),
      w('colors-pinku', '🩷', 'ピンク', 'ピンク', 'pinku', 'màu hồng'),
      w('colors-orenji', '🟠', 'オレンジ', 'オレンジ', 'orenji', 'màu cam'),
      w('colors-haiiro', '🩶', '灰色', 'はいいろ', 'hai iro', 'màu xám'),
      w('colors-kiniro', '🥇', '金色', 'きんいろ', 'kin iro', 'màu vàng kim'),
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
  {
    id: 'numbers', title: 'Số đếm', titleJp: 'かず', emoji: '🔢', color: '#14b8a6',
    words: [
      w('numbers-rei', '0️⃣', '零', 'れい', 'rei', 'số 0'),
      w('numbers-ichi', '1️⃣', '一', 'いち', 'ichi', 'số 1'),
      w('numbers-ni', '2️⃣', '二', 'に', 'ni', 'số 2'),
      w('numbers-san', '3️⃣', '三', 'さん', 'san', 'số 3'),
      w('numbers-yon', '4️⃣', '四', 'よん', 'yon', 'số 4'),
      w('numbers-go', '5️⃣', '五', 'ご', 'go', 'số 5'),
      w('numbers-roku', '6️⃣', '六', 'ろく', 'roku', 'số 6'),
      w('numbers-nana', '7️⃣', '七', 'なな', 'nana', 'số 7'),
      w('numbers-hachi', '8️⃣', '八', 'はち', 'hachi', 'số 8'),
      w('numbers-kyuu', '9️⃣', '九', 'きゅう', 'kyuu', 'số 9'),
      w('numbers-juu', '🔟', '十', 'じゅう', 'juu', 'số 10'),
      w('numbers-hyaku', '💯', '百', 'ひゃく', 'hyaku', 'số 100'),
    ],
  },
  {
    id: 'time', title: 'Thời gian', titleJp: 'じかん', emoji: '🕰️', color: '#5b6b8c',
    words: [
      w('time-tokei', '⏰', '時計', 'とけい', 'tokei', 'đồng hồ'),
      w('time-jikan', '⏳', '時間', 'じかん', 'jikan', 'thời gian'),
      w('time-asa', '🌅', '朝', 'あさ', 'asa', 'buổi sáng'),
      w('time-hiru', '☀️', '昼', 'ひる', 'hiru', 'buổi trưa'),
      w('time-yoru', '🌙', '夜', 'よる', 'yoru', 'buổi tối'),
      w('time-kinou', '⏮️', '昨日', 'きのう', 'kinou', 'hôm qua'),
      w('time-kyou', '📅', '今日', 'きょう', 'kyou', 'hôm nay'),
      w('time-ashita', '⏭️', '明日', 'あした', 'ashita', 'ngày mai'),
      w('time-haru', '🌸', '春', 'はる', 'haru', 'mùa xuân'),
      w('time-natsu', '🌻', '夏', 'なつ', 'natsu', 'mùa hè'),
      w('time-aki', '🍁', '秋', 'あき', 'aki', 'mùa thu'),
      w('time-fuyu', '⛄', '冬', 'ふゆ', 'fuyu', 'mùa đông'),
    ],
  },
  {
    id: 'clothes', title: 'Quần áo', titleJp: 'ふく', emoji: '👕', color: '#0ea5e9',
    words: [
      w('clothes-fuku', '👚', '服', 'ふく', 'fuku', 'quần áo'),
      w('clothes-shatsu', '👕', 'シャツ', 'シャツ', 'shatsu', 'áo sơ mi'),
      w('clothes-zubon', '👖', 'ズボン', 'ズボン', 'zubon', 'quần dài'),
      w('clothes-wanpiisu', '👗', 'ワンピース', 'ワンピース', 'wanpiisu', 'váy liền'),
      w('clothes-kooto', '🧥', 'コート', 'コート', 'kooto', 'áo khoác'),
      w('clothes-kimono', '👘', '着物', 'きもの', 'ki mono', 'kimono'),
      w('clothes-kutsu', '👟', '靴', 'くつ', 'kutsu', 'giày'),
      w('clothes-kutsushita', '🧦', '靴下', 'くつした', 'kutsu shita', 'tất'),
      w('clothes-boushi', '🧢', '帽子', 'ぼうし', 'boushi', 'mũ'),
      w('clothes-megane', '👓', '眼鏡', 'めがね', 'megane', 'kính mắt'),
      w('clothes-tebukuro', '🧤', '手袋', 'てぶくろ', 'te bukuro', 'găng tay'),
      w('clothes-mafuraa', '🧣', 'マフラー', 'マフラー', 'mafuraa', 'khăn quàng cổ'),
    ],
  },
  {
    id: 'school', title: 'Trường học', titleJp: 'がっこう', emoji: '🏫', color: '#c2410c',
    words: [
      w('school-gakkou', '🏫', '学校', 'がっこう', 'gakkou', 'trường học'),
      w('school-sensei', '🧑‍🏫', '先生', 'せんせい', 'sensei', 'giáo viên'),
      w('school-gakusei', '🧑‍🎓', '学生', 'がくせい', 'gakusei', 'học sinh, sinh viên'),
      w('school-hon', '📕', '本', 'ほん', 'hon', 'quyển sách'),
      w('school-nooto', '📓', 'ノート', 'ノート', 'nooto', 'quyển vở'),
      w('school-enpitsu', '✏️', '鉛筆', 'えんぴつ', 'enpitsu', 'bút chì'),
      w('school-pen', '🖊️', 'ペン', 'ペン', 'pen', 'bút bi'),
      w('school-isu', '🪑', '椅子', 'いす', 'isu', 'cái ghế'),
      w('school-jisho', '📖', '辞書', 'じしょ', 'jisho', 'từ điển'),
      w('school-shukudai', '📝', '宿題', 'しゅくだい', 'shukudai', 'bài tập về nhà'),
      w('school-shiken', '📋', '試験', 'しけん', 'shiken', 'kỳ thi'),
      w('school-toshokan', '📚', '図書館', 'としょかん', 'toshokan', 'thư viện'),
    ],
  },
  {
    id: 'jobs', title: 'Nghề nghiệp', titleJp: 'しごと', emoji: '💼', color: '#7c3aed',
    words: [
      w('jobs-shigoto', '💼', '仕事', 'しごと', 'shigoto', 'công việc'),
      w('jobs-isha', '🧑‍⚕️', '医者', 'いしゃ', 'isha', 'bác sĩ'),
      w('jobs-kangoshi', '👩‍⚕️', '看護師', 'かんごし', 'kangoshi', 'y tá'),
      w('jobs-keisatsukan', '👮', '警察官', 'けいさつかん', 'keisatsu kan', 'cảnh sát'),
      w('jobs-shouboushi', '🧑‍🚒', '消防士', 'しょうぼうし', 'shoubou shi', 'lính cứu hỏa'),
      w('jobs-ryourinin', '🧑‍🍳', '料理人', 'りょうりにん', 'ryouri nin', 'đầu bếp'),
      w('jobs-kashu', '🧑‍🎤', '歌手', 'かしゅ', 'kashu', 'ca sĩ'),
      w('jobs-nouka', '🧑‍🌾', '農家', 'のうか', 'nouka', 'nông dân'),
      w('jobs-kaishain', '🧑‍💼', '会社員', 'かいしゃいん', 'kaisha in', 'nhân viên công ty'),
      w('jobs-pairotto', '🧑‍✈️', 'パイロット', 'パイロット', 'pairotto', 'phi công'),
      w('jobs-gaka', '🧑‍🎨', '画家', 'がか', 'gaka', 'họa sĩ'),
      w('jobs-enjinia', '🧑‍💻', 'エンジニア', 'エンジニア', 'enjinia', 'kỹ sư'),
    ],
  },
  {
    id: 'weather', title: 'Thời tiết', titleJp: 'てんき', emoji: '🌦️', color: '#0891b2',
    words: [
      w('weather-tenki', '🌤️', '天気', 'てんき', 'tenki', 'thời tiết'),
      w('weather-hare', '☀️', '晴れ', 'はれ', 'hare', 'trời nắng'),
      w('weather-kumori', '☁️', '曇り', 'くもり', 'kumori', 'trời nhiều mây'),
      w('weather-ame', '🌧️', '雨', 'あめ', 'ame', 'mưa'),
      w('weather-yuki', '❄️', '雪', 'ゆき', 'yuki', 'tuyết'),
      w('weather-kaze', '🌬️', '風', 'かぜ', 'kaze', 'gió'),
      w('weather-kaminari', '⚡', '雷', 'かみなり', 'kaminari', 'sấm sét'),
      w('weather-taifuu', '🌀', '台風', 'たいふう', 'taifuu', 'bão'),
      w('weather-niji', '🌈', '虹', 'にじ', 'niji', 'cầu vồng'),
      w('weather-kasa', '☂️', '傘', 'かさ', 'kasa', 'cái ô'),
      w('weather-atsui', '🥵', '暑い', 'あつい', 'atsui', 'nóng'),
      w('weather-samui', '🥶', '寒い', 'さむい', 'samui', 'lạnh'),
    ],
  },
  {
    id: 'house', title: 'Nhà cửa', titleJp: 'いえ', emoji: '🏠', color: '#b45309',
    words: [
      w('house-ie', '🏠', '家', 'いえ', 'ie', 'ngôi nhà'),
      w('house-heya', '🛋️', '部屋', 'へや', 'heya', 'căn phòng'),
      w('house-daidokoro', '🍳', '台所', 'だいどころ', 'dai dokoro', 'nhà bếp'),
      w('house-ofuro', '🛁', 'お風呂', 'おふろ', 'ofuro', 'bồn tắm'),
      w('house-toire', '🚽', 'トイレ', 'トイレ', 'toire', 'nhà vệ sinh'),
      w('house-beddo', '🛏️', 'ベッド', 'ベッド', 'beddo', 'cái giường'),
      w('house-mado', '🪟', '窓', 'まど', 'mado', 'cửa sổ'),
      w('house-doa', '🚪', 'ドア', 'ドア', 'doa', 'cửa ra vào'),
      w('house-terebi', '📺', 'テレビ', 'テレビ', 'terebi', 'tivi'),
      w('house-reizouko', '🧊', '冷蔵庫', 'れいぞうこ', 'reizou ko', 'tủ lạnh'),
      w('house-kagi', '🔑', '鍵', 'かぎ', 'kagi', 'chìa khóa'),
      w('house-niwa', '🏡', '庭', 'にわ', 'niwa', 'khu vườn'),
    ],
  },
  {
    id: 'sports', title: 'Thể thao', titleJp: 'スポーツ', emoji: '⚽', color: '#65a30d',
    words: [
      w('sports-supootsu', '🏅', 'スポーツ', 'スポーツ', 'supootsu', 'thể thao'),
      w('sports-sakkaa', '⚽', 'サッカー', 'サッカー', 'sakkaa', 'bóng đá'),
      w('sports-yakyuu', '⚾', '野球', 'やきゅう', 'yakyuu', 'bóng chày'),
      w('sports-tenisu', '🎾', 'テニス', 'テニス', 'tenisu', 'quần vợt'),
      w('sports-suiei', '🏊', '水泳', 'すいえい', 'suiei', 'bơi lội'),
      w('sports-basukettobooru', '🏀', 'バスケットボール', 'バスケットボール', 'basuketto booru', 'bóng rổ'),
      w('sports-bareebooru', '🏐', 'バレーボール', 'バレーボール', 'baree booru', 'bóng chuyền'),
      w('sports-takkyuu', '🏓', '卓球', 'たっきゅう', 'takkyuu', 'bóng bàn'),
      w('sports-juudou', '🥋', '柔道', 'じゅうどう', 'juudou', 'judo'),
      w('sports-sumou', '🤼', '相撲', 'すもう', 'sumou', 'sumo'),
      w('sports-sukii', '⛷️', 'スキー', 'スキー', 'sukii', 'trượt tuyết'),
      w('sports-marason', '🏃', 'マラソン', 'マラソン', 'marason', 'chạy marathon'),
    ],
  },
  {
    id: 'emotions', title: 'Cảm xúc', titleJp: 'きもち', emoji: '😊', color: '#d946ef',
    words: [
      w('emotions-ureshii', '😄', '嬉しい', 'うれしい', 'ureshii', 'vui mừng'),
      w('emotions-tanoshii', '🥳', '楽しい', 'たのしい', 'tanoshii', 'vui vẻ, thú vị'),
      w('emotions-kanashii', '😢', '悲しい', 'かなしい', 'kanashii', 'buồn'),
      w('emotions-ikari', '😠', '怒り', 'いかり', 'ikari', 'cơn giận'),
      w('emotions-kowai', '😱', '怖い', 'こわい', 'kowai', 'sợ hãi'),
      w('emotions-odoroki', '😲', '驚き', 'おどろき', 'odoroki', 'ngạc nhiên'),
      w('emotions-hazukashii', '😳', '恥ずかしい', 'はずかしい', 'hazukashii', 'xấu hổ'),
      w('emotions-sabishii', '🥺', '寂しい', 'さびしい', 'sabishii', 'cô đơn'),
      w('emotions-tsukareta', '😩', '疲れた', 'つかれた', 'tsukareta', 'mệt mỏi'),
      w('emotions-nemui', '😴', '眠い', 'ねむい', 'nemui', 'buồn ngủ'),
      w('emotions-suki', '😍', '好き', 'すき', 'suki', 'thích'),
      w('emotions-kirai', '😒', '嫌い', 'きらい', 'kirai', 'ghét'),
    ],
  },
];

// ---------- JLPT lessons (generated by scripts/import_exam.mjs) ----------
export const EXAM_LEVELS: { id: ExamLevel; title: string; color: string; blurb: string }[] = [
  { id: 'n5', title: 'JLPT N5', color: '#e5484d', blurb: 'Từ vựng sơ cấp, nền tảng' },
  { id: 'n4', title: 'JLPT N4', color: '#3e63dd', blurb: 'Từ vựng sơ trung cấp' },
];

interface ExamLesson { id: string; level: ExamLevel; group: string; title: string; emoji: string; words: Omit<Word, 'emoji'>[] }
export const EXAM_DECKS: Deck[] = (EXAM as ExamLesson[]).map((l) => ({
  id: l.id, title: l.title, titleJp: l.level.toUpperCase(), emoji: l.emoji, level: l.level,
  color: EXAM_LEVELS.find((x) => x.id === l.level)!.color,
  words: l.words.map((x) => ({ ...x, emoji: '' })),
}));
export const examDecks = (level: ExamLevel) => EXAM_DECKS.filter((d) => d.level === level);

export const deckById = (id: string) => DECKS.find((d) => d.id === id) ?? EXAM_DECKS.find((d) => d.id === id);
