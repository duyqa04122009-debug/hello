# Christmas Wishes — GitHub Pages + Firebase

Website tạo và gửi lời chúc Giáng Sinh cá nhân hóa, dùng HTML/CSS/JavaScript, Three.js/WebGL và Firebase Realtime Database.

## Cấu hình Firebase

1. Tạo Firebase project và đăng ký một Web App.
2. Bật **Realtime Database** trong Firebase Console.
3. Điền cấu hình Web App vào `src/firebase-config.js`: `apiKey`, `authDomain`, `databaseURL`, `projectId`, `messagingSenderId`, `appId`.
4. Không cần bật Firebase Storage; website không tải ảnh lên.
5. Firebase Security Rules vẫn phải được thiết lập phù hợp. Không mở quyền đọc/ghi công khai chỉ để tránh lỗi và không đưa database secret hoặc service-account key vào frontend.

## Triển khai GitHub Pages

1. Vào **Settings → Pages** trong repository.
2. Chọn **GitHub Actions** làm nguồn triển khai nếu workflow Pages đã có; hoặc chọn nhánh `main`, thư mục `/(root)`.
3. Chờ GitHub Pages hoàn tất triển khai.

URL dự án có dạng `https://USERNAME.github.io/REPOSITORY/`. File `404.html` hỗ trợ đường dẫn lời chúc `/p/ID`.

## Tạo lời chúc

Mở website, nhập tiêu đề, mật khẩu 4 chữ số, lời nhắn và nhạc tùy chọn. Khi tạo thành công, website lưu bản ghi vào Realtime Database và tạo link cùng mã QR.

**Mỗi link lời chúc có hiệu lực trong 7 ngày kể từ lúc tạo.** Sau thời hạn đó, người mở link sẽ thấy thông báo “Link đã hết hạn”. Link chính của GitHub Pages không hết hạn.

## Giới hạn cần biết

- Không còn tính năng tải ảnh lên và không cần Firebase Storage.
- Hết hạn được kiểm tra ở phía trình duyệt khi mở link. Dữ liệu cũ vẫn còn trong Realtime Database; cần xóa riêng nếu muốn dọn dữ liệu.
- Mật khẩu 4 số được băm SHA-256 ở trình duyệt nhưng đây không phải hệ thống bảo mật mạnh. Không lưu nội dung nhạy cảm.
- Đây là frontend tĩnh, không có xác thực quản trị thực sự.
