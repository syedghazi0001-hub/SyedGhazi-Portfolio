'use client';
import { useEffect, useState } from 'react';
import { ArrowRight, ChevronDown, ChevronUp, SlidersHorizontal, Send, CheckCircle2, Globe } from 'lucide-react';
import AmbientCanvas from '@/components/AmbientCanvas';
import { DEFAULT_STATE } from '@/lib/defaults';
import { SiteState } from '@/lib/types';

type SlideId = 'intro' | 'web' | 'systems' | 'tokens' | 'process' | 'work' | 'order' | 'contact';

export default function HomePage() {
  const [state, setState] = useState<SiteState>(DEFAULT_STATE);
  const [active, setActive] = useState<SlideId>('intro');
  const [adminOpen, setAdminOpen] = useState(false);
  const [orderSent, setOrderSent] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('smg_nextjs_state_v1');
      if (saved) setState({ ...DEFAULT_STATE, ...JSON.parse(saved) });
    } catch {}
  }, []);

  const save = (next: SiteState) => {
    setState(next);
    try { localStorage.setItem('smg_nextjs_state_v1', JSON.stringify(next)); } catch {}
  };

  const hasSocial = Object.values(state.socials).some((v) => v.trim().length > 0);
  const slides: SlideId[] = ['intro', 'web', 'systems', 'tokens', 'process'];
  if (state.projects.length > 0) slides.push('work');
  slides.push('order');
  if (hasSocial) slides.push('contact');

  const isLight = active === 'web' || active === 'tokens' || active === 'work' || active === 'contact';
  useEffect(() => {
    document.body.classList.toggle('chapter-light', !adminOpen && isLight);
  }, [isLight, adminOpen]);

  const idx = slides.indexOf(active);
  const step = (d: number) => {
    const next = Math.min(slides.length - 1, Math.max(0, idx + d));
    setActive(slides[next]);
  };

  const submitOrder = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const file = fd.get('file') as File | null;
    const order = {
      id: 'ord_' + Date.now().toString(36),
      clientName: String(fd.get('name') || ''),
      clientContact: String(fd.get('contact') || ''),
      projectType: String(fd.get('type') || 'Website / Portfolio'),
      budget: String(fd.get('budget') || ''),
      refLink: String(fd.get('refLink') || ''),
      details: String(fd.get('details') || ''),
      fileName: file?.name || '',
      status: 'New' as const,
      createdAt: new Date().toLocaleDateString()
    };
    // Try live Cloudflare D1 + R2 Pages Function first, fall back to localStorage in dev
    try {
      await fetch('/api/orders', { method: 'POST', body: fd });
    } catch {}
    save({ ...state, orders: [order, ...state.orders] });
    e.currentTarget.reset();
    setOrderSent(true);
    setTimeout(() => setOrderSent(false), 5000);
  };

  return (
    <div className="min-h-screen relative">
      <AmbientCanvas light={!adminOpen && isLight} />

      <header className="fixed top-0 inset-x-0 z-40 h-14 border-b border-[var(--border)] backdrop-blur-xl bg-[var(--glass)]">
        <div className="max-w-7xl mx-auto px-5 h-full flex items-center justify-between">
          <button onClick={() => { setAdminOpen(false); setActive('intro'); }} className="font-display font-semibold text-sm flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[var(--text)]" /> {state.profile.name}
          </button>
          <button onClick={() => setAdminOpen(!adminOpen)} className="px-3.5 h-8 rounded-full border border-[var(--border)] text-xs font-medium flex items-center gap-1.5">
            {adminOpen ? <Globe className="w-3.5 h-3.5" /> : <SlidersHorizontal className="w-3.5 h-3.5" />}
            {adminOpen ? 'Live Site' : 'Admin'}
          </button>
        </div>
      </header>

      {!adminOpen ? (
        <main className="relative z-10 min-h-screen flex items-center px-5 pt-20 pb-24">
          <div className="max-w-6xl mx-auto w-full">
            {active === 'intro' && (
              <div className="space-y-5 max-w-2xl">
                <span className="inline-block px-3 py-1 rounded-full border border-[var(--border)] text-[11px] font-mono uppercase tracking-widest text-[var(--muted)]">{state.profile.status}</span>
                <h1 className="font-display text-5xl sm:text-7xl font-semibold tracking-tight leading-[0.95]">{state.profile.name}</h1>
                <p className="text-xl text-[var(--muted)]">{state.profile.role}</p>
                {state.profile.qualification && <p className="text-xs font-mono uppercase tracking-widest text-[var(--muted)]">{state.profile.qualification}</p>}
                <p className="text-sm sm:text-base text-[var(--muted)] max-w-lg leading-relaxed">{state.profile.bio}</p>
                <div className="flex gap-3 pt-2">
                  <button onClick={() => setActive('order')} className="px-5 py-2.5 rounded-full bg-[var(--accent)] text-[var(--accent-inv)] text-sm font-medium inline-flex items-center gap-2">Order a Project <ArrowRight className="w-4 h-4" /></button>
                  <button onClick={() => setActive('web')} className="px-5 py-2.5 rounded-full border border-[var(--border)] text-sm font-medium">Explore</button>
                </div>
              </div>
            )}

            {active === 'web' && (
              <div className="grid lg:grid-cols-12 gap-10 items-center">
                <div className="lg:col-span-5 space-y-4">
                  <p className="text-xs font-mono uppercase tracking-widest text-[var(--muted)]">01 / Commerce &amp; Web</p>
                  <h2 className="font-display text-4xl sm:text-5xl font-semibold">Websites &amp; E-Commerce</h2>
                  <p className="text-sm text-[var(--muted)]">Brand sites, portfolios, and full online stores with catalogs, cart, checkout, and admin panels.</p>
                </div>
                <div className="lg:col-span-7 rounded-2xl overflow-hidden border border-[var(--border)] shadow-2xl">
                  <img src="/screens/web.jpg" alt="E-commerce UI" className="w-full h-auto block" />
                </div>
              </div>
            )}

            {active === 'systems' && (
              <div className="grid lg:grid-cols-12 gap-10 items-center">
                <div className="lg:col-span-5 space-y-4">
                  <p className="text-xs font-mono uppercase tracking-widest text-[var(--muted)]">02 / Business Software</p>
                  <h2 className="font-display text-4xl sm:text-5xl font-semibold">Attendance &amp; Client CRM</h2>
                  <p className="text-sm text-[var(--muted)]">Staff and student attendance logs, client records, invoicing, and live dashboard reports.</p>
                </div>
                <div className="lg:col-span-7 rounded-2xl overflow-hidden border border-[var(--border)] shadow-2xl">
                  <img src="/screens/systems.jpg" alt="Attendance CRM Dashboard" className="w-full h-auto block" />
                </div>
              </div>
            )}

            {active === 'tokens' && (
              <div className="grid lg:grid-cols-12 gap-10 items-center">
                <div className="lg:col-span-5 space-y-4">
                  <p className="text-xs font-mono uppercase tracking-widest text-[var(--muted)]">03 / Queues &amp; Booking</p>
                  <h2 className="font-display text-4xl sm:text-5xl font-semibold">Token &amp; Appointment Systems</h2>
                  <p className="text-sm text-[var(--muted)]">Digital queue tokens, live counter screens, and appointment calendars for clinics, salons, and offices.</p>
                </div>
                <div className="lg:col-span-7 rounded-2xl overflow-hidden border border-[var(--border)] shadow-2xl">
                  <img src="/screens/tokens.jpg" alt="Token & Appointment System" className="w-full h-auto block" />
                </div>
              </div>
            )}

            {active === 'process' && (
              <div className="space-y-6">
                <p className="text-xs font-mono uppercase tracking-widest text-[var(--muted)]">04 / Process</p>
                <h2 className="font-display text-4xl sm:text-5xl font-semibold">From idea to Cloudflare deploy</h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[['01','Brief & Reference','Share requirements & reference link.'],['02','Schema & UI','Plan D1/R2 tables & clean UI.'],['03','Next.js Build','Fast TypeScript frontend & Admin.'],['04','Live Launch','Deploy free on Cloudflare Pages.']].map(([n,t,d]) => (
                    <div key={n} className="rounded-2xl border border-[var(--border)] bg-[var(--glass)] p-5 space-y-2">
                      <span className="font-mono text-xs text-[var(--muted)]">{n}</span>
                      <h3 className="font-display font-semibold">{t}</h3>
                      <p className="text-xs text-[var(--muted)]">{d}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {active === 'order' && (
              <form onSubmit={submitOrder} className="max-w-2xl rounded-2xl border border-[var(--border)] bg-[var(--glass)] p-6 sm:p-8 space-y-4">
                <h2 className="font-display text-3xl font-semibold">Order Live</h2>
                <div className="grid sm:grid-cols-2 gap-3">
                  <input name="name" required placeholder="Your Name *" className="w-full rounded-xl border border-[var(--border)] bg-transparent px-3.5 py-2.5 text-sm" />
                  <input name="contact" required placeholder="WhatsApp or Email *" className="w-full rounded-xl border border-[var(--border)] bg-transparent px-3.5 py-2.5 text-sm" />
                </div>
                <select name="type" className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm">
                  <option>Website / Portfolio</option><option>E-Commerce Store</option><option>Attendance Management System</option>
                  <option>Client Management System</option><option>Token / Queue System</option><option>Appointment Management System</option><option>Custom Software</option>
                </select>
                <input name="refLink" type="url" placeholder="Reference Website Link (optional)" className="w-full rounded-xl border border-[var(--border)] bg-transparent px-3.5 py-2.5 text-sm" />
                <textarea name="details" required rows={3} placeholder="Project details *" className="w-full rounded-xl border border-[var(--border)] bg-transparent px-3.5 py-2.5 text-sm" />
                <input name="file" type="file" className="w-full text-xs" />
                <button type="submit" className="w-full py-2.5 rounded-xl bg-[var(--accent)] text-[var(--accent-inv)] text-sm font-medium inline-flex items-center justify-center gap-2"><Send className="w-4 h-4" /> Submit Order</button>
                {orderSent && <p className="text-xs flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4" /> Order saved! Check Admin Panel.</p>}
              </form>
            )}
          </div>
        </main>
      ) : (
        <section className="relative z-20 max-w-4xl mx-auto px-5 pt-24 pb-16 space-y-6">
          <h1 className="font-display text-3xl font-semibold">Admin Panel</h1>
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--glass)] p-6 space-y-3">
            <h2 className="font-semibold text-sm">Profile Settings</h2>
            <input value={state.profile.name} onChange={(e) => save({ ...state, profile: { ...state.profile, name: e.target.value } })} placeholder="Name" className="w-full rounded-xl border border-[var(--border)] bg-transparent px-3.5 py-2 text-sm" />
            <input value={state.profile.qualification} onChange={(e) => save({ ...state, profile: { ...state.profile, qualification: e.target.value } })} placeholder="Qualification (empty = hidden)" className="w-full rounded-xl border border-[var(--border)] bg-transparent px-3.5 py-2 text-sm" />
            <input value={state.socials.whatsapp} onChange={(e) => save({ ...state, socials: { ...state.socials, whatsapp: e.target.value } })} placeholder="WhatsApp digits e.g. 923000000000" className="w-full rounded-xl border border-[var(--border)] bg-transparent px-3.5 py-2 text-sm" />
          </div>
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--glass)] p-6 space-y-3">
            <h2 className="font-semibold text-sm">Orders ({state.orders.length})</h2>
            {state.orders.length === 0 ? <p className="text-xs text-[var(--muted)]">No orders yet.</p> : state.orders.map((o) => (
              <div key={o.id} className="rounded-xl border border-[var(--border)] p-4 text-xs space-y-1">
                <p className="font-semibold">{o.clientName} — {o.projectType}</p>
                <p className="text-[var(--muted)]">{o.clientContact} · {o.createdAt}</p>
                <p>{o.details}</p>
                {o.refLink && <a href={o.refLink} target="_blank" rel="noreferrer" className="underline">{o.refLink}</a>}
              </div>
            ))}
          </div>
        </section>
      )}

      {!adminOpen && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2">
          <button onClick={() => step(-1)} className="w-9 h-9 rounded-full border border-[var(--border)] backdrop-blur-xl bg-[var(--glass)] flex items-center justify-center"><ChevronUp className="w-4 h-4" /></button>
          <nav className="rounded-full border border-[var(--border)] backdrop-blur-xl bg-[var(--glass)] p-1 flex items-center gap-1">
            {slides.map((id) => (
              <button key={id} onClick={() => setActive(id)} className={`px-3 py-1.5 rounded-full text-xs font-medium capitalize ${active === id ? 'bg-[var(--accent)] text-[var(--accent-inv)]' : 'text-[var(--muted)]'}`}>{id}</button>
            ))}
          </nav>
          <button onClick={() => step(1)} className="w-9 h-9 rounded-full border border-[var(--border)] backdrop-blur-xl bg-[var(--glass)] flex items-center justify-center"><ChevronDown className="w-4 h-4" /></button>
        </div>
      )}
    </div>
  );
}
