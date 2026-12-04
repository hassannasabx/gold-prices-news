import Head from 'next/head';
import { useEffect, useMemo, useRef, useState } from 'react';

const initialImages = [
  { id: 1, title: 'بيت هادئ بين الأشجار', category: 'عمارة', author: 'Maya Studio', image: 'https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?auto=format&fit=crop&w=900&q=85', height: 'tall' },
  { id: 2, title: 'ألوان الصباح', category: 'طبيعة', author: 'Lina', image: 'https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=900&q=85', height: 'short' },
  { id: 3, title: 'تفاصيل بسيطة', category: 'تصميم', author: 'Studio Form', image: 'https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&w=900&q=85', height: 'medium' },
  { id: 4, title: 'نافذة على البحر', category: 'سفر', author: 'Omar K.', image: 'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=900&q=85', height: 'tall' },
  { id: 5, title: 'مساحة للإبداع', category: 'ديكور', author: 'Nour Home', image: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=900&q=85', height: 'medium' },
  { id: 6, title: 'زهور من الحديقة', category: 'طبيعة', author: 'Petal Notes', image: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=900&q=85', height: 'short' },
  { id: 7, title: 'قهوة وكتاب', category: 'أسلوب حياة', author: 'Rana', image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=85', height: 'medium' },
  { id: 8, title: 'خطوط وأشكال', category: 'تصميم', author: 'A. Design', image: 'https://images.unsplash.com/photo-1507908708918-778587c9e563?auto=format&fit=crop&w=900&q=85', height: 'tall' },
  { id: 9, title: 'ألوان من الأرض', category: 'فن', author: 'Hala Art', image: 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?auto=format&fit=crop&w=900&q=85', height: 'short' },
  { id: 10, title: 'ركن أخضر صغير', category: 'ديكور', author: 'Green Corner', image: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=900&q=85', height: 'medium' },
  { id: 11, title: 'رحلة إلى الجبال', category: 'سفر', author: 'Yousef', image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=85', height: 'tall' },
  { id: 12, title: 'لمسة من اللافندر', category: 'طبيعة', author: 'Samar', image: 'https://images.unsplash.com/photo-1499002238440-d264edd596ec?auto=format&fit=crop&w=900&q=85', height: 'short' },
];
const categories = ['الكل', 'طبيعة', 'عمارة', 'تصميم', 'ديكور', 'سفر', 'فن'];

export default function Home() {
  const [images, setImages] = useState(initialImages);
  const [saved, setSaved] = useState([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('الكل');
  const [active, setActive] = useState('اكتشف');
  const [prompt, setPrompt] = useState('');
  const [chatOpen, setChatOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [reply, setReply] = useState('أهلًا! صف لي الصورة التي تتخيلها، وسأساعدك في تحويل فكرتك إلى وصف إبداعي.');
  const fileRef = useRef(null);

  useEffect(() => {
    try { setSaved(JSON.parse(localStorage.getItem('waraq-saved') || '[]')); } catch (_) { setSaved([]); }
  }, []);
  const visibleImages = useMemo(() => images.filter((item) => {
    const matchesTab = active !== 'محفوظاتي' || saved.includes(item.id);
    const matchesCategory = category === 'الكل' || item.category === category;
    const matchesQuery = !query || `${item.title} ${item.category} ${item.author}`.toLowerCase().includes(query.toLowerCase());
    return matchesTab && matchesCategory && matchesQuery;
  }), [images, active, saved, category, query]);

  function notify(message) { setToast(message); window.setTimeout(() => setToast(''), 2600); }
  function toggleSave(id) {
    const next = saved.includes(id) ? saved.filter((value) => value !== id) : [...saved, id];
    setSaved(next);
    try { localStorage.setItem('waraq-saved', JSON.stringify(next)); } catch (_) { /* storage may be unavailable */ }
    notify(next.includes(id) ? 'تم حفظ الصورة في مجموعتك' : 'تمت إزالة الصورة من المحفوظات');
  }
  function uploadImage(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { notify('اختر ملف صورة من فضلك'); return; }
    const image = URL.createObjectURL(file);
    const item = { id: Date.now(), title: file.name.replace(/\.[^.]+$/, ''), category: 'صورك', author: 'أنت', image, height: 'medium' };
    setImages((current) => [item, ...current]); setActive('اكتشف'); setCategory('الكل'); notify('تمت إضافة صورتك إلى المعرض');
    event.target.value = '';
  }
  function sendPrompt(event) {
    event.preventDefault();
    if (!prompt.trim()) return;
    setReply(`فكرة جميلة! جرّب هذا الوصف: «${prompt.trim()}، بتكوين فني متوازن، إضاءة طبيعية ناعمة، تفاصيل غنية وألوان متناسقة». توليد الصور بالذكاء الاصطناعي سيُضاف عند ربط مزود النماذج.`);
    setPrompt('');
  }

  return <>
    <Head>
      <title>وَرَق — اكتشف إلهامك</title>
      <meta name="description" content="مساحة عربية لاكتشاف الصور والأفكار وحفظ الإلهام." />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <meta name="theme-color" content="#fffdf9" />
    </Head>
    <div className="app-shell" dir="rtl">
      <header className="topbar">
        <a className="brand" href="#home" aria-label="ورق - الرئيسية"><span className="brand-mark">و</span><span>وَرَق</span></a>
        <nav className="main-nav" aria-label="القائمة الرئيسية">
          <button className={`nav-link ${active === 'اكتشف' ? 'selected' : ''}`} onClick={() => setActive('اكتشف')}>اكتشف</button>
          <button className={`nav-link ${active === 'محفوظاتي' ? 'selected' : ''}`} onClick={() => setActive('محفوظاتي')}>محفوظاتي</button>
          <button className="nav-link create-nav" onClick={() => setChatOpen(true)}>استوديو الإبداع <span className="sparkle">✦</span></button>
        </nav>
        <div className="top-actions">
          <button className="upload-button" onClick={() => fileRef.current && fileRef.current.click()}><span>＋</span> أضف صورة</button>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={uploadImage} />
          <button className="avatar" aria-label="الملف الشخصي">هـ</button>
        </div>
      </header>

      <main id="home">
        <section className="hero">
          <div className="hero-copy">
            <span className="eyebrow"><i /> مساحتك للأفكار الجميلة</span>
            <h1>كل فكرة جميلة<br /><span>تبدأ من هنا.</span></h1>
            <p>اكتشف صورًا تلهمك، اجمع أفكارك في مكان واحد، ودع خيالك يأخذ مساحته.</p>
            <div className="hero-actions"><button className="primary-button" onClick={() => document.getElementById('gallery').scrollIntoView({ behavior: 'smooth' })}>ابدأ الاكتشاف <span>←</span></button><button className="text-button" onClick={() => setChatOpen(true)}>جرّب الاستوديو <span>✦</span></button></div>
            <div className="community"><div className="avatar-stack"><span>ل</span><span>م</span><span>ن</span><span>+</span></div><div><strong>أفكار لا تنتهي</strong><small>إلهام جديد كل يوم</small></div></div>
          </div>
          <div className="hero-art" aria-label="صور إلهامية">
            <div className="hero-photo photo-one"><img src="https://images.unsplash.com/photo-1449844908441-8829872d2607?auto=format&fit=crop&w=900&q=85" alt="منزل وسط الطبيعة" /></div>
            <div className="hero-photo photo-two"><img src="https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=700&q=85" alt="زهور ملونة" /></div>
            <div className="hero-photo photo-three"><img src="https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&w=700&q=85" alt="ديكور هادئ" /></div>
            <div className="floating-note"><span>✦</span><div><b>مساحة إلهامك</b><small>اجمع ما تحب</small></div></div>
            <div className="hero-doodle">✳</div>
          </div>
        </section>

        <section className="discover" id="gallery">
          <div className="section-heading"><div><span className="eyebrow">مختارة لك</span><h2>{active === 'محفوظاتي' ? 'أفكارك المحفوظة' : 'اكتشف ما يلهمك'}</h2></div><span className="results-label">{visibleImages.length} صورة</span></div>
          <div className="toolbar">
            <label className="search-box"><span className="search-icon">⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="ابحث عن فكرة، لون، أو مكان..." aria-label="ابحث عن الصور" /><kbd>⌘ K</kbd></label>
            <button className="filter-button" onClick={() => { setCategory('الكل'); setQuery(''); }}>☷ <span>تصفية</span></button>
          </div>
          <div className="category-row" role="group" aria-label="تصنيف الصور">{categories.map((item) => <button key={item} className={`category-chip ${category === item ? 'active' : ''}`} onClick={() => setCategory(item)}>{item}</button>)}</div>
          {visibleImages.length ? <div className="masonry-grid">{visibleImages.map((item) => <article className="pin-card" key={item.id}>
            <div className={`pin-image ${item.height}`}><img src={item.image} alt={item.title} loading="lazy" /><div className="image-overlay"><button className={`save-button ${saved.includes(item.id) ? 'is-saved' : ''}`} onClick={() => toggleSave(item.id)}>{saved.includes(item.id) ? '✓ محفوظ' : 'حفظ الفكرة'}</button><button className="more-button" aria-label="المزيد" onClick={() => notify(item.title)}>···</button></div></div>
            <div className="pin-meta"><div><h3>{item.title}</h3><span>{item.author} · {item.category}</span></div><button className={`heart-button ${saved.includes(item.id) ? 'hearted' : ''}`} onClick={() => toggleSave(item.id)} aria-label="حفظ">{saved.includes(item.id) ? '♥' : '♡'}</button></div>
          </article>)}</div> : <div className="empty-state"><span>✧</span><h3>{active === 'محفوظاتي' ? 'لم تحفظ أي صور بعد' : 'لم نجد نتائج مطابقة'}</h3><p>{active === 'محفوظاتي' ? 'احفظ الأفكار التي تعجبك لتجدها هنا.' : 'جرّب كلمة بحث أو تصنيفًا آخر.'}</p><button className="text-button" onClick={() => { setActive('اكتشف'); setCategory('الكل'); setQuery(''); }}>استكشف الصور <span>←</span></button></div>}
        </section>
      </main>
      <footer className="footer"><a className="brand" href="#home"><span className="brand-mark">و</span><span>وَرَق</span></a><span>مساحة صغيرة لأفكار كبيرة ✦</span><span>صُنع بحب</span></footer>
      <button className="ai-fab" onClick={() => setChatOpen(true)} aria-label="افتح مساعد الإبداع"><span>✦</span><span>اسأل وَرَق</span></button>
      {chatOpen && <div className="modal-backdrop" onClick={(event) => { if (event.target === event.currentTarget) setChatOpen(false); }}><section className="studio-modal" role="dialog" aria-modal="true" aria-labelledby="studio-title"><div className="modal-header"><div className="studio-icon">✦</div><div><h2 id="studio-title">استوديو الإبداع</h2><p>حوّل فكرتك إلى وصف يلهمك</p></div><button className="close-button" onClick={() => setChatOpen(false)} aria-label="إغلاق">×</button></div><div className="chat-message"><span className="bot-avatar">و</span><p>{reply}</p></div><div className="prompt-hints"><button onClick={() => setPrompt('ملصق فني لزهور برية بألوان دافئة')}>ملصق فني ✦</button><button onClick={() => setPrompt('غرفة هادئة بطراز ياباني بسيط')}>ديكور هادئ ✦</button></div><form className="prompt-form" onSubmit={sendPrompt}><textarea value={prompt} onChange={(event) => setPrompt(event.target.value)} placeholder="صف الصورة التي تتخيلها..." rows="2" /><div className="prompt-footer"><span>تجربة الواجهة — إنشاء الصور سيُفعّل بعد ربط نموذج ذكاء اصطناعي</span><button type="submit" disabled={!prompt.trim()} aria-label="إرسال">↑</button></div></form></section></div>}
      {toast && <div className="toast" role="status">✓ &nbsp;{toast}</div>}
    </div>
  </>;
}
