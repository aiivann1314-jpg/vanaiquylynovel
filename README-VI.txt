VANAIQUYLY.NOVEL — BẢN ĐÃ SỬA

BỘ FILE
- index.html: giao diện và các cửa sổ chức năng
- style.css: giao diện responsive
- app.js: đăng nhập, đăng ký, truyện, chương, đánh giá, bình luận, yêu thích, tủ sách, bảng xếp hạng và quản trị
- supabase-schema.sql: cấu trúc dữ liệu, quyền truy cập và bộ đếm lượt đọc/yêu thích

KẾT NỐI
Bản app.js đã điền Project URL và Publishable key công khai của dự án Supabase đã cung cấp. Không cần điền lại khóa.

CẬP NHẬT GITHUB / VERCEL
1. Mở repository GitHub đang kết nối với Vercel.
2. Thay nội dung đúng 4 file: index.html, app.js, style.css, supabase-schema.sql bằng các file trong bộ này. Giữ nguyên tên file.
3. Commit changes. Vercel sẽ tự triển khai nếu đã kết nối repository.
4. Mở website và tải lại mạnh (Ctrl+Shift+R).

DATABASE
Bạn đã chạy SQL và tạo bảng trước đó. File supabase-schema.sql trong bộ này có thể chạy lại để bổ sung/cập nhật policy, hàm tăng lượt đọc và bộ đếm yêu thích. Mở Supabase SQL Editor, dán toàn bộ file rồi Run.

TẠO OWNER
Sau khi đăng ký tài khoản trên website, mở Supabase SQL Editor và chạy câu lệnh sau, thay email bằng email tài khoản của bạn:
update public.profiles set role='owner' where id=(select id from auth.users where email='EMAIL_CUA_BAN');
Sau đó đăng xuất và đăng nhập lại website.

LƯU Ý
- Chỉ dùng publishable/anon key ở frontend. Không bao giờ đưa service_role/secret key lên GitHub.
- Tính năng đăng ký có thể yêu cầu xác nhận email tùy cấu hình Supabase Authentication.
- Đây là bộ mã frontend + schema; cần cập nhật đủ file lên đúng repository thì website đang deploy mới nhận bản sửa.


=== TINH NANG AUDIO ===
- Tác giả có thể đính kèm audio MP3/M4A/WAV tối đa 50 MB khi đăng chương.
- Độc giả nghe audio bằng trình phát ngay trong trang đọc chương.
- Trước khi dùng tính năng audio, mở Supabase > SQL Editor > New query, dán nội dung file audio-storage-setup.sql rồi bấm Run. Không cần chạy lại toàn bộ schema cũ.
