import Link from 'next/link';
import CreatorDashboard from './ui';
export default function Manage(){return <main className="inner-page"><header className="topbar"><Link href="/" className="brand"><span className="brand-mark">☾</span><span>VANAIQUYLY.NOVEL<small>CREATOR STUDIO</small></span></Link><Link href="/" className="back-link">← Trang chủ</Link></header><section className="chapter-list"><div className="eyebrow muted">YOUR CREATOR SPACE</div><h1>Không gian tác giả</h1><p>Tạo tác phẩm chữ, audio hoặc truyện tranh; quản lý bản nháp và xuất bản.</p><CreatorDashboard/></section></main>}
