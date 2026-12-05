# Christmas Wishes — GitHub Pages + Firebase

Website tạo và gửi lời chúc Giáng Sinh cá nhân hóa. Frontend dùng HTML/CSS/JavaScript ES modules, Three.js/WebGL và Firebase Realtime Database. Không dùng Firebase Storage. Không có backend, Cloud Functions, Firestore hoặc Firebase Hosting.

## Cấu hình Firebase

1. Tạo Firebase project và đăng ký Web App.
2. Bật Realtime Database và Storage.
3. Điền các trường trong `src/firebase-config.js`: apiKey, authDomain, databaseURL, projectId, storageBucket, messagingSenderId, appId.
4. Kiểm tra đúng database URL và storage bucket trong Firebase Console.

**Bảo mật:** Firebase vẫn áp dụng Security Rules. Dự án không tự mở quyền đọc/ghi công khai và không cung cấp Rules tùy chỉnh. Nếu Rules hiện tại từ chối truy cập, thao tác đọc/ghi sẽ thất bại. Không đưa database secret, service-account key hay thông tin quản trị vào frontend. Mật khẩu 4 số được băm SHA-256 ở trình duyệt nhưng đây chỉ là lớp trải nghiệm, không phải xác thực an toàn; không dùng cho nội dung riêng tư.

## GitHub Pages

1. Mở Settings → Pages.
2. Chọn GitHub Actions làm Build and deployment source.
3. Workflow trong `.github/workflows/pages.yml` sẽ triển khai từ nhánh main.
4. Địa chỉ dự án dự kiến: `https://duyqa04122009-debug.github.io/hello/`.

Tệp `404.html` hỗ trợ đường dẫn `/p/ID` khi làm mới trang trên GitHub Pages.

## Sử dụng

- Mở trang chủ, nhập tiêu đề, mật khẩu 4 chữ số, nội dung, tối đa 15 ảnh và nhạc tùy chọn.
- Nhấn Tạo website. Chỉ sau khi Firebase lưu thành công, ứng dụng mới hiện link và QR.
- Ảnh được tải lên Firebase Storage; Realtime Database chỉ lưu URL và thứ tự ảnh.
- URL nhạc phải là URL file âm thanh trực tiếp (MP3/OGG), không phải trang YouTube/Spotify.

## Giới hạn

- Đây là frontend tĩnh, không có tài khoản Admin hoặc backend.
- Thư viện nhạc được cấu hình trong `src/music-library.js`; chưa có giao diện Admin chỉnh sửa từ xa.
- Người tạo có thể xóa ảnh trước khi tải lên; chưa có công cụ sửa website đã tạo.
- Cần cấu hình quyền RTDB và Storage phù hợp trong Firebase Console. Không tự động thay đổi Rules.
