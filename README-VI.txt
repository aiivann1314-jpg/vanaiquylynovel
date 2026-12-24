VANAIQUYLY.NOVEL — BỘ MÃ WEBSITE

Bản này đã có giao diện responsive và mã nguồn cho:
- Đăng ký / đăng nhập bằng email, mật khẩu
- Hồ sơ thành viên và phân quyền reader / author / admin / owner
- Đăng truyện ở trạng thái chờ duyệt
- OWNER/ADMIN duyệt hoặc từ chối truyện
- Đăng chương, đọc chương
- Đánh giá 1–5 sao, bình luận
- Danh mục, tìm kiếm và bảng xếp hạng theo lượt đọc / điểm đánh giá / yêu thích (lượt yêu thích sẽ được hoàn thiện thêm)

QUAN TRỌNG:
Đây chưa phải website đã kết nối dữ liệu. Để các tài khoản, truyện, chương và bình luận lưu thật trên mạng, cần kết nối Supabase theo hướng dẫn dưới đây.

BƯỚC 1 — TẠO DATABASE
1. Mở https://supabase.com và đăng ký/đăng nhập.
2. Tạo project mới, đặt tên VANAIQUYLY-NOVEL.
3. Chờ project khởi tạo xong.
4. Vào SQL Editor → New query.
5. Mở file supabase-schema.sql trong bộ mã này, sao chép toàn bộ và Run.

BƯỚC 2 — LẤY KHÓA KẾT NỐI
1. Trong Supabase, vào Project Settings → API (hoặc API Keys).
2. Sao chép Project URL.
3. Sao chép anon/public key (không dùng service_role/secret key).
4. Mở app.js, thay:
   YOUR_SUPABASE_URL bằng Project URL.
   YOUR_SUPABASE_ANON_KEY bằng anon/public key.
5. Lưu app.js.

BƯỚC 3 — TẠO TÀI KHOẢN OWNER
1. Deploy website và mở trang web.
2. Đăng ký tài khoản bằng email riêng của bạn.
3. Quay lại Supabase → SQL Editor.
4. Chạy câu lệnh dưới đây, thay email thành email bạn vừa đăng ký:

   update public.profiles
   set role='owner'
   where email='EMAIL_CUA_BAN';

5. Đăng xuất rồi đăng nhập lại website. Menu sẽ xuất hiện mục “Quản trị website”.
6. Không chia sẻ mật khẩu hoặc khóa secret/service_role. Không tự cấp OWNER cho người khác.

BƯỚC 4 — ĐƯA LÊN GITHUB / VERCEL
1. Giải nén file ZIP.
2. Đưa 4 file trong thư mục lên repository GitHub vanaiquyly.novel mà bạn đã tạo.
3. Trên Vercel, mở project đã import từ GitHub. Nếu project chưa được tạo, chọn Add New → Project → Import repository.
4. Với bản này không cần Build Command; Framework Preset chọn Other, Output Directory để trống hoặc ./ .
5. Nhấn Deploy. Mỗi lần cập nhật file và commit lên GitHub, Vercel sẽ tự deploy lại.

BẢO MẬT VÀ LƯU Ý
- Chỉ anon/public key được phép nằm trong app.js. Tuyệt đối không đưa service_role key vào mã nguồn trình duyệt.
- RLS trong SQL là lớp bảo vệ dữ liệu. Vai trò OWNER phải được cấp từ SQL Editor, không cấp qua form đăng ký.
- Bản hiện tại là bộ khung MVP. Chưa có tải ảnh bìa trực tiếp, quên mật khẩu, theo dõi tác giả, báo cáo vi phạm, phân trang, bộ lọc nâng cao và thống kê lượt đọc chống gian lận.
- Bảng xếp hạng “yêu thích” đang dùng trường likes_count; nút thích và bảng lưu yêu thích sẽ được bổ sung ở bản tiếp theo.
- Để website công khai an toàn, chủ website cần có quy định nội dung và quy trình xử lý báo cáo.
