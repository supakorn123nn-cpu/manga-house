'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { supabase } from '../../../lib/supabase';
export default function MangaDetail(){
 const {id}=useParams(); const [m,setM]=useState(null); const [chapters,setChapters]=useState([]); const [error,setError]=useState('');
 useEffect(()=>{ if(!supabase)return; (async()=>{const a=await supabase.from('manga').select('*').eq('id',id).eq('is_published',true).single(); if(a.error){setError(a.error.message);return;} setM(a.data); const b=await supabase.from('chapters').select('*').eq('manga_id',id).eq('is_published',true).order('chapter_number',{ascending:false}); if(!b.error)setChapters(b.data||[]);})();},[id]);
 if(error)return <main className="shell"><Link href="/">← กลับหน้าแรก</Link><p className="notice error">ไม่พบมังงะหรือโหลดข้อมูลไม่ได้</p></main>;
 if(!m)return <main className="shell"><p className="notice">กำลังโหลด...</p></main>;
 return <main className="shell"><header className="topbar"><Link className="brand" href="/">MANGA<span>HOUSE</span></Link><Link href="/">หน้าแรก</Link></header><section className="detail"><div className="detail-cover">{m.cover_url?<img src={m.cover_url} alt={m.title}/>:<div className="cover-placeholder">MANGA HOUSE</div>}</div><div><p className="eyebrow">MANGA DETAIL</p><h1>{m.title}</h1><p className="muted">{m.author||'ไม่ระบุผู้เขียน'} · {m.status==='completed'?'จบแล้ว':'กำลังดำเนินเรื่อง'}</p><p className="description">{m.description||'ยังไม่มีคำอธิบาย'}</p></div></section><h2 className="chapter-title">รายการตอน</h2><div className="chapter-list">{chapters.length?chapters.map(c=><Link key={c.id} href={`/read/${c.id}`}><span>ตอนที่ {c.chapter_number} {c.title||''}</span><span>อ่าน →</span></Link>):<p className="notice">ยังไม่มีตอนที่เผยแพร่</p>}</div></main>
}
