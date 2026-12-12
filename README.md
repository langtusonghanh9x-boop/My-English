# Học Tiếng Anh (PWA)

Ứng dụng web học từ vựng tiếng Anh, chạy trên máy tính và điện thoại, cài được như app, dùng được khi không có mạng.

## Tính năng
- **Dịch thông minh bằng AI (Claude)** — tuỳ chọn, trong mục Phiên dịch: dịch theo ngữ cảnh cuộc trò chuyện,
  chọn giọng điệu (tự nhiên / lịch sự / thân mật / trang trọng) và tình huống, xưng hô và thành ngữ tự nhiên.
  Cũng dùng cho nút "Dịch" định nghĩa trong Từ điển. Cần khoá API Claude của bạn (lấy tại platform.claude.com,
  tính phí theo lượt). Khoá chỉ lưu trên thiết bị, không nằm trong file sao lưu. Chưa có khoá thì dùng Google Dịch.
- **Phiên dịch** (cần mạng): bấm "Tiếng Việt" hoặc "English" rồi nói, app nghe, dịch sang thứ tiếng kia
  và đọc to. Có thể gõ thay vì nói (tự nhận ra ngôn ngữ), nghe lại, đọc chậm, chép, thêm câu vào bộ học.
- **Giao tiếp**: hội thoại qua lại với nhân vật trong 9 tình huống (làm quen, mua kem, thú cưng, quán cà phê,
  mua quần áo, hỏi đường, khách sạn, khám bệnh, phỏng vấn). Trả lời bằng giọng nói, gõ phím hoặc chọn gợi ý;
  app hiểu câu trả lời tự do theo từ khoá, rẽ nhánh hội thoại, nhớ tên bạn và chấm điểm phát âm.
  Thêm tình huống mới trong `convo-data.js`.
- **Học qua hình ảnh** — 3 cấp độ: 🧒 Bé (3–7 tuổi), 👦 Thiếu nhi (8–12), 🧑 Người lớn.
  ~170 từ có hình trong 15 chủ đề (con vật, trái cây, màu sắc, số đếm, xe cộ, nghề nghiệp…), 5 trò chơi:
  Xem & học, Nghe & chọn hình, Lật hình ghép cặp, Hình này là gì?, Xếp chữ. Có sao thưởng, âm thanh,
  ảnh thật (Người lớn). Bé chỉ thấy hình minh họa có sẵn, không tải ảnh từ Internet.
- **Tra từ điển** (cần mạng): tra mọi từ Anh → Việt và Việt → Anh — phiên âm, audio giọng Anh/Mỹ,
  nghĩa tiếng Việt theo từ loại, định nghĩa + ví dụ (bấm “Dịch”), từ đồng nghĩa/trái nghĩa,
  thêm từ vào bộ học chỉ với 1 chạm
- **Thẻ nhớ**: lật thẻ, ôn tập ngắt quãng (Leitner: 1 → 3 → 7 → 14 → 30 → 60 ngày)
- **Trắc nghiệm**: 10 câu, Anh → Việt và Việt → Anh
- **Nghe viết**: nghe máy đọc rồi gõ lại
- **Phát âm**: nói vào micro, máy chấm điểm (Chrome/Edge/Safari mới)
- **Từ vựng**: 60 từ theo 6 chủ đề, tìm kiếm, tự thêm từ, sao lưu/khôi phục tiến độ

## Chạy trên máy tính
```
python -m http.server 8080
```
Mở http://localhost:8080

## Dùng trên điện thoại
Cần đưa thư mục này lên một host HTTPS miễn phí (GitHub Pages, Netlify Drop, Cloudflare Pages…),
rồi mở link trên điện thoại:
- Android (Chrome): menu ⋮ → **Thêm vào màn hình chính / Cài đặt ứng dụng**
- iPhone (Safari): nút Chia sẻ → **Thêm vào MH chính**

## Thêm từ vựng
Sửa `data.js` (mỗi từ: `[tiếng Anh, phiên âm, nghĩa, câu ví dụ]`), sau đó tăng phiên bản `CACHE` trong `sw.js`.

## Ngôn ngữ giao diện

Bấm nút **VI / EN** ở góc trang chủ (hoặc thanh bên trên máy tính) để đổi giao diện sang tiếng Việt hoặc tiếng Anh. Nội dung học (nghĩa tiếng Việt của từ, câu hội thoại) giữ nguyên.

## Kiểm tra

- 3 cấp độ (Bé, Thiếu nhi, Người lớn), chọn 10–30 câu. Mỗi đề được ghép ngẫu nhiên từ mẫu câu + bộ từ, không trùng câu trong đề và hạn chế lặp lại giữa các đề.
- Dạng bài: chọn hình, nghe chọn hình, trắc nghiệm, điền dạng đúng, tìm lỗi sai, sắp xếp câu, viết lại câu.
- Chấm theo cấu trúc câu: chỉ ra từ sai / thiếu / thừa / sai vị trí, giải thích vì sao và đưa câu đúng.
- Nộp bài xong có điểm, kết quả theo kỹ năng, đáp án và giải thích cho từng câu (cả câu đúng lẫn sai).
- In đề (kèm hoặc không kèm đáp án ở trang riêng) hoặc lưu PDF; đề được lưu lại theo mã đề.
- “Tự kiểm tra câu của bạn” và bài Giao tiếp cũng tự phát hiện lỗi ngữ pháp thường gặp và gợi ý sửa.

## Trò chuyện tự do với AI

