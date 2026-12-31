import Link from "next/link";
import { notFound } from "next/navigation";
import { stories } from "@/lib/stories";

export function generateStaticParams() {
  return stories.flatMap(s => s.chapterTitles.map((_, i) => ({ slug: s.slug, number: String(i+1) })));
}
export default function ChapterPage({ params }: { params: { slug: string; number: string } }) {
  const story = stories.find(s => s.slug === params.slug);
  const index = Number(params.number) - 1;
  if (!story || !story.chapterTitles[index]) notFound();
  const title = story.chapterTitles[index];
  const previous = index > 0 ? `/truyen/${story.slug}/chuong/${index}` : null;
  const next = index < story.chapterTitles.length - 1 ? `/truyen/${story.slug}/chuong/${index+2}` : null;
  return <main className="reader-page">
    <header className="reader-top"><Link href="/" className="brand"><span className="brand-mark">夢</span><span>MỘNG THƯ CÁC<small>YOUR PRIVATE STORY WORLD</small></span></Link><Link href={`/truyen/${story.slug}`} className="back-link">Mục lục</Link></header>
    <article className="reader"><div className="eyebrow muted">{story.title}</div><h1>Chương {index+1}: {title}</h1><div className="reader-rule"/>
      <p className="sample-note">Đây là nội dung mẫu. Bạn có thể thay phần văn bản bên dưới bằng nội dung chương truyện của mình.</p>
      <p>Ánh nắng đầu ngày len qua khung cửa, để lại một vệt sáng dịu dàng trên trang sách còn bỏ ngỏ. Ngoài kia, thành phố vẫn thức dậy theo nhịp sống quen thuộc, nhưng trong căn phòng yên tĩnh này, thời gian dường như trôi chậm hơn.</p>
      <p>Có những câu chuyện bắt đầu bằng một cuộc gặp gỡ tình cờ. Cũng có những câu chuyện đã được định sẵn từ rất lâu, chỉ chờ đúng khoảnh khắc để mở ra.</p>
      <p>Và hôm nay, một chương mới chính thức bắt đầu.</p>
      <div className="reader-controls">{previous ? <Link href={previous}>← Chương trước</Link> : <span/>}<Link href={`/truyen/${story.slug}`}>Mục lục</Link>{next ? <Link href={next}>Chương sau →</Link> : <span/>}</div>
    </article>
  </main>;
}
