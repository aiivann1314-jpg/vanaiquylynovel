import Link from 'next/link';
import {notFound} from 'next/navigation';
import {supabase} from '@/lib/supabase';
import WorkCommunity from './ui';
export const dynamic='force-dynamic';
export default async function WorkPage({params}:{params:{id:string}}){
 if(!supabase) return <main className="inner-page"><p>Hãy cấu hình Supabase để xem tác phẩm.</p></main>;
 const {data:work}=await supabase.from('works').select('*,profiles(display_name),chapters(*)').eq('id',params.id).eq('status','published').maybeSingle();
 if(!work)notFound();
 const {data:reviews}=await supabase.from('reviews').select('rating').eq('work_id',params.id);
 const avg=reviews?.length?reviews.reduce((s,r)=>s+r.rating,0)/reviews.length:0;
 return <main className="inner-page"><header className="topbar"><Link href="/" className="brand"><span className="brand-mark">☾</span><span>VANAIQUYLY.NOVEL<small>YOUR STORY UNIVERSE</small></span></Link><Link href="/" className="back-link">← Trang chủ</Link></header><section className="chapter-list"><div className="eyebrow muted">{work.work_type==='novel'?'TRUYỆN CHỮ':work.work_type==='audio'?'TRUYỆN AUDIO':'TRUYỆN TRANH'}</div><h1>{work.title}</h1><p>Tác giả: {work.profiles?.display_name||'Ẩn danh'}</p><p>{work.description}</p><p>★ {avg.toFixed(1)} / 5 · {reviews?.length||0} đánh giá</p><h2>Nội dung tác phẩm</h2>{(work.chapters||[]).sort((a:any,b:any)=>a.chapter_number-b.chapter_number).map((c:any)=><article className="chapter-row" key={c.id}><strong>{c.title}</strong>{c.body&&<p>{c.body}</p>}{c.media_url&&(c.media_kind==='audio'?<audio controls src={c.media_url}/>:<img src={c.media_url} alt={c.title} style={{maxWidth:'100%'}}/>)}</article>)}<WorkCommunity workId={params.id}/></section></main>
}
