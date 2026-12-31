"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Search, BookOpen, Sparkles, ChevronRight, Feather, LogIn } from "lucide-react";
import { stories } from "@/lib/stories";

export default function Home() {
  const [query, setQuery] = useState("");
  const [genre, setGenre] = useState("Tất cả");
  const genres = ["Tất cả", "Đam mỹ", "Hiện đại", "Cổ trang", "Huyền huyễn", "Đô thị"];
  const filtered = useMemo(() => stories.filter(s =>
    (genre === "Tất cả" || s.genre === genre) &&
    (s.title + s.author + s.description).toLowerCase().includes(query.toLowerCase())
  ), [query, genre]);

  return <main>
    <header className="topbar">
      <Link href="/" className="brand"><span className="brand-mark">夢</span><span>VANAIQUYLY.NOVEL<small>A LITTLE UNIVERSE OF STORIES</small></span></Link>
      <nav><a href="#library">Thư viện</a><a href="#about">Giới thiệu</a><Link className="admin-link" href="/dang-nhap"><LogIn size={14}/> Đăng nhập</Link></nav>
    </header>

    <section className="hero">
      <div className="hero-glow" />
      <div className="hero-copy">
        <div className="eyebrow"><Sparkles size={14}/> MỘT THẾ GIỚI THUỘC VỀ BẠN</div>
        <h1>Nơi những câu chuyện<br/><em>được viết nên.</em></h1>
        <p>Một góc nhỏ dành riêng cho những câu chuyện bạn yêu thích — nơi mỗi chương truyện đều mở ra một thế giới mới.</p>
        <a className="primary-button" href="#library">Khám phá thư viện <ChevronRight size={17}/></a>
      </div>
      <div className="hero-art"><div className="moon"/><div className="book-illustration"><span>夢</span><small>STORIES<br/>UNFOLD</small></div><div className="art-caption">VOL. 01&nbsp; — &nbsp;THE BEGINNING</div></div>
    </section>

    <section className="library section-wrap" id="library">
      <div className="section-heading"><div><div className="eyebrow muted">THE COLLECTION</div><h2>Thư viện truyện</h2><p>Chọn một câu chuyện để bắt đầu hành trình.</p></div><div className="search-box"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Tìm tên truyện, tác giả..."/></div></div>
      <div className="filters">{genres.map(g=><button key={g} onClick={()=>setGenre(g)} className={genre===g?"active":""}>{g}</button>)}</div>
      <div className="story-grid">{filtered.map(story=><Link href={`/truyen/${story.slug}`} className="story-card" key={story.slug}>
        <div className={`cover ${story.cover}`}><span className="cover-kicker">VANAIQUYLY.NOVEL</span><strong>{story.coverTitle}</strong><span className="cover-bottom">{story.genre} · {story.status}</span></div>
        <div className="story-info"><div className="story-meta">{story.genre}<span>·</span>{story.status}</div><h3>{story.title}</h3><p>{story.description}</p><div className="story-foot"><span><Feather size={13}/> {story.author}</span><span>{story.chapters} chương</span></div></div>
      </Link>)}</div>
      {filtered.length===0 && <div className="empty">Chưa tìm thấy truyện phù hợp.</div>}
    </section>

    <section className="quote-band" id="about"><BookOpen size={22}/><p>“Mỗi câu chuyện là một cánh cửa. Mỗi người đọc là một người lữ hành.”</p><span>— VANAIQUYLY.NOVEL —</span></section>
    <footer><Link href="/" className="footer-brand">夢 VANAIQUYLY.NOVEL</Link><span>Không gian truyện riêng của bạn.</span><span>© 2026 · Made for stories</span></footer>
  </main>;
}