Trong mục **Giao tiếp**, bấm **✨ Bắt đầu trò chuyện**, rồi chọn công cụ AI và nhập khoá API của công cụ đó:
- **Claude** (Anthropic) và **ChatGPT** (OpenAI): trả phí theo lượt.
- **Gemini** (Google, lấy khoá tại aistudio.google.com) và **Groq**: có gói miễn phí, giới hạn số lượt.
- **OpenRouter**: một khoá dùng được nhiều model; gõ tên model muốn dùng.
Mỗi công cụ có khoá riêng, chỉ lưu trên thiết bị. Tên model sửa được khi nhà cung cấp đổi tên. Có thể đổi công cụ ngay giữa cuộc trò chuyện (ô chọn dưới tên nhân vật).
- Chọn người nói chuyện (bạn mới, giáo viên, khách du lịch, đồng nghiệp, nhân viên nhà hàng / cửa hàng, nhà tuyển dụng, bác sĩ), chủ đề và mức độ.
- Nói (🎤 EN) hoặc gõ bất cứ điều gì; không biết nói thì bấm **VI** và nói tiếng Việt — AI chỉ cách nói bằng tiếng Anh.
- AI đáp lại tự nhiên và đọc to; mỗi câu của bạn được sửa nhẹ nhàng kèm giải thích; có nút Dịch, 💡 Gợi ý trả lời.
- **🔁 Rảnh tay**: AI nói xong tự nghe bạn nói, cứ thế nói qua lại như gọi điện.
- **🏁 Kết thúc & nhận xét**: chấm điểm nói, lỗi cần sửa, mẫu câu nên học.

## Giao diện theo lứa tuổi

Lần đầu mở app sẽ hỏi lứa tuổi (và tên, không bắt buộc). Đổi bất cứ lúc nào bằng nút lứa tuổi ở góc trên trang chủ.
- **Bé (3–7)**: màu cam ấm, chữ to, ô bấm to nhiều màu, chỉ 5 hoạt động dễ.
- **Thiếu nhi (8–12)**: màu xanh ngọc, sao thưởng, chuỗi ngày học, đủ các chế độ.
- **Người lớn**: gọn gàng, nhiều số liệu (tiến độ, độ chính xác, từ đến hạn ôn).

Lứa tuổi cũng đặt sẵn cấp độ cho Học qua hình, Kiểm tra và Trò chuyện với AI.
Lời chào trên trang chủ chạy theo giờ của máy đang mở app: sáng / trưa / chiều / tối / khuya, kèm đồng hồ và ngày; sang buổi mới tự đổi lời chào và màu nền.

## Cài app lên điện thoại

Trang chủ có thẻ **📲 Cài app** (và nút 📲 cạnh chọn ngôn ngữ):
- **Android / máy tính (Chrome, Edge, Cốc Cốc):** bấm **Cài ngay** → Cài đặt. Xong.
- **iPhone / iPad:** app hiện hướng dẫn từng bước: Safari → nút Chia sẻ ⬆️ → *Thêm vào MH chính* → *Thêm*.
- **Mở link trong Zalo / Facebook:** app nhắc mở bằng trình duyệt và có nút sao chép link (trình duyệt trong Zalo không cài được).
- **Máy tính:** có mã QR — quét bằng Camera điện thoại hoặc Zalo để mở app trên điện thoại.
- Có nút **Gửi link** để chia sẻ app cho người khác. Giữ lâu biểu tượng app (Android) để vào nhanh Tra từ, Hình ảnh, Giao tiếp, Kiểm tra.

## Ôn bài của lớp

Mục **📚 Ôn bài của lớp** (trên trang chủ) ôn đúng bài con học trên lớp, theo phiếu ôn tập giáo viên gửi. Hiện có **Unit 4** (kiểm tra 15/12/2026); trang chủ đếm ngược ngày kiểm tra.
1. **Học từ** — 27 từ của bài, có hình và phiên âm theo phiếu; chơi Xem & học, Nghe & chọn hình, Lật hình, Hình này là gì, Xếp chữ.
2. **Hỏi – đáp với cô** — cô giáo ảo đọc câu hỏi (What's your name? / How are you today? / How old are you? / How many … do you have?), con trả lời bằng giọng nói hoặc gõ; app chấm cấu trúc câu, chỉ lỗi (thiếu “s”, foot → feet, thiếu “am”, đếm sai…) và đọc câu đúng để con nói lại.
3. **Thi thử** — 15 câu ngẫu nhiên (nghe chọn hình, nhìn hình chọn từ, đếm số, chọn câu đúng), chấm điểm /10 kèm giải thích từng câu; in được đề + trang đáp án (phần nghe: phụ huynh đọc từ).

Thêm bài mới: thêm một mục vào `LESSONS` trong `lessons.js`.

## Đăng ký / Đăng nhập và Quản trị
- Người dùng đăng ký và đăng nhập bằng **email** hoặc **số điện thoại**, kèm mật khẩu.
- **Người đăng ký đầu tiên** sẽ là quản trị viên (👑).
- Trang **⚙️ Quản trị** dùng để:
  - duyệt, khoá, mở khoá hoặc xoá người dùng;
  - chọn chế độ đăng ký: Mở tự do / Cần duyệt / Đóng;
  - bắt buộc đăng nhập mới dùng được app;
  - thêm quản trị viên;
  - xem tiến độ của từng người.
- Tiến độ học tự đồng bộ giữa điện thoại và máy tính. Khoá API AI không bao giờ được gửi lên.
- Phần này cần Firebase miễn phí. Cách cài xem trong [HUONG-DAN-DANG-NHAP.md](HUONG-DAN-DANG-NHAP.md); luật bảo mật nằm trong `firestore.rules`.
- Khi chưa cài Firebase, app chạy như cũ và không cần đăng nhập.
