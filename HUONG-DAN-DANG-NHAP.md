# Bật Đăng ký / Đăng nhập và trang Quản trị

App dùng **Firebase** của Google để lưu tài khoản. Gói miễn phí (Spark) đủ dùng cho gia đình hoặc lớp học: mỗi ngày được 50.000 lượt đọc và 20.000 lượt ghi. Bạn **không cần thẻ thanh toán**.

Khi chưa cài Firebase, app vẫn chạy như cũ và không cần đăng nhập.

Cài một lần, mất khoảng 10 phút.

---

## 1. Tạo dự án Firebase
1. Vào **https://console.firebase.google.com** và đăng nhập bằng tài khoản Google của bạn.
2. Bấm **Create a project** (Tạo dự án) và đặt tên, ví dụ `hoc-tieng-anh`.
3. Tắt **Google Analytics** (không cần), rồi bấm **Create project**.

## 2. Bật đăng nhập bằng Email / Mật khẩu
1. Ở menu bên trái, chọn **Build → Authentication**, rồi bấm **Get started**.
2. Mở thẻ **Sign-in method**, chọn **Email/Password**, bật dòng đầu tiên (Enable), rồi bấm **Save**.

> Người dùng đăng ký bằng **số điện thoại** cũng dùng cách này: số điện thoại cộng với mật khẩu. App không gửi tin nhắn SMS, vì SMS của Firebase phải trả phí.

## 3. Tạo cơ sở dữ liệu
1. Chọn **Build → Firestore Database**, rồi bấm **Create database**.
2. Ở mục **Location**, chọn `asia-southeast1 (Singapore)` cho nhanh. Bấm **Next**.
3. Chọn **Start in production mode**, rồi bấm **Create**.
4. Mở thẻ **Rules**. Xoá hết nội dung đang có.
5. Mở file **`firestore.rules`** trong thư mục app, dán **toàn bộ** nội dung vào, rồi bấm **Publish**.

> Đây là bước bảo mật quan trọng. Nhờ luật này, người dùng thường không thể tự duyệt mình, không đọc được dữ liệu của người khác và không tự cho mình làm quản trị viên.

## 4. Lấy cấu hình và dán vào app
1. Bấm biểu tượng **⚙️ → Project settings**, rồi kéo xuống mục **Your apps**.
2. Bấm biểu tượng **`</>`** (Web), đặt tên app rồi bấm **Register app**. Không cần chọn Firebase Hosting.
3. Firebase hiện một đoạn mã có `const firebaseConfig = { apiKey: …, authDomain: …, … }`. **Sao chép phần trong dấu `{ … }`.**
4. Mở file **`firebase-config.js`**. Thay dòng `const FIREBASE_CONFIG = null;` bằng:
   ```js
   const FIREBASE_CONFIG = {
     apiKey: "…",
     authDomain: "…firebaseapp.com",
     projectId: "…",
     storageBucket: "…",
     messagingSenderId: "…",
     appId: "…"
   };
   ```
5. Đẩy lên GitHub. Bạn cũng có thể gửi đoạn cấu hình này cho Claude để nó dán giúp.

> Các giá trị này **không phải mật khẩu**. Firebase thiết kế để chúng nằm công khai trong trang web. Dữ liệu được bảo vệ bằng luật ở bước 3.

## 5. Cho phép tên miền của app
Vào **Authentication → Settings → Authorized domains**, bấm **Add domain** và thêm `langtusonghanh9x-boop.github.io`.

## 6. Tạo tài khoản quản trị viên (làm ngay)
1. Mở app, bấm **👤 Tài khoản**, chọn **Đăng ký** và tạo tài khoản bằng email của bạn.
2. **Người đăng ký đầu tiên sẽ tự động là quản trị viên (👑 chủ app).** Vì vậy hãy đăng ký ngay sau khi dán cấu hình, trước khi gửi link app cho người khác.
3. Trong **Tài khoản**, bấm **⚙️ Quản trị** để vào trang quản lý.

---

## Trang Quản trị làm được gì

| Việc | Cách làm |
|---|---|
| Chọn chế độ đăng ký | 🟢 **Mở tự do**: đăng ký xong dùng được ngay. 🟡 **Cần duyệt** (mặc định): người mới phải chờ bạn duyệt. 🔴 **Đóng đăng ký**: không nhận người mới. |
| Bắt buộc đăng nhập | Đang **luôn bật** (dòng `ALWAYS_REQUIRE_LOGIN = true` trong `firebase-config.js`): ai chưa đăng nhập, chưa được duyệt hoặc bị khoá thì không học được. Đổi thành `false` nếu muốn bật / tắt trong trang Quản trị. |
| Duyệt người mới | Bấm **✔ Duyệt**, hoặc **Duyệt tất cả**. |
| Khoá / Mở khoá | Người bị khoá không dùng được app (nếu bật “Bắt buộc đăng nhập”) và không đồng bộ được nữa. |
| Xoá | Xoá người đó khỏi danh sách, kèm tiến độ đã đồng bộ. Nếu đăng ký còn mở, họ có thể đăng ký lại; muốn chặn hẳn thì dùng **Khoá**. |
| Thêm quản trị viên | Chỉ chủ app làm được: bấm **🛡️ Cho làm QT** cho người tin cậy (ví dụ giáo viên khác). |
| Xem tiến độ | Mỗi người có ⭐ sao, 🔥 chuỗi ngày học, 📚 số từ đã học, ngày đăng ký và ngày vào gần nhất. |

## Người dùng
- Đăng ký bằng **email** hoặc **số điện thoại** (ví dụ `0912345678`) cùng mật khẩu từ 6 ký tự.
- Tiến độ học tự đồng bộ giữa điện thoại và máy tính khi đăng nhập cùng tài khoản.
- **Khoá API AI không bao giờ được gửi lên.** Khoá chỉ nằm trên máy của từng người.
- Quên mật khẩu:
  - Tài khoản **email**: bấm **Quên mật khẩu?** để nhận email đặt lại.
  - Tài khoản **số điện thoại**: quản trị viên vào Firebase → **Authentication → Users**, xoá tài khoản đó, rồi bấm 🗑 trong trang Quản trị. Sau đó người dùng đăng ký lại bằng cùng số điện thoại.
