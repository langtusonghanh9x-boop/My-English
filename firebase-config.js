/* =========================================================
   CẤU HÌNH ĐĂNG NHẬP (Firebase)
   - Để trống (null): app chạy như cũ, không cần đăng nhập.
   - Dán cấu hình Firebase vào đây để bật đăng ký / đăng nhập và trang Quản trị.
     Xem hướng dẫn trong file HUONG-DAN-DANG-NHAP.md
   Các giá trị này là công khai theo thiết kế của Firebase (không phải mật khẩu);
   quyền truy cập được bảo vệ bằng luật trong file firestore.rules.
   ========================================================= */

const FIREBASE_CONFIG = {
  apiKey: "AIzaSyBgAt9vQcA3QidpHF0lCr1T-mgBotpFzS4",
  authDomain: "hoc-tieng-anh-142bb.firebaseapp.com",
  projectId: "hoc-tieng-anh-142bb",
  storageBucket: "hoc-tieng-anh-142bb.firebasestorage.app",
  messagingSenderId: "1013562337357",
  appId: "1:1013562337357:web:68ea639ead0f6e26791404"
};

// true = phải đăng nhập (và được duyệt) mới được học — luôn áp dụng, kể cả trên máy mới mở lần đầu.
// false = để quản trị viên tự bật / tắt trong trang Quản trị.
const ALWAYS_REQUIRE_LOGIN = true;

/* Ví dụ sau khi dán (thay bằng giá trị của bạn):
  const FIREBASE_CONFIG = {
  apiKey: "AIza…",
  authDomain: "ten-du-an.firebaseapp.com",
  projectId: "ten-du-an",
  storageBucket: "ten-du-an.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123"
};
*/
