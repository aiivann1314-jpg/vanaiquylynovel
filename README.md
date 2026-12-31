# VANAIQUYLY.NOVEL
Website cộng đồng đọc và đăng tác phẩm: truyện chữ, audio, truyện tranh; đánh giá, bình luận và bảng xếp hạng. Giao diện xanh dương nhạt – trắng – hồng pastel, trăng sao.

## 1. Chạy website
- Cài Node.js LTS.
- `npm install`
- Sao chép `.env.example` thành `.env.local`, điền Supabase URL và anon key.
- `npm run dev` → http://localhost:3000

## 2. Bật database và phân quyền
1. Tạo project Supabase.
2. Mở SQL Editor, chạy toàn bộ `supabase/schema.sql`.
3. Đăng ký tài khoản cá nhân của bạn trên website.
4. Trong SQL Editor, cấp quyền chủ website bằng email đã đăng ký:
   `update public.profiles set role='owner' where id=(select id from auth.users where email='EMAIL_CUA_BAN');`
5. Chủ website có thể quản lý nội dung qua Supabase Dashboard; chính sách RLS cho phép owner xem/sửa/xóa tác phẩm và kiểm duyệt bình luận. Không chia sẻ service-role key.

## 3. Tính năng trong bản này
- Đăng ký/đăng nhập Google và số điện thoại OTP (cần cấu hình provider).
- Tài khoản độc giả có thể bật chế độ tác giả.
- Tác giả tạo tác phẩm, chọn truyện chữ/audio/truyện tranh, lưu bản nháp và xuất bản.
- Trang tác phẩm có danh sách chương, đánh giá sao và bình luận.
- Bảng xếp hạng theo điểm đánh giá trung bình, sau đó theo số lượt đánh giá.
- Supabase Storage bucket `novel-media` được tạo bởi SQL để lưu ảnh/audio.

## 4. Lưu ý quan trọng
Đây là nền tảng khởi đầu có database và chính sách bảo mật RLS, nhưng giao diện quản lý chương và tải file media cần được nối thêm trước khi vận hành quy mô lớn. Bản hiện tại tạo và xuất bản đầu tác phẩm; chưa có giao diện upload audio/tranh, trình soạn chương nâng cao, trang quản trị kiểm duyệt đầy đủ, báo cáo vi phạm hay chống spam. Các tính năng đăng nhập Google/SMS cần bật provider trong Supabase; SMS có thể mất phí.

## 5. Google / SMS / Vercel
- Supabase → Authentication → Providers: bật Google và Phone.
- Google OAuth callback URL lấy trong Supabase, thêm vào Google Cloud OAuth Client.
- Supabase → Authentication → URL Configuration: thêm localhost và domain Vercel.
- Vercel → Project Settings → Environment Variables: thêm `NEXT_PUBLIC_SUPABASE_URL` và `NEXT_PUBLIC_SUPABASE_ANON_KEY`, sau đó redeploy.
