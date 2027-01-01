'use client';
import { useEffect, useMemo, useState } from 'react';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

type Manga = { id: string; title: string; description: string | null; cover_url: string | null; author: string | null; status: string | null; is_published: boolean };
type Chapter = { id: string; manga_id: string; chapter_number: number; title: string | null; is_published: boolean };
type Page = { id: string; page_number: number; image_url: string };
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const supabase: SupabaseClient | null = url && key ? createClient(url, key) : null;

export default function Home() {
  const [manga, setManga] = useState<Manga[]>([]);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [pages, setPages] = useState<Page[]>([]);
  const [selected, setSelected] = useState<Manga | null>(null);
  const [reader, setReader] = useState<Chapter | null>(null);
  const [search, setSearch] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [user, setUser] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [author, setAuthor] = useState('');
  const [status, setStatus] = useState('ongoing');
  const [publish, setPublish] = useState(true);
  const [cover, setCover] = useState<File | null>(null);
  const [chapterNo, setChapterNo] = useState('1');
  const [chapterTitle, setChapterTitle] = useState('');
  const [chapterFiles, setChapterFiles] = useState<File[]>([]);

  async function load() {
    if (!supabase) return;
    const { data } = await supabase.from('manga').select('*').eq('is_published', true).order('created_at', { ascending: false });
    setManga((data || []) as Manga[]);
  }
  useEffect(() => { void load(); if (!supabase) return; supabase.auth.getSession().then(({ data }) => { if (data.session?.user) void checkUser(data.session.user.id, data.session.user.email || ''); }); const { data: listener } = supabase.auth.onAuthStateChange((_e, session) => { if (session?.user) void checkUser(session.user.id, session.user.email || ''); else { setUser(''); setIsAdmin(false); } }); return () => listener.subscription.unsubscribe(); }, []);
  async function checkUser(id: string, mail: string) { setUser(mail); if (!supabase) return; const { data } = await supabase.from('admin_users').select('user_id').eq('user_id', id).maybeSingle(); setIsAdmin(!!data); }
  async function login(e: React.FormEvent) { e.preventDefault(); if (!supabase) return; setBusy(true); const { error } = await supabase.auth.signInWithPassword({ email, password }); setNotice(error ? error.message : 'เข้าสู่ระบบแล้ว'); setBusy(false); }
  async function logout() { await supabase?.auth.signOut(); setAdminOpen(false); }
  async function openManga(item: Manga) { setSelected(item); setReader(null); if (!supabase) return; const { data } = await supabase.from('chapters').select('*').eq('manga_id', item.id).eq('is_published', true).order('chapter_number'); setChapters((data || []) as Chapter[]); }
  async function openChapter(ch: Chapter) { setReader(ch); if (!supabase) return; const { data } = await supabase.from('pages').select('*').eq('chapter_id', ch.id).order('page_number'); setPages((data || []) as Page[]); }
  async function uploadFile(file: File, path: string) { if (!supabase) throw new Error('ยังไม่ได้ตั้งค่า Supabase'); const { error } = await supabase.storage.from('manga-images').upload(path, file, { upsert: false, contentType: file.type }); if (error) throw error; return supabase.storage.from('manga-images').getPublicUrl(path).data.publicUrl; }
  async function addManga(e: React.FormEvent) { e.preventDefault(); if (!supabase || !isAdmin) return; setBusy(true); try { let coverUrl: string | null = null; if (cover) coverUrl = await uploadFile(cover, `covers/${crypto.randomUUID()}-${cover.name.replace(/[^a-zA-Z0-9._-]/g, '-')}`); const { error } = await supabase.from('manga').insert({ title, description, author, status, cover_url: coverUrl, is_published: publish }); if (error) throw error; setNotice('เพิ่มมังงะเรียบร้อย'); setTitle(''); setDescription(''); setAuthor(''); setCover(null); await load(); } catch (err) { setNotice(err instanceof Error ? err.message : 'เกิดข้อผิดพลาด'); } finally { setBusy(false); } }
  async function addChapter(e: React.FormEvent) { e.preventDefault(); if (!supabase || !isAdmin || !selected) return; setBusy(true); try { const { data: ch, error } = await supabase.from('chapters').insert({ manga_id: selected.id, chapter_number: Number(chapterNo), title: chapterTitle, is_published: true }).select().single(); if (error) throw error; for (let i = 0; i < chapterFiles.length; i++) { const f = chapterFiles[i]; const imageUrl = await uploadFile(f, `chapters/${ch.id}/${String(i + 1).padStart(4, '0')}-${f.name.replace(/[^a-zA-Z0-9._-]/g, '-')}`); const { error: pageError } = await supabase.from('pages').insert({ chapter_id: ch.id, page_number: i + 1, image_url: imageUrl }); if (pageError) throw pageError; } setNotice(`เพิ่มตอนและอัปโหลด ${chapterFiles.length} หน้าแล้ว`); setChapterFiles([]); await openManga(selected); } catch (err) { setNotice(err instanceof Error ? err.message : 'เกิดข้อผิดพลาด'); } finally { setBusy(false); } }
  const filtered = useMemo(() => manga.filter(m => m.title.toLowerCase().includes(search.toLowerCase())), [manga, search]);
  if (!supabase) return <main className="setup"><h1>Manga House</h1><p>ยังไม่ได้ตั้งค่าการเชื่อมต่อ Supabase</p><p>สร้าง Environment Variables ตามไฟล์ README แล้วรีสตาร์ตเว็บไซต์</p></main>;
  return <main>
    <header className="top"><button className="brand" onClick={() => { setSelected(null); setReader(null); }}>📚 Manga House</button><input className="search" placeholder="ค้นหามังงะ..." value={search} onChange={e => setSearch(e.target.value)} /><button className="adminBtn" onClick={() => setAdminOpen(v => !v)}>{isAdmin ? '⚙️ จัดการเว็บ' : 'แอดมิน'}</button></header>
    {notice && <div className="notice" onClick={() => setNotice('')}>{notice}　×</div>}
    {adminOpen && <section className="admin panel">{!user ? <><h2>เข้าสู่ระบบแอดมิน</h2><form onSubmit={login} className="stack"><input type="email" placeholder="อีเมล" value={email} onChange={e => setEmail(e.target.value)} required/><input type="password" placeholder="รหัสผ่าน" value={password} onChange={e => setPassword(e.target.value)} required/><button disabled={busy}>เข้าสู่ระบบ</button></form></> : <><p>บัญชี: {user}</p>{isAdmin ? <><h2>เพิ่มมังงะใหม่</h2><form onSubmit={addManga} className="stack"><input placeholder="ชื่อมังงะ" value={title} onChange={e => setTitle(e.target.value)} required/><input placeholder="ผู้แต่ง" value={author} onChange={e => setAuthor(e.target.value)}/><textarea placeholder="เรื่องย่อ" value={description} onChange={e => setDescription(e.target.value)}/><label>รูปปก <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={e => setCover(e.target.files?.[0] || null)}/></label><label>สถานะ <select value={status} onChange={e => setStatus(e.target.value)}><option value="ongoing">กำลังดำเนินเรื่อง</option><option value="completed">จบแล้ว</option><option value="hiatus">พักการเขียน</option></select></label><label><input type="checkbox" checked={publish} onChange={e => setPublish(e.target.checked)}/> เผยแพร่ทันที</label><button disabled={busy}>บันทึกมังงะ</button></form>{selected && <><h2>เพิ่มตอน: {selected.title}</h2><form onSubmit={addChapter} className="stack"><input type="number" min="0" step="0.1" value={chapterNo} onChange={e => setChapterNo(e.target.value)} placeholder="เลขตอน" required/><input placeholder="ชื่อตอน" value={chapterTitle} onChange={e => setChapterTitle(e.target.value)}/><label>เลือกรูปหน้ามังงะ (เลือกหลายไฟล์ได้) <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple onChange={e => setChapterFiles(Array.from(e.target.files || []))}/></label><p className="muted">เลือกแล้ว {chapterFiles.length} รูป</p><button disabled={busy || chapterFiles.length === 0}>อัปโหลดตอน</button></form></>}<button className="secondary" onClick={logout}>ออกจากระบบ</button></> : <><p>บัญชีนี้ยังไม่มีสิทธิ์แอดมิน</p><button className="secondary" onClick={logout}>ออกจากระบบ</button></>}</>}</section>}
    {reader ? <section className="reader"><button className="back" onClick={() => setReader(null)}>← กลับไปหน้าตอน</button><h1>{selected?.title} · ตอน {reader.chapter_number} {reader.title}</h1>{pages.length ? pages.map(p => <img key={p.id} src={p.image_url} alt={`หน้า ${p.page_number}`} />) : <p>ยังไม่มีรูปในตอนนี้</p>}</section> : selected ? <section className="detail"><button className="back" onClick={() => setSelected(null)}>← กลับหน้าหลัก</button><div className="detailHead">{selected.cover_url && <img src={selected.cover_url} alt={selected.title}/>}<div><h1>{selected.title}</h1><p>{selected.author}</p><p>{selected.description}</p><p className="muted">{selected.status === 'completed' ? 'จบแล้ว' : 'กำลังดำเนินเรื่อง'}</p></div></div><h2>ตอนทั้งหมด</h2>{isAdmin && <p className="muted">ใช้แผง “จัดการเว็บ” เพื่อเพิ่มตอนของเรื่องนี้</p>}<div className="chapterList">{chapters.map(ch => <button key={ch.id} onClick={() => void openChapter(ch)}>ตอน {ch.chapter_number} {ch.title}</button>)}</div></section> : <section className="hero"><div><p className="eyebrow">อ่านฟรี • อัปเดตตอนใหม่</p><h1>โลกของมังงะ<br/>อยู่ตรงนี้</h1><p>เลือกเรื่องที่ชอบ แล้วเริ่มอ่านได้เลย</p></div><div className="heroMark">漫</div></section>}
    {!selected && !reader && <section className="library"><div className="sectionTitle"><h2>มังงะทั้งหมด</h2><span>{filtered.length} เรื่อง</span></div>{filtered.length ? <div className="grid">{filtered.map(m => <button className="card" key={m.id} onClick={() => void openManga(m)}>{m.cover_url ? <img src={m.cover_url} alt={m.title}/> : <div className="noCover">MANGA</div>}<b>{m.title}</b><small>{m.status === 'completed' ? 'จบแล้ว' : 'กำลังดำเนินเรื่อง'}</small></button>)}</div> : <div className="empty">ยังไม่มีมังงะที่เผยแพร่{isAdmin ? ' — เปิดจัดการเว็บเพื่อเพิ่มเรื่องแรกได้เลย' : ''}</div>}</section>}
    <footer>© {new Date().getFullYear()} Manga House · อ่านมังงะฟรี</footer>
  </main>;
}
