'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../lib/supabase';

export default function Home() {
  const [items, setItems] = useState([]);
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    async function load() {
      if (!supabase) { setError('ยังไม่ได้ตั้งค่า Supabase ในไฟล์ .env.local'); setBusy(false); return; }
      const { data, error } = await supabase.from('manga').select('id,title,description,cover_url,author,status,created_at').eq('is_published', true).order('created_at', { ascending: false });
      if (error) setError(error.message); else setItems(data || []);
      setBusy(false);
    }
    load();
  }, []);
  const filtered = useMemo(() => items.filter(x => x.title.toLowerCase().includes(query.toLowerCase())), [items, query]);
  return <main className="shell">
    <header className="topbar"><Link className="brand" href="/">MANGA<span>HOUSE</span></Link><nav><Link href="/admin">จัดการมังงะ</Link></nav></header>
    <section className="hero"><div><p className="eyebrow">อ่านฟรี • อ่านได้ทุกที่</p><h1>โลกของมังงะ<br/><em>เริ่มต้นที่นี่</em></h1><p className="muted">ค้นหาเรื่องโปรด แล้วอ่านตอนที่คุณชอบได้เลย</p></div><div className="hero-art">漫画</div></section>
    <section className="section-head"><div><p className="eyebrow">LIBRARY</p><h2>มังงะทั้งหมด</h2></div><input className="search" placeholder="ค้นหาชื่อมังงะ..." value={query} onChange={e=>setQuery(e.target.value)} /></section>
    {busy ? <p className="notice">กำลังโหลดมังงะ...</p> : error ? <p className="notice error">{error}</p> : filtered.length === 0 ? <div className="empty"><div>📚</div><h3>{items.length ? 'ไม่พบเรื่องที่ค้นหา' : 'ยังไม่มีมังงะที่เผยแพร่'}</h3><p>ผู้ดูแลสามารถเพิ่มเรื่องและเผยแพร่ได้จากหน้าแอดมิน</p></div> : <div className="grid">{filtered.map(m=><Link className="manga-card" href={`/manga/${m.id}`} key={m.id}><div className="cover">{m.cover_url ? <img src={m.cover_url} alt={m.title}/> : <div className="cover-placeholder">MANGA<br/>HOUSE</div>}</div><div className="card-info"><h3>{m.title}</h3><p>{m.author || 'ไม่ระบุผู้เขียน'}</p><span className="status">{m.status === 'completed' ? 'จบแล้ว' : 'กำลังดำเนินเรื่อง'}</span></div></Link>)}</div>}
    <footer>© {new Date().getFullYear()} Manga House · อ่านฟรี</footer>
  </main>;
}
