import Link from 'next/link';
import { supabase } from '@/lib/supabase';
export const dynamic='force-dynamic';
export default async function Ranking(){
 const {data}=supabase?await supabase.from('works').select('id,title,work_type,profiles(display_name),reviews(rating)').eq('status','published').limit(100):{data:[] as any[]};
 const rows=(data||[]).map((w:any)=>({...w,avg:w.reviews?.length?w.reviews.reduce((s:number,r:any)=>s+r.rating,0)/w.reviews.length:0,count:w.reviews?.length||0})).sort((a:any,b:any)=>b.avg-a.avg||b.count-a.count);
 return <main className="inner-page"><header className="topbar"><Link href="/" className="brand"><span className="brand-mark">☾</span><span>VANAIQUYLY.NOVEL<small>YOUR STORY UNIVERSE</small></span></Link><Link href="/" className="back-link">← Trang chủ</Link></header><section className="chapter-list"><div className="eyebrow muted">COMMUNITY FAVORITES</div><h1>Bảng xếp hạng tác phẩm</h1><p>Những tác phẩm được độc giả đánh giá cao.</p>{rows.length?rows.map((w:any,i:number)=><Link className="chapter-row" href={`/tac-pham/${w.id}`} key={w.id}><span>#{i+1}</span><strong>{w.title}</strong><span>★ {w.avg.toFixed(1)} · {w.count} đánh giá</span></Link>):<p>Chưa có tác phẩm công khai. Hãy quay lại sau nhé.</p>}</section></main>
}
