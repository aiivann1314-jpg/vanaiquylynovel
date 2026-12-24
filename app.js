// VANAIQUYLY.NOVEL — Supabase client
// Điền URL và anon key của dự án Supabase trong hai dòng bên dưới.
const SUPABASE_URL = "https://szigcoohkpdmzyobcpge.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_h8O-K1Y39aJ0_TgYNGfPvA_44P-efnC";
const configured = SUPABASE_URL.startsWith("https://") && !SUPABASE_URL.includes("YOUR_") && !SUPABASE_ANON_KEY.includes("YOUR_");
const db = configured ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;
let currentUser = null, profile = null, stories = [], selectedCategory = "Tất cả", rankMode = "views", authMode = "login", activeStory = null, adminMode = "pending";

const $ = id => document.getElementById(id);
const toast = msg => { const el=$("toast"); el.textContent=msg; el.classList.remove("hidden"); setTimeout(()=>el.classList.add("hidden"),3200); };
const show = id => $(id).classList.remove("hidden");
const hide = id => $(id).classList.add("hidden");
const esc = s => String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const cover = s => s.cover_url ? `<img src="${esc(s.cover_url)}" alt="" onerror="this.style.display='none'">` : `<span class="cover-placeholder">V.</span>`;
const requireDb = () => { if(!db){toast("Website chưa kết nối Supabase. Hãy hoàn tất thiết lập trong README.");return false;} return true; };

