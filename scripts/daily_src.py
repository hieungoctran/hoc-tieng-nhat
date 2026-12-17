# Source of src/data/daily.json: one everyday phrase per day on the home screen (cycles by day).
# Usage: E:\tools\pyenv\Scripts\python.exe scripts\daily_src.py
import json, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent

# (jp, romaji, vi, when to use it)
P = [
    ("おはようございます", "Ohayou gozaimasu", "Chào buổi sáng", "Chào ai đó vào buổi sáng (đến khoảng 10 giờ). Với bạn bè chỉ cần nói おはよう."),
    ("お疲れさまです", "Otsukaresama desu", "Anh/chị vất vả rồi", "Câu chào quen thuộc ở chỗ làm: khi gặp đồng nghiệp, khi ai đó làm xong việc, khi ra về."),
    ("いただきます", "Itadakimasu", "Mời cả nhà, tôi xin phép ăn", "Nói trước khi bắt đầu ăn, thường chắp tay lại."),
    ("ごちそうさまでした", "Gochisousama deshita", "Cảm ơn vì bữa ăn", "Nói sau khi ăn xong, với người nấu hoặc người mời, cả khi rời quán ăn."),
    ("いってきます", "Ittekimasu", "Con/tôi đi đây", "Nói khi ra khỏi nhà. Người ở nhà đáp lại いってらっしゃい (đi cẩn thận nhé)."),
    ("ただいま", "Tadaima", "Con/tôi về rồi", "Nói khi về đến nhà. Người ở nhà đáp おかえりなさい (mừng về nhà)."),
    ("すみません", "Sumimasen", "Xin lỗi / cho tôi hỏi", "Câu đa năng: xin lỗi nhẹ, gọi nhân viên quán, bắt chuyện với người lạ, cả cảm ơn khi làm phiền ai."),
    ("ちょっと待ってください", "Chotto matte kudasai", "Xin chờ một chút", "Nhờ ai đó đợi mình. Với bạn bè nói ngắn: ちょっと待って."),
    ("もう一度お願いします", "Mou ichido onegai shimasu", "Xin nói lại một lần nữa", "Cứu cánh khi bạn nghe không kịp. Người Nhật sẽ nói chậm lại."),
    ("ゆっくり話してください", "Yukkuri hanashite kudasai", "Xin hãy nói chậm thôi", "Dùng khi người kia nói quá nhanh."),
    ("日本語はまだ下手です", "Nihongo wa mada heta desu", "Tiếng Nhật của tôi còn kém", "Câu khiêm tốn quen thuộc khi được khen 日本語が上手ですね."),
    ("どういう意味ですか", "Dou iu imi desu ka", "Nghĩa là gì vậy?", "Hỏi nghĩa một từ hay câu bạn không hiểu."),
    ("これはいくらですか", "Kore wa ikura desu ka", "Cái này bao nhiêu tiền?", "Hỏi giá khi mua sắm. Chỉ vào món đồ là người bán hiểu."),
    ("これをください", "Kore o kudasai", "Cho tôi cái này", "Mua hàng hoặc gọi món chỉ bằng cách chỉ tay."),
    ("お会計お願いします", "Okaikei onegai shimasu", "Cho tôi thanh toán", "Gọi tính tiền ở nhà hàng, quán cà phê."),
    ("カードで払えますか", "Kaado de haraemasu ka", "Trả bằng thẻ được không?", "Hỏi trước khi thanh toán, vì nhiều quán nhỏ ở Nhật chỉ nhận tiền mặt."),
    ("トイレはどこですか", "Toire wa doko desu ka", "Nhà vệ sinh ở đâu?", "Thay トイレ bằng chỗ bạn muốn tìm: 駅 (eki, nhà ga), 出口 (deguchi, lối ra)…"),
    ("駅はどこですか", "Eki wa doko desu ka", "Nhà ga ở đâu?", "Hỏi đường. Mở đầu bằng すみません cho lịch sự."),
    ("ここに座ってもいいですか", "Koko ni suwatte mo ii desu ka", "Tôi ngồi đây được không?", "Xin phép ngồi chỗ trống trên tàu, ở quán đông người."),
    ("写真を撮ってもいいですか", "Shashin o totte mo ii desu ka", "Tôi chụp ảnh được không?", "Hỏi trước khi chụp ảnh trong cửa hàng, đền chùa hoặc chụp người khác."),
    ("大丈夫です", "Daijoubu desu", "Không sao đâu / không cần đâu", "Vừa để trấn an (\"tôi ổn\"), vừa để từ chối nhẹ (\"không cần túi đâu\")."),
    ("よろしくお願いします", "Yoroshiku onegai shimasu", "Mong được giúp đỡ", "Nói sau khi tự giới thiệu, khi nhờ ai việc gì hoặc bắt đầu làm việc cùng nhau."),
    ("はじめまして", "Hajimemashite", "Rất vui được gặp (lần đầu)", "Chỉ nói ở lần gặp đầu tiên, trước khi giới thiệu tên."),
    ("お元気ですか", "Ogenki desu ka", "Bạn có khỏe không?", "Hỏi thăm người lâu ngày không gặp. Trả lời: はい、元気です."),
    ("お久しぶりです", "Ohisashiburi desu", "Lâu rồi không gặp", "Chào người đã lâu không gặp. Với bạn thân: 久しぶり!"),
    ("また明日", "Mata ashita", "Mai gặp lại nhé", "Chào tạm biệt bạn bè, đồng nghiệp sẽ gặp lại ngày mai. Đổi 明日 thành 来週 (raishuu) = tuần sau."),
    ("気をつけて", "Ki o tsukete", "Đi cẩn thận nhé", "Nói khi tiễn ai đó về hoặc đi xa."),
    ("お先に失礼します", "Osaki ni shitsurei shimasu", "Tôi xin phép về trước", "Nói khi rời chỗ làm trước đồng nghiệp. Họ sẽ đáp お疲れさまでした."),
    ("おめでとうございます", "Omedetou gozaimasu", "Chúc mừng", "Chúc mừng sinh nhật, thi đỗ, kết hôn… Sinh nhật: お誕生日おめでとう (otanjoubi omedetou)."),
    ("ありがとうございます", "Arigatou gozaimasu", "Cảm ơn", "Cảm ơn lịch sự. Với bạn bè chỉ cần ありがとう."),
    ("どういたしまして", "Dou itashimashite", "Không có gì", "Đáp lại lời cảm ơn. Người Nhật cũng hay nói いいえ (không có gì đâu)."),
    ("ごめんなさい", "Gomen nasai", "Xin lỗi", "Xin lỗi thật lòng khi mình làm sai. Với bạn bè: ごめん."),
    ("わかりました", "Wakarimashita", "Tôi hiểu rồi / vâng ạ", "Xác nhận đã hiểu hoặc đồng ý làm theo. Lịch sự hơn ở chỗ làm: かしこまりました."),
    ("わかりません", "Wakarimasen", "Tôi không hiểu / không biết", "Nói khi không hiểu câu hỏi. Có thể nối thêm もう一度お願いします."),
    ("ちょっと…", "Chotto…", "Hơi… (từ chối khéo)", "Cách từ chối rất Nhật: nói ちょっと… rồi bỏ lửng, người nghe sẽ hiểu là \"không được\"."),
    ("いいですね", "Ii desu ne", "Hay quá / được đấy", "Hưởng ứng khi ai đó rủ đi đâu hoặc kể chuyện vui."),
    ("そうですね", "Sou desu ne", "Đúng vậy nhỉ / để tôi nghĩ xem", "Đồng tình với người nói, hoặc kéo dài thời gian khi đang nghĩ câu trả lời."),
    ("本当ですか", "Hontou desu ka", "Thật vậy sao?", "Tỏ ra ngạc nhiên khi nghe tin. Với bạn bè: 本当?"),
    ("すごいですね", "Sugoi desu ne", "Giỏi quá / tuyệt quá", "Khen ngợi, tỏ ra thán phục. Với bạn bè: すごい!"),
    ("おいしいです", "Oishii desu", "Ngon quá", "Khen món ăn. Người nấu sẽ rất vui."),
    ("お腹がすきました", "Onaka ga sukimashita", "Tôi đói rồi", "Nói mình đói. Với bạn bè: お腹すいた (onaka suita)."),
    ("喉がかわきました", "Nodo ga kawakimashita", "Tôi khát nước", "Nói mình khát."),
    ("疲れました", "Tsukaremashita", "Mệt quá", "Than mệt sau một ngày dài. Với bạn bè: 疲れた."),
    ("頑張ってください", "Ganbatte kudasai", "Cố lên nhé", "Động viên ai đó trước kỳ thi, buổi phỏng vấn. Với bạn bè: 頑張って!"),
    ("頑張ります", "Ganbarimasu", "Tôi sẽ cố gắng", "Đáp lại lời động viên, hoặc tự hứa sẽ cố."),
    ("おやすみなさい", "Oyasuminasai", "Chúc ngủ ngon", "Nói trước khi đi ngủ hoặc khi chia tay buổi tối muộn."),
    ("今、何時ですか", "Ima, nanji desu ka", "Bây giờ là mấy giờ?", "Hỏi giờ. Trả lời: 三時です (sanji desu) = 3 giờ."),
    ("どうしましたか", "Dou shimashita ka", "Có chuyện gì vậy?", "Hỏi han khi thấy ai đó có vẻ gặp vấn đề."),
    ("道に迷いました", "Michi ni mayoimashita", "Tôi bị lạc đường", "Nhờ người khác giúp khi bị lạc."),
    ("助けてください", "Tasukete kudasai", "Xin hãy giúp tôi", "Nhờ giúp đỡ khi gặp chuyện gấp."),
    ("英語のメニューはありますか", "Eigo no menyuu wa arimasu ka", "Có thực đơn tiếng Anh không?", "Hỏi ở nhà hàng. Đổi 英語 thành ベトナム語 (betonamugo) = tiếng Việt."),
    ("おすすめは何ですか", "Osusume wa nan desu ka", "Món nào nên thử?", "Hỏi nhân viên gợi ý món ngon nhất của quán."),
    ("お水をください", "Omizu o kudasai", "Cho tôi xin nước", "Xin nước lọc ở quán ăn. Ở Nhật nước lọc thường miễn phí."),
    ("袋はいりません", "Fukuro wa irimasen", "Tôi không cần túi", "Từ chối túi nilon ở cửa hàng (túi thường tính phí)."),
    ("試着してもいいですか", "Shichaku shite mo ii desu ka", "Tôi thử đồ được không?", "Xin thử quần áo ở cửa hàng."),
    ("少し安くなりませんか", "Sukoshi yasuku narimasen ka", "Bớt một chút được không?", "Mặc cả nhẹ nhàng (ở chợ, cửa hàng đồ cũ; siêu thị thì không mặc cả)."),
    ("お名前は何ですか", "Onamae wa nan desu ka", "Bạn tên là gì?", "Hỏi tên lịch sự. Trả lời: ランです (Ran desu) = tôi là Lan."),
    ("どこから来ましたか", "Doko kara kimashita ka", "Bạn đến từ đâu?", "Câu hỏi quen thuộc với người nước ngoài. Trả lời: ベトナムから来ました."),
    ("趣味は何ですか", "Shumi wa nan desu ka", "Sở thích của bạn là gì?", "Bắt chuyện, làm quen. Trả lời: 趣味は音楽です (shumi wa ongaku desu) = sở thích là âm nhạc."),
    ("また会いましょう", "Mata aimashou", "Hẹn gặp lại nhé", "Chào tạm biệt, mong có dịp gặp lại."),
]

out = [{"id": f"q-{i + 1}", "jp": jp, "romaji": r, "vi": vi, "note": note} for i, (jp, r, vi, note) in enumerate(P)]
assert len({p["jp"] for p in out}) == len(out)
(ROOT / "src" / "data" / "daily.json").write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n", encoding="utf-8", newline="\n")
print(len(out), "phrases")
