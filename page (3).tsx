import Link from "next/link";
import { notFound } from "next/navigation";
import { stories } from "@/lib/stories";

export function generateStaticParams() { return stories.map(s => ({ slug: s.slug })); }

export default function StoryPage({ params }: { params: { slug: string } }) {
  const story = stories.find(s => s.slug === params.slug);
  if (!story) notFound();
  return <main className="inner-page">
    <header className="topbar"><Link href="/" className="brand"><span className="brand-mark">夢</span><span>MỘNG THƯ CÁC<small>YOUR PRIVATE STORY WORLD</small></span></Link><Link href="/" className="back-link">← Về thư viện</Link></header>
    <section className="story-detail">
      <div className={`detail-cover cover ${story.cover}`}><span className="cover-kicker">MỘNG THƯ CÁC</span><strong>{story.coverTitle}</strong><span className="cover-bottom">{story.genre}</span></div>
      <div className="detail-copy"><div className="eyebrow muted">{story.genre} · {story.status}</div><h1>{story.title}</h1><p className="byline">Tác giả: {story.author}</p><p>{story.description}</p><div className="detail-stats"><span>{story.chapters} chương</span><span>{story.status}</span></div><a className="primary-button" href="#chapters">Đọc truyện <span>→</span></a></div>
    </section>
    <section className="chapter-list" id="chapters"><div className="section-heading"><div><div className="eyebrow muted">CONTENTS</div><h2>Danh sách chương</h2></div></div>
      {story.chapterTitles.map((title, i)=><Link className="chapter-row" href={`/truyen/${story.slug}/chuong/${i+1}`} key={title}><span>Chương {i+1}</span><strong>{title}</strong><span>Đọc →</span></Link>)}
    </section>
    <footer><Link href="/" className="footer-brand">夢 MỘNG THƯ CÁC</Link><span>Không gian truyện riêng của bạn.</span><span>© 2026</span></footer>
  </main>;
}
