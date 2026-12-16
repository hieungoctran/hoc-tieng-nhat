# Clear, beginner-friendly "Dùng khi nào" (purpose) and "Lưu ý" (notes) for every grammar point.
# Markup: [日本語|romaji] shows the romaji under the Japanese; "\n" inside a note starts a sub-point.
# Usage: E:\tools\pyenv\Scripts\python.exe scripts\grammar_notes.py  (rewrites src/data/grammar.json)
import json, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
J = lambda jp, r: f"[{jp}|{r}]"

NOTES = {
"n5-desu": (
    f"Mẫu câu cơ bản nhất để nói \"A là B\": giới thiệu tên, nghề nghiệp, quốc tịch.",
    [
        f"{J('は','wa')} là trợ từ chủ đề, đánh dấu \"điều mình đang nói tới\".\nViết là は nhưng đọc là \"wa\", không đọc \"ha\".",
        f"{J('です','desu')} đặt cuối câu để câu lịch sự.\nDùng với người lạ, thầy cô, đồng nghiệp.",
        f"Phủ định (\"không phải là\"): {J('じゃありません','ja arimasen')}\nTrang trọng hơn: {J('ではありません','dewa arimasen')}",
    ]),
"n5-ka": (
    f"Thêm {J('か','ka')} vào cuối câu là thành câu hỏi. Không cần đảo trật tự từ như tiếng Anh.",
    [
        f"Không cần dấu \"?\": chỉ cần か và lên giọng ở cuối câu.",
        f"Ghép với từ để hỏi:\n{J('なん','nan')} = cái gì · {J('だれ','dare')} = ai · {J('どこ','doko')} = ở đâu\nVí dụ: {J('これはなんですか。','Kore wa nan desu ka.')} = Đây là cái gì?",
        f"Trả lời:\n{J('はい','hai')} = vâng, đúng\n{J('いいえ','iie')} = không\n{J('ちがいます','chigaimasu')} = không phải (sai rồi)",
    ]),
"n5-no": (
    f"{J('の','no')} nối hai danh từ: danh từ đứng trước bổ nghĩa cho danh từ đứng sau (của ai, từ đâu, loại gì).",
    [
        f"Thứ tự NGƯỢC với tiếng Việt:\n{J('わたしの本','watashi no hon')} = sách của tôi (từng chữ: tôi – của – sách)",
        f"Bỏ được danh từ sau khi đã rõ:\n{J('この本はわたしのです。','Kono hon wa watashi no desu.')} = Quyển sách này là của tôi.",
        f"Còn dùng để nói nguồn gốc, loại:\n{J('日本の車','nihon no kuruma')} = xe (của) Nhật\n{J('日本語の本','nihongo no hon')} = sách tiếng Nhật",
    ]),
"n5-kore": (
    f"Chỉ đồ vật theo khoảng cách: {J('これ','kore')} gần người nói, {J('それ','sore')} gần người nghe, {J('あれ','are')} xa cả hai.",
    [
        f"Cách nhớ theo chữ đầu:\nこ = gần tôi · そ = gần bạn · あ = xa cả hai · ど = hỏi",
        f"これ / それ / あれ đứng MỘT MÌNH.\nMuốn đi kèm danh từ thì đổi sang {J('この','kono')} / {J('その','sono')} / {J('あの','ano')}\nVí dụ: {J('この本','kono hon')} = quyển sách này",
        f"Hỏi \"cái nào?\": {J('どれ','dore')}\nHỏi \"… nào?\" (có danh từ): {J('どの','dono')} + danh từ",
    ]),
"n5-suki": (
    f"Nói mình thích/ghét gì, giỏi/kém gì. Cái được thích luôn đi với {J('が','ga')}, không dùng {J('を','o')}.",
    [
        f"Vì sao không dùng を?\nを chỉ đi với ĐỘNG TỪ hành động: ăn, uống, xem, mua…\n好き, きらい, 上手, 下手 là TÍNH TỪ (giống \"đẹp\", \"ngon\") nên đi với が.",
        f"So sánh hai câu:\n{J('すしを食べます','sushi o tabemasu')} = tôi ĂN sushi → động từ → を\n{J('すしが好きです','sushi ga suki desu')} = tôi THÍCH sushi → tính từ → が",
        f"Mẹo nhớ: nghĩ 好き là \"đáng yêu thích\".\nすしが好きです ≈ \"Sushi là món (tôi) thích\" → sushi làm chủ ngữ nên dùng が.",
        f"Sai thường gặp:\n✗ すしを好きです\n✓ すしが好きです",
        f"Các từ cũng đi với が:\n{J('きらい','kirai')} ghét · {J('上手','jouzu')} giỏi · {J('下手','heta')} kém · {J('ほしい','hoshii')} muốn có\n{J('大好き','daisuki')} = rất thích · {J('大きらい','daikirai')} = rất ghét",
        f"上手 dùng để khen NGƯỜI KHÁC.\nNói về mình thì dùng {J('とくい','tokui')} (sở trường), cho khiêm tốn.",
    ]),
"n5-arimasu": (
    f"Nói ở đâu có cái gì / có ai. Đồ vật dùng {J('あります','arimasu')}, người và con vật dùng {J('います','imasu')}.",
    [
        f"Chọn あります hay います:\nKhông tự cử động (đồ vật, cây, nhà) → あります\nNgười, con vật → います",
        f"Thứ tự: nơi chốn + に + vật + が + あります\n{J('つくえの上に本があります。','Tsukue no ue ni hon ga arimasu.')} = Trên bàn có quyển sách.",
        f"Nói vị trí của vật đã biết thì đảo lại, dùng は:\n{J('本はつくえの上にあります。','Hon wa tsukue no ue ni arimasu.')} = Quyển sách ở trên bàn.",
        f"Phủ định: {J('ありません','arimasen')} / {J('いません','imasen')}",
    ]),
"n5-masu": (
    f"Dạng lịch sự của động từ. Dùng cho thói quen, việc ở hiện tại và cả tương lai.",
    [
        f"Không chia theo ngôi: tôi, anh ấy, mọi người đều dùng {J('たべます','tabemasu')}.",
        f"Hiện tại và tương lai cùng một dạng:\n{J('あした行きます。','Ashita ikimasu.')} = Mai tôi sẽ đi.",
        f"Phủ định: ます → {J('ません','masen')}\n{J('たべません','tabemasen')} = không ăn",
        f"Động từ luôn đứng CUỐI câu.",
    ]),
"n5-mashita": (
    f"Kể việc đã làm hoặc không làm trong quá khứ.",
    [
        f"Chỉ cần đổi đuôi:\nます → {J('ました','mashita')} (đã làm)\nません → {J('ませんでした','masen deshita')} (đã không làm)",
        f"Hay đi với từ chỉ thời gian quá khứ:\n{J('きのう','kinou')} hôm qua · {J('せんしゅう','senshuu')} tuần trước · {J('きょねん','kyonen')} năm ngoái",
        f"Hỏi \"đã … chưa?\": {J('もう〜ましたか','mou ~mashita ka')}\n{J('もうたべましたか。','Mou tabemashita ka.')} = Ăn rồi chưa?",
    ]),
"n5-wo": (
    f"{J('を','o')} đánh dấu đối tượng chịu tác động của hành động: ăn cái gì, uống gì, mua gì.",
    [
        f"を đọc là \"o\", không đọc \"wo\".",
        f"Thứ tự: đối tượng + を + động từ\n{J('みずをのみます。','Mizu o nomimasu.')} = Tôi uống nước.",
        f"Không dùng を với: {J('好き','suki')}, {J('わかる','wakaru')}, {J('ある','aru')} / {J('いる','iru')}\nNhững từ này đi với が.",
        f"Hỏi \"làm gì?\": {J('なにをしますか。','Nani o shimasu ka.')}",
    ]),
"n5-iku": (
    f"Chỉ hướng di chuyển: đi đâu, đến đâu, về đâu. Nơi đến + {J('へ','e')} hoặc {J('に','ni')}.",
    [
        f"へ đọc là \"e\", không đọc \"he\".\nへ nhấn mạnh hướng đi, に nhấn mạnh điểm đến. Ở N5 dùng cái nào cũng được.",
        f"Ba động từ di chuyển:\n{J('行きます','ikimasu')} = đi\n{J('来ます','kimasu')} = đến (về phía người nói)\n{J('帰ります','kaerimasu')} = về (nhà, nước mình)",
        f"Phương tiện dùng で, nhưng đi bộ thì KHÔNG:\n{J('バスで行きます','basu de ikimasu')} = đi bằng xe buýt\n{J('あるいて行きます','aruite ikimasu')} = đi bộ",
    ]),
"n5-de": (
    f"{J('で','de')} chỉ NƠI một hành động diễn ra, hoặc CÔNG CỤ / phương tiện dùng để làm việc đó.",
    [
        f"Nơi LÀM việc gì → で:\n{J('としょかんでべんきょうします。','Toshokan de benkyou shimasu.')} = Học ở thư viện.\nNơi Ở / TỒN TẠI → に:\n{J('としょかんにいます。','Toshokan ni imasu.')} = Đang ở thư viện.",
        f"Công cụ: đũa, bút, máy tính…\n{J('はしでたべます。','Hashi de tabemasu.')} = Ăn bằng đũa.",
        f"Ngôn ngữ cũng dùng で:\n{J('日本語ではなします。','Nihongo de hanashimasu.')} = Nói bằng tiếng Nhật.",
    ]),
"n5-adj": (
    f"Miêu tả tính chất của người, vật: to, nhỏ, đẹp, yên tĩnh… Có hai loại: tính từ い và tính từ な.",
    [
        f"Tính từ い: kết thúc bằng い\n{J('たかい','takai')} cao, đắt · {J('おいしい','oishii')} ngon\nTính từ な: không kết thúc bằng い\n{J('しずか','shizuka')} yên tĩnh · {J('げんき','genki')} khỏe",
        f"Bẫy: {J('きれい','kirei')} (đẹp) là tính từ な dù có い ở cuối!\nGiống vậy: {J('ゆうめい','yuumei')} (nổi tiếng)",
        f"Phủ định:\nい → {J('くない','kunai')}: {J('たかくないです','takaku nai desu')} = không đắt\nな → {J('じゃありません','ja arimasen')}: {J('しずかじゃありません','shizuka ja arimasen')} = không yên tĩnh",
        f"Đứng trước danh từ:\nい giữ nguyên: {J('たかいやま','takai yama')} = núi cao\nな thêm な: {J('しずかなまち','shizuka na machi')} = thị trấn yên tĩnh",
    ]),
"n5-adjpast": (
    f"Miêu tả cảm nhận về việc đã qua: chuyến đi vui, món ăn ngon, thời tiết nóng.",
    [
        f"Tính từ い: bỏ い, thêm {J('かったです','katta desu')}\n{J('おいしい','oishii')} → {J('おいしかったです','oishikatta desu')} = (đã) ngon",
        f"Tính từ な và danh từ: thêm {J('でした','deshita')}\n{J('しずか','shizuka')} → {J('しずかでした','shizuka deshita')} = (đã) yên tĩnh",
        f"Sai thường gặp:\n✗ おいしいでした\n✓ おいしかったです",
        f"Ngoại lệ: {J('いい','ii')} (tốt) → {J('よかったです','yokatta desu')}",
        f"Phủ định quá khứ:\n{J('たかくなかったです','takaku nakatta desu')} = (đã) không đắt\n{J('しずかじゃありませんでした','shizuka ja arimasen deshita')} = (đã) không yên tĩnh",
    ]),
"n5-tai": (
    f"Nói mong muốn của bản thân: muốn ăn, muốn đi, muốn mua. Bỏ ます, thêm {J('たいです','tai desu')}.",
    [
        f"Cách chia:\n{J('たべます','tabemasu')} → {J('たべたいです','tabetai desu')} = muốn ăn\n{J('行きます','ikimasu')} → {J('行きたいです','ikitai desu')} = muốn đi",
        f"Chỉ dùng cho mong muốn của MÌNH, hoặc để hỏi người nghe.\nKhông nói thẳng mong muốn của người khác.",
        f"Muốn một ĐỒ VẬT (không phải hành động) thì dùng {J('ほしい','hoshii')}:\n{J('新しいくつがほしいです。','Atarashii kutsu ga hoshii desu.')} = Tôi muốn có đôi giày mới.",
    ]),
"n5-masenka": (
    f"{J('〜ませんか','~masen ka')} để mời lịch sự (\"… cùng nhau không?\"). {J('〜ましょう','~mashou')} để hưởng ứng hoặc rủ \"cùng … nào\".",
    [
        f"〜ませんか có ません nhưng KHÔNG phải câu phủ định.\nĐây là lời mời nhẹ nhàng: {J('いっしょに行きませんか。','Issho ni ikimasen ka.')} = Đi cùng không?",
        f"Đồng ý: {J('いいですね。行きましょう。','Ii desu ne. Ikimashou.')} = Hay đấy. Đi thôi.",
        f"Từ chối khéo: {J('すみません、ちょっと…','Sumimasen, chotto…')}\nKhông cần nói hết câu, người Nhật sẽ hiểu.",
        f"Hay đi với {J('いっしょに','issho ni')} (cùng nhau).",
    ]),
"n5-tekudasai": (
    f"Nhờ hoặc yêu cầu ai đó làm gì một cách lịch sự: thể て + {J('ください','kudasai')}.",
    [
        f"Nhóm I (đổi theo đuôi động từ):\nう・つ・る → って: {J('かう','kau')} → {J('かって','katte')}\nむ・ぶ・ぬ → んで: {J('よむ','yomu')} → {J('よんで','yonde')}\nく → いて: {J('かく','kaku')} → {J('かいて','kaite')} · ぐ → いで · す → して",
        f"Ngoại lệ: {J('行く','iku')} → {J('行って','itte')} (không phải 行いて)",
        f"Nhóm II: bỏ る, thêm て\n{J('たべる','taberu')} → {J('たべて','tabete')}",
        f"Nhóm III:\n{J('する','suru')} → {J('して','shite')} · {J('くる','kuru')} → {J('きて','kite')}",
        f"Lịch sự hơn nữa: {J('〜てくださいませんか','~te kudasaimasen ka')}",
    ]),
"n5-temoii": (
    f"Hỏi xin phép (\"Tôi … được không?\") hoặc cho phép người khác: thể て + {J('もいいですか','mo ii desu ka')}.",
    [
        f"Rất hay dùng khi chụp ảnh, ngồi, vào phòng:\n{J('入ってもいいですか。','Haitte mo ii desu ka.')} = Tôi vào được không?",
        f"Đồng ý: {J('はい、いいですよ','hai, ii desu yo')} / {J('どうぞ','douzo')}\nTừ chối nhẹ: {J('すみません、ちょっと…','sumimasen, chotto…')}",
        f"Cấm hẳn (kiểu quy định) thì dùng {J('〜てはいけません','~te wa ikemasen')} (bài sau).",
    ]),
"n5-tewaikenai": (
    f"Cấm đoán, nói quy định: không được hút thuốc, không được chụp ảnh… Thể て + {J('はいけません','wa ikemasen')}.",
    [
        f"は ở đây đọc là \"wa\":\n{J('てはいけません','te wa ikemasen')}",
        f"Nghe khá NẶNG: dùng cho luật lệ, biển báo, cha mẹ nói với con.\nVới người trên, từ chối mềm hơn bằng {J('ちょっと…','chotto…')}",
        f"Văn nói thân mật rút gọn: {J('〜ちゃだめ','~cha dame')}\n{J('たべちゃだめ','tabecha dame')} = không được ăn",
    ]),
"n5-kudasai": (
    f"Câu cửa miệng khi mua hàng, gọi món: \"Cho tôi …\". Món + {J('を','o')} + {J('ください','kudasai')}.",
    [
        f"Số lượng đứng sau を, ngay trước ください:\n{J('コーヒーを二つください。','Koohii o futatsu kudasai.')} = Cho tôi hai ly cà phê.",
        f"Đếm đồ vật chung:\n{J('ひとつ','hitotsu')} 1 · {J('ふたつ','futatsu')} 2 · {J('みっつ','mittsu')} 3 · {J('よっつ','yottsu')} 4 · {J('いつつ','itsutsu')} 5",
        f"Chỉ tay vào món: {J('これをください。','Kore o kudasai.')} = Cho tôi cái này.",
    ]),
"n5-kara": (
    f"Nêu lý do: vế trước {J('から','kara')} là nguyên nhân, vế sau là kết quả.",
    [
        f"Lý do đứng TRƯỚC から:\n{J('あめですから、行きません。','Ame desu kara, ikimasen.')} = Vì trời mưa nên tôi không đi.",
        f"Hỏi \"Tại sao?\": {J('どうしてですか。','Doushite desu ka.')}\nTrả lời: … + {J('からです','kara desu')}",
        f"Đừng nhầm: nơi chốn / thời gian + から = \"từ\"\n{J('9時から','kuji kara')} = từ 9 giờ",
    ]),
"n4-teiru": (
    f"Thể て + {J('います','imasu')} có hai nghĩa chính: hành động ĐANG diễn ra, hoặc TRẠNG THÁI kéo dài.",
    [
        f"Đang diễn ra:\n{J('いまごはんをたべています。','Ima gohan o tabete imasu.')} = Bây giờ tôi đang ăn cơm.",
        f"Trạng thái kéo dài:\n{J('けっこんしています','kekkon shite imasu')} = đã kết hôn (và vẫn đang)\n{J('東京にすんでいます','Toukyou ni sunde imasu')} = đang sống ở Tokyo",
        f"Thói quen, nghề nghiệp:\n{J('ぎんこうではたらいています','ginkou de hataraite imasu')} = làm việc ở ngân hàng",
        f"Văn nói rút gọn: {J('〜てる','~teru')} ({J('たべてる','tabeteru')})",
    ]),
"n4-tejoin": (
    f"Kể nhiều hành động theo thứ tự thời gian trong một câu: A て、B て、C.",
    [
        f"Thì của cả câu do động từ CUỐI quyết định:\n{J('おきて、たべて、出かけました。','Okite, tabete, dekakemashita.')} = (Đã) dậy, ăn rồi đi ra ngoài.",
        f"Nhấn mạnh \"làm xong A rồi mới B\": {J('〜てから','~te kara')}\n{J('しゅくだいをしてから、あそびます。','Shukudai o shite kara, asobimasu.')}",
        f"Tính từ cũng nối được:\n{J('やすくて、おいしい','yasukute, oishii')} = rẻ và ngon\n{J('しずかで、きれい','shizuka de, kirei')} = yên tĩnh và đẹp",
    ]),
"n4-takoto": (
    f"Nói kinh nghiệm đã từng trải qua (ít nhất một lần trong đời): thể た + {J('ことがあります','koto ga arimasu')}.",
    [
        f"Thể た = thể て đổi て→た, で→だ:\n{J('行って','itte')} → {J('行った','itta')} · {J('よんで','yonde')} → {J('よんだ','yonda')}",
        f"Khác với 〜ました:\n{J('きのう富士山にのぼりました','kinou Fujisan ni noborimashita')} = kể một việc cụ thể\n{J('富士山にのぼったことがあります','Fujisan ni nobotta koto ga arimasu')} = có kinh nghiệm leo núi Phú Sĩ",
        f"Không dùng cho việc làm hằng ngày:\n✗ ごはんをたべたことがあります",
        f"Chưa từng: {J('〜たことがありません','~ta koto ga arimasen')}",
    ]),
"n4-tsumori": (
    f"Nói dự định đã suy nghĩ kỹ, khá chắc chắn: thể từ điển + {J('つもりです','tsumori desu')}.",
    [
        f"Thể từ điển là dạng gốc của động từ:\n{J('行きます','ikimasu')} → {J('行く','iku')} · {J('たべます','tabemasu')} → {J('たべる','taberu')} · {J('します','shimasu')} → {J('する','suru')}",
        f"Định KHÔNG làm: thể ない + つもりです\n{J('行かないつもりです','ikanai tsumori desu')}",
        f"Nhẹ hơn, chưa chắc chắn: {J('〜(よ)うとおもっています','~(y)ou to omotte imasu')}",
        f"Không dùng つもり để hỏi kế hoạch của người trên, vì nghe như tra hỏi.",
    ]),
"n4-youni": (
    f"Diễn tả sự thay đổi dần dần: trước không làm được / không làm, giờ đã làm được / có thói quen làm. … + {J('ようになりました','you ni narimashita')}.",
    [
        f"Hay đi với thể khả năng:\n{J('およげる','oyogeru')} bơi được · {J('はなせる','hanaseru')} nói được · {J('よめる','yomeru')} đọc được\n{J('日本語がはなせるようになりました。','Nihongo ga hanaseru you ni narimashita.')}",
        f"Thói quen mới:\n{J('まいあさはしるようになりました。','Maiasa hashiru you ni narimashita.')} = (Giờ) tôi đã chạy bộ mỗi sáng.",
        f"Ngược lại, \"không … nữa\": {J('〜なくなりました','~naku narimashita')}\n{J('たべなくなりました','tabenaku narimashita')} = không ăn nữa",
    ]),
"n4-kamo": (
    f"Phỏng đoán khoảng 50%: \"có lẽ…, có thể…\". … + {J('かもしれません','kamo shiremasen')}.",
    [
        f"Danh từ và tính từ な đi thẳng, KHÔNG thêm だ:\n✓ あめかもしれません\n✗ あめだかもしれません",
        f"Chắc chắn hơn (khoảng 80%): {J('〜でしょう','~deshou')} / {J('〜とおもいます','~to omoimasu')}",
        f"Văn nói thân mật: {J('〜かも','~kamo')}",
    ]),
"n4-nakereba": (
    f"Nói nghĩa vụ, việc bắt buộc phải làm: thể ない bỏ い + {J('ければなりません','kereba narimasen')}.",
    [
        f"Cách làm:\n{J('行かない','ikanai')} → {J('行かなければなりません','ikanakereba narimasen')} = phải đi\n{J('たべない','tabenai')} → {J('たべなければなりません','tabenakereba narimasen')} = phải ăn",
        f"Văn nói thường rút gọn: {J('〜なきゃ','~nakya')} ({J('行かなきゃ','ikanakya')})",
        f"\"Không cần phải…\": {J('〜なくてもいいです','~nakute mo ii desu')}\n{J('行かなくてもいいです','ikanakute mo ii desu')} = không cần đi",
    ]),
"n4-tara": (
    f"Điều kiện \"nếu … thì …\", hoặc \"khi (làm xong) … thì …\" cho việc chắc chắn sẽ xảy ra. Thể た + {J('ら','ra')}.",
    [
        f"Cách làm (thể た + ら):\n{J('行ったら','ittara')} · {J('たべたら','tabetara')} · {J('たかかったら','takakattara')} · {J('ひまだったら','hima dattara')} · {J('あめだったら','ame dattara')}",
        f"Vế sau có thể là ý định, lời nhờ, lời rủ.\nĐây là điểm mà と / ば thường không làm được.",
        f"Nghĩa \"khi … xong\":\n{J('うちへ帰ったら、でんわします。','Uchi e kaettara, denwa shimasu.')} = Về đến nhà rồi tôi sẽ gọi.",
    ]),
"n4-sou": (
    f"Phán đoán dựa trên những gì NHÌN THẤY: \"trông ngon quá\", \"có vẻ sắp mưa\". Bỏ đuôi + {J('そうです','sou desu')}.",
    [
        f"Cách làm:\nい bỏ い: {J('おいしい','oishii')} → {J('おいしそう','oishisou')}\nな giữ nguyên: {J('げんき','genki')} → {J('げんきそう','genkisou')}\nĐộng từ bỏ ます: {J('ふります','furimasu')} → {J('ふりそう','furisou')} (sắp mưa)",
        f"Ngoại lệ: {J('いい','ii')} → {J('よさそう','yosasou')} · {J('ない','nai')} → {J('なさそう','nasasou')}",
        f"Không dùng cho thứ nhìn là biết ngay (màu sắc, đẹp xấu):\n✗ きれいそう (khi đang nhìn một người đẹp)",
        f"Đừng nhầm với そうです \"nghe nói\" (thể thường + そうです):\n{J('あめがふるそうです','ame ga furu sou desu')} = nghe nói trời sẽ mưa",
    ]),
"n4-hougaii": (
    f"Đưa ra lời khuyên: \"bạn nên …\", \"tốt hơn là đừng …\". … + {J('ほうがいいです','hou ga ii desu')}.",
    [
        f"Nên làm: dùng thể た (dù nói về tương lai)\n{J('やすんだほうがいいです','yasunda hou ga ii desu')} = bạn nên nghỉ ngơi",
        f"Không nên làm: dùng thể ない (không phải なかった)\n{J('のまないほうがいいです','nomanai hou ga ii desu')} = bạn không nên uống",
        f"Câu này khá thẳng thắn. Với người trên nên làm mềm:\n{J('〜たほうがいいとおもいます','~ta hou ga ii to omoimasu')}",
    ]),
}

path = ROOT / "src" / "data" / "grammar.json"
data = json.loads(path.read_text(encoding="utf-8"))
ids = {g["id"] for g in data}
assert ids == set(NOTES), (ids ^ set(NOTES))
for g in data:
    g["purpose"], g["notes"] = NOTES[g["id"]]
raw = path.read_text(encoding="utf-8")
indent = 2 if raw.startswith("[\n  {") else 1
path.write_text(json.dumps(data, ensure_ascii=False, indent=indent) + "\n", encoding="utf-8", newline="\n")
print(len(data), "points rewritten")
