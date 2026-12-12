/* =========================================================
   CẤU HÌNH ĐĂNG NHẬP (Firebase)
   - Để trống (null): app chạy như cũ, không cần đăng nhập.
   - Dán cấu hình Firebase vào đây để bật đăng ký / đăng nhập và trang Quản trị.
     Xem hướng dẫn trong file HUONG-DAN-DANG-NHAP.md
   Các giá trị này là công khai theo thiết kế của Firebase (không phải mật khẩu);
   quyền truy cập được bảo vệ bằng luật trong file firestore.rules.
   ========================================================= */

const FIREBASE_CONFIG = null;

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
