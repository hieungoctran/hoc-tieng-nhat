# Nihongo Flash

Học từ vựng tiếng Nhật qua flashcard theo chủ đề. Ứng dụng web mobile-first (PWA, dùng được offline).

- **Study:** lật thẻ có emoji minh họa, kanji, hiragana, katakana, romaji, nghĩa tiếng Việt và audio. Vuốt phải là "Đã nhớ", vuốt trái là "Chưa nhớ".
- **Quiz** (mở sau khi học hết bộ): nhìn hình chọn từ, nhìn từ chọn hình, nghe chọn từ, chọn cách đọc của kanji, chọn từ theo nghĩa, gõ romaji.
- **Kết quả:** điểm, số sao và nút ôn lại những từ làm sai.

## Chạy trên máy

```
npm install
npm run dev
```

Mở http://localhost:5173/nihongo-flashcards/

## Thêm chủ đề hoặc từ mới

1. Thêm từ vào `src/data/decks.ts`.
2. Tạo audio: `E:\tools\pyenv\Scripts\python.exe scripts\gen_audio.py` (dùng edge-tts, giọng ja-JP-NanamiNeural; chỉ tạo file cho từ chưa có mp3).
3. Commit và push lên `main`. GitHub Actions sẽ tự build và deploy lên GitHub Pages.
