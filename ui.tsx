'use client';
import {useEffect,useState} from 'react';
import {supabase} from '@/lib/supabase';
export default function WorkCommunity({workId}:{workId:string}){
 const [user,setUser]=useState<any>(null),[comments,setComments]=useState<any[]>([]),[text,setText]=useState(''),[rating,setRating]=useState(5),[note,setNote]=useState('');
 async function load(){if(!supabase)return;const {data:{user}}=await supabase.auth.getUser();setUser(user);const {data}=await supabase.from('comments').select('id,content,created_at,profiles(display_name)').eq('work_id',workId).order('created_at',{ascending:false});setComments(data||[])}
 useEffect(()=>{load()},[workId]);
 async function submit(e:any){e.preventDefault();if(!supabase||!user){setNote('Vui lòng đăng nhập để đánh giá và bình luận.');return;}const {error}=await supabase.from('reviews').upsert({work_id:workId,user_id:user.id,rating,comment:''},{onConflict:'work_id,user_id'});setNote(error?error.message:'Đã lưu đánh giá.');}
 async function comment(e:any){e.preventDefault();if(!supabase||!user){setNote('Vui lòng đăng nhập để bình luận.');return;}const {error}=await supabase.from('comments').insert({work_id:workId,user_id:user.id,content:text});setNote(error?error.message:'Đã đăng bình luận.');if(!error){setText('');load()}}
 return <section className="community"><h2>Đánh giá tác phẩm</h2><form onSubmit={submit}><label>Điểm số <select value={rating} onChange={e=>setRating(Number(e.target.value))}>{[5,4,3,2,1].map(n=><option key={n} value={n}>{n} sao</option>)}</select></label><button className="primary-button">Gửi đánh giá</button></form><h2>Bình luận độc giả</h2><form onSubmit={comment}><textarea required maxLength={3000} value={text} onChange={e=>setText(e.target.value)} placeholder="Chia sẻ cảm nhận của bạn..."/><button className="primary-button">Đăng bình luận</button></form><p>{note}</p>{comments.map(c=><article className="comment-card" key={c.id}><strong>{c.profiles?.display_name||'Độc giả'}</strong><p>{c.content}</p></article>)}</section>
}
