"use client";
import Link from "next/link";
import { useState } from "react";
export default function AdminPage() {
  const [title,setTitle]=useState(""); const [author,setAuthor]=useState(""); const [description,setDescription]=useState("");
  return <main className="inner-page"><header className="topbar"><Link href="/" className="brand"><span className="brand-mark">夢</span><span>MỘNG THƯ CÁC<small>YOUR PRIVATE STORY WORLD</small></span></Link><Link href="/" className="back-link">← Trang chủ</Link></header>
    <section className="admin-panel"><div className="eyebrow muted">CREATOR STUDIO</div><h1>Quản lý thư viện</h1><p>Biểu mẫu minh họa để lên ý tưởng truyện. Bản mẫu hiện chưa lưu dữ liệu lên máy chủ.</p>
    <label>Tên truyện<input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Nhập tên truyện"/></label>
    <label>Tác giả<input value={author} onChange={e=>setAuthor(e.target.value)} placeholder="Tên tác giả"/></label>
    <label>Giới thiệu<textarea value={description} onChange={e=>setDescription(e.target.value)} rows={5} placeholder="Tóm tắt nội dung truyện..."/></label>
    <div className="preview-box"><strong>Xem trước</strong><h3>{title || "Tên truyện của bạn"}</h3><span>{author || "Tác giả"}</span><p>{description || "Phần giới thiệu sẽ hiển thị ở đây."}</p></div>
    <p className="admin-warning">Lưu ý: Để đăng truyện thật và quản trị riêng tư, cần kết nối cơ sở dữ liệu và xác thực quản trị viên. Không nhập mật khẩu hoặc thông tin nhạy cảm vào bản demo này.</p>
    </section><footer><Link href="/" className="footer-brand">夢 MỘNG THƯ CÁC</Link><span>Creator Studio</span></footer></main>;
}