async function init(){
  if(!db){ renderStories(); $("storyGrid").innerHTML='<div class="empty-state">Chào mừng đến VANAIQUYLY.NOVEL. Website đã có giao diện; hãy kết nối Supabase theo file README để bật đăng nhập, đăng truyện và bình luận.</div>'; $("rankingList").innerHTML='<div class="empty-state">Bảng xếp hạng sẽ hiển thị sau khi kết nối cơ sở dữ liệu.</div>'; return; }
  const {data:{session}}=await db.auth.getSession(); if(session) await setUser(session.user);
  db.auth.onAuthStateChange(async (_event,session)=>{ if(session) await setUser(session.user); else {currentUser=null;profile=null;updateAccount();} });
  await loadStories(); await loadStats();
}
async function setUser(user){ currentUser=user; const {data}=await db.from("profiles").select("*").eq("id",user.id).single(); profile=data; updateAccount(); }
function updateAccount(){
  $("loginBtn").classList.toggle("hidden",!!currentUser); $("signupBtn").classList.toggle("hidden",!!currentUser); $("userMenu").classList.toggle("hidden",!currentUser);
  if(currentUser){$("userName").textContent=profile?.display_name||currentUser.email.split("@")[0]; $("adminBtn").classList.toggle("hidden",profile?.role!=="owner"&&profile?.role!=="admin");}
}
async function loadStories(){
  if(!db)return;
  const {data,error}=await db.from("stories").select("*,profiles(display_name),ratings(rating)").eq("status","published").order("created_at",{ascending:false});
  if(error){console.error(error);return;}
  stories=(data||[]).map(s=>({...s,author_name:s.profiles?.display_name||"Tác giả ẩn danh",rating_avg:s.ratings?.length?s.ratings.reduce((a,b)=>a+b.rating,0)/s.ratings.length:0,likes_count:s.likes_count||0}));
  renderStories(); renderRanking();
}
function renderStories(){
  const q=($("searchInput")?.value||"").toLowerCase();
  const filtered=stories.filter(s=>(selectedCategory==="Tất cả"||s.category===selectedCategory)&&(`${s.title} ${s.author_name} ${s.description} ${(s.tags||[]).join(" ")}`).toLowerCase().includes(q));
  $("storyCount").textContent=`${filtered.length} tác phẩm`;
  $("storyGrid").innerHTML=filtered.length?filtered.map(s=>`<article class="story-card" data-story="${s.id}"><div class="cover">${cover(s)}</div><div class="story-info"><h4>${esc(s.title)}</h4><div class="story-author">bởi ${esc(s.author_name)}</div><span class="story-tag">${esc(s.category)}</span><p class="story-desc">${esc(s.description)}</p><div class="story-meta"><span>◉ ${s.views_count||0} lượt đọc</span><span>★ ${s.rating_avg.toFixed(1)}</span></div></div></article>`).join(""):'<div class="empty-state">Chưa tìm thấy tác phẩm phù hợp.</div>';
  document.querySelectorAll("[data-story]").forEach(el=>el.addEventListener("click",()=>openStory(el.dataset.story)));
}
function renderRanking(){
  const sorted=[...stories].sort((a,b)=>rankMode==="rating"?b.rating_avg-a.rating_avg:rankMode==="likes"?(b.likes_count||0)-(a.likes_count||0):(b.views_count||0)-(a.views_count||0)).slice(0,8);
  $("rankingList").innerHTML=sorted.length?sorted.map((s,i)=>`<div class="rank-row" data-story="${s.id}"><b class="rank-number">${String(i+1).padStart(2,"0")}</b><div class="rank-cover">${cover(s)}</div><div class="rank-detail"><b>${esc(s.title)}</b><small>${esc(s.author_name)} · ${esc(s.category)}</small></div><span class="rank-score">${rankMode==="rating"?"★ "+s.rating_avg.toFixed(1):rankMode==="likes"?"♥ "+(s.likes_count||0):"◉ "+(s.views_count||0)}</span></div>`).join(""):'<div class="empty-state">Chưa có tác phẩm để xếp hạng.</div>';
  document.querySelectorAll("#rankingList [data-story]").forEach(el=>el.addEventListener("click",()=>openStory(el.dataset.story)));
}
async function loadStats(){
  const [a,b,c]=await Promise.all([db.from("stories").select("id",{count:"exact",head:true}).eq("status","published"),db.from("profiles").select("id",{count:"exact",head:true}).in("role",["author","admin","owner"]),db.from("profiles").select("id",{count:"exact",head:true})]);
  $("statStories").textContent=a.count??0;$("statAuthors").textContent=b.count??0;$("statReaders").textContent=c.count??0;
}
async function openStory(id){
  if(!db)return; activeStory=stories.find(s=>s.id===id); if(!activeStory)return;
  await db.from("stories").update({views_count:(activeStory.views_count||0)+1}).eq("id",id); activeStory.views_count=(activeStory.views_count||0)+1;
  const {data:chapters}=await db.from("chapters").select("*").eq("story_id",id).order("chapter_number");
  const {data:comments}=await db.from("comments").select("*,profiles(display_name)").eq("story_id",id).order("created_at",{ascending:false}).limit(30);
  const {data:myRating}=currentUser?await db.from("ratings").select("rating").eq("story_id",id).eq("user_id",currentUser.id).maybeSingle():{data:null};
  $("storyDetail").innerHTML=`<div class="story-detail-head"><div class="detail-cover">${cover(activeStory)}</div><div class="detail-copy"><span class="eyebrow">${esc(activeStory.category)}</span><h2>${esc(activeStory.title)}</h2><small class="story-author">Tác giả: ${esc(activeStory.author_name)}</small><p>${esc(activeStory.description)}</p><div class="story-meta"><span>◉ ${activeStory.views_count} lượt đọc</span><span>★ ${activeStory.rating_avg.toFixed(1)}</span></div><div class="detail-actions"><button id="rateOpen" class="btn btn-soft">Đánh giá truyện</button></div></div></div><h3>Danh sách chương (${chapters?.length||0})</h3><div class="chapter-list">${chapters?.length?chapters.map(ch=>`<div class="chapter-item" data-chapter="${ch.id}"><span>${esc(ch.title)}</span><span>Đọc →</span></div>`).join(""):'<p class="muted">Tác phẩm chưa có chương nào.</p>'}</div><h3>Đánh giá & bình luận</h3><div class="rating-stars">${[1,2,3,4,5].map(n=>`<button data-rating="${n}">${n} ★</button>`).join("")}</div><div class="comment-box"><input id="commentInput" placeholder="Chia sẻ cảm nghĩ của bạn..."><button id="commentSend" class="btn btn-primary">Gửi</button></div><div id="comments">${(comments||[]).map(c=>`<div class="comment"><b>${esc(c.profiles?.display_name||"Độc giả")}</b><p>${esc(c.content)}</p><small>${new Date(c.created_at).toLocaleDateString("vi-VN")}</small></div>`).join("")||'<p class="muted">Hãy là người bình luận đầu tiên.</p>'}</div>`;
  show("storyModal");
  document.querySelectorAll("[data-chapter]").forEach(el=>el.addEventListener("click",()=>readChapter(el.dataset.chapter)));
  $("rateOpen").onclick=()=>{if(!currentUser)return openAuth("login");document.querySelector(".rating-stars").scrollIntoView({behavior:"smooth"});};
  document.querySelectorAll("[data-rating]").forEach(el=>el.onclick=()=>rateStory(Number(el.dataset.rating)));
  $("commentSend").onclick=postComment;
  renderStories();renderRanking();
}
async function readChapter(id){
  const {data,error}=await db.from("chapters").select("*").eq("id",id).single();if(error)return toast(error.message);
  $("storyDetail").innerHTML=`<button class="text-button" id="backToStory">← Quay lại truyện</button><h2>${esc(data.title)}</h2><article class="reader-content">${esc(data.content)}</article><button class="btn btn-soft" id="backBottom">Quay lại danh sách chương</button>`;
  $("backToStory").onclick=$("backBottom").onclick=()=>openStory(activeStory.id);
}
async function rateStory(rating){
  if(!currentUser)return openAuth("login");
  const {error}=await db.from("ratings").upsert({story_id:activeStory.id,user_id:currentUser.id,rating},{onConflict:"story_id,user_id"});
  if(error)toast(error.message);else{toast("Cảm ơn bạn đã đánh giá!");await loadStories();openStory(activeStory.id);}
}
async function postComment(){
  if(!currentUser)return openAuth("login");const content=$("commentInput").value.trim();if(!content)return;
  const {error}=await db.from("comments").insert({story_id:activeStory.id,user_id:currentUser.id,content});
  if(error)toast(error.message);else{toast("Đã gửi bình luận.");openStory(activeStory.id);}
}
function openAuth(mode){authMode=mode;$("authIntro").textContent=mode==="login"?"Đăng nhập để tiếp tục hành trình đọc truyện.":"Tạo tài khoản để đọc, bình luận và sáng tác."; $("authSubmit").textContent=mode==="login"?"Đăng nhập":"Tạo tài khoản";$("displayNameWrap").classList.toggle("hidden",mode==="login");$("switchAuth").textContent=mode==="login"?"Chưa có tài khoản? Đăng ký":"Đã có tài khoản? Đăng nhập";show("authModal");}
async function submitAuth(){
  if(!requireDb())return;const email=$("authEmail").value.trim(),password=$("authPassword").value;
  if(!email||password.length<6)return toast("Vui lòng nhập email và mật khẩu từ 6 ký tự.");
  let result;
  if(authMode==="signup")result=await db.auth.signUp({email,password,options:{data:{display_name:$("displayName").value.trim()||email.split("@")[0]}}});
  else result=await db.auth.signInWithPassword({email,password});
  if(result.error)return toast(result.error.message);
  if(authMode==="signup")toast("Đã tạo tài khoản. Nếu được yêu cầu, hãy xác nhận email trước khi đăng nhập.");else{hide("authModal");toast("Đăng nhập thành công.");}
}
async function createStory(e){
  e.preventDefault();if(!currentUser)return openAuth("login");
  const payload={author_id:currentUser.id,title:$("storyTitle").value.trim(),category:$("storyCategory").value,description:$("storyDescription").value.trim(),cover_url:$("storyCover").value.trim()||null,tags:$("storyTags").value.split(",").map(x=>x.trim()).filter(Boolean),status:"pending"};
  const {error}=await db.from("stories").insert(payload);if(error)return toast(error.message);
  hide("writeModal");$("storyForm").reset();toast("Đã gửi truyện. Vui lòng chờ chủ website duyệt.");
}
async function openWrite(){
  if(!currentUser)return openAuth("login");
  const {data}=await db.from("stories").select("id,title").eq("author_id",currentUser.id);
  $("chapterStorySelect").innerHTML=(data||[]).map(s=>`<option value="${s.id}">${esc(s.title)}</option>`).join("");
  show("writeModal");
}
async function createChapter(e){
  e.preventDefault();if(!currentUser)return;
  const storyId=$("chapterStorySelect").value;if(!storyId)return toast("Bạn chưa có truyện để đăng chương.");
  const {data:existing}=await db.from("chapters").select("chapter_number").eq("story_id",storyId).order("chapter_number",{ascending:false}).limit(1);
  const {error}=await db.from("chapters").insert({story_id:storyId,author_id:currentUser.id,title:$("chapterTitle").value.trim(),content:$("chapterContent").value,chapter_number:(existing?.[0]?.chapter_number||0)+1});
  if(error)return toast(error.message);hide("chapterModal");$("chapterForm").reset();toast("Đăng chương thành công.");
}
async function openAdmin(){
  if(!["owner","admin"].includes(profile?.role))return toast("Bạn không có quyền truy cập.");
  adminMode="pending";show("adminModal");await renderAdmin();
}
async function renderAdmin(){
  document.querySelectorAll("[data-admin-tab]").forEach(b=>b.classList.toggle("active",b.dataset.adminTab===adminMode));
  if(adminMode==="users"&&profile.role==="owner"){
    const {data}=await db.from("profiles").select("*").order("created_at",{ascending:false}).limit(100);
    $("adminContent").innerHTML=(data||[]).map(u=>`<div class="admin-row"><span><b>${esc(u.display_name||"Chưa đặt tên")}</b><br><small>${esc(u.email||"")} · ${esc(u.role)}</small></span><span>${u.role==="owner"?"OWNER":`<button data-role="${u.id}" class="approve">Đặt làm tác giả</button>`}</span></div>`).join("")||"Chưa có thành viên.";
    document.querySelectorAll("[data-role]").forEach(b=>b.onclick=async()=>{const {error}=await db.from("profiles").update({role:"author"}).eq("id",b.dataset.role);toast(error?.message||"Đã cập nhật vai trò.");renderAdmin();});
    return;
  }
  let query=db.from("stories").select("*,profiles(display_name)").order("created_at",{ascending:false});
  if(adminMode==="pending")query=query.eq("status","pending");
  const {data,error}=await query.limit(100);if(error)return $("adminContent").textContent=error.message;
  $("adminContent").innerHTML=(data||[]).map(s=>`<div class="admin-row"><span><b>${esc(s.title)}</b><br><small>${esc(s.profiles?.display_name||"Tác giả")} · ${esc(s.category)} · ${esc(s.status)}</small></span><span>${s.status==="pending"?`<button class="approve" data-approve="${s.id}">Duyệt</button> <button class="reject" data-reject="${s.id}">Từ chối</button>`:`<button class="reject" data-delete="${s.id}">Gỡ truyện</button>`}</span></div>`).join("")||'<p class="muted">Không có truyện trong mục này.</p>';
  document.querySelectorAll("[data-approve]").forEach(b=>b.onclick=()=>moderate(b.dataset.approve,"published"));
  document.querySelectorAll("[data-reject]").forEach(b=>b.onclick=()=>moderate(b.dataset.reject,"rejected"));
  document.querySelectorAll("[data-delete]").forEach(b=>b.onclick=()=>moderate(b.dataset.delete,"rejected"));
}
async function moderate(id,status){const {error}=await db.from("stories").update({status}).eq("id",id);toast(error?.message||"Đã cập nhật trạng thái.");await renderAdmin();await loadStories();}
function wire(){
  $("loginBtn").onclick=()=>openAuth("login");$("signupBtn").onclick=()=>openAuth("signup");$("heroWriteBtn").onclick=$("authorCtaBtn").onclick=$("writeBtn").onclick=openWrite;
  $("switchAuth").onclick=()=>openAuth(authMode==="login"?"signup":"login");$("authSubmit").onclick=submitAuth;
  $("userName").onclick=()=>$("userDropdown").classList.toggle("hidden");$("logoutBtn").onclick=async()=>{await db.auth.signOut();$("userDropdown").classList.add("hidden");toast("Đã đăng xuất.");};
  $("myLibraryBtn").onclick=()=>toast("Tủ sách cá nhân sẽ được bổ sung ở bản tiếp theo.");
  $("adminBtn").onclick=openAdmin;
  $("storyForm").onsubmit=createStory;$("chapterForm").onsubmit=createChapter;
  document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>hide(b.dataset.close));
  document.querySelectorAll("[data-category]").forEach(b=>b.onclick=()=>{selectedCategory=b.dataset.category;document.querySelectorAll("[data-category]").forEach(x=>x.classList.toggle("active",x===b));renderStories();});
  $("searchInput").oninput=renderStories;
  document.querySelectorAll("[data-rank]").forEach(b=>b.onclick=()=>{rankMode=b.dataset.rank;document.querySelectorAll("[data-rank]").forEach(x=>x.classList.toggle("active",x===b));renderRanking();});
  document.querySelectorAll("[data-admin-tab]").forEach(b=>b.onclick=()=>{adminMode=b.dataset.adminTab;if(adminMode==="users"&&profile.role!=="owner"){toast("Chỉ OWNER được quản lý thành viên.");return;}renderAdmin();});
  window.addEventListener("click",e=>{if(e.target.classList.contains("modal"))e.target.classList.add("hidden");});
}
wire();init();
