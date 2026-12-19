// Cloudflare Pages Function: GET, POST, PATCH, DELETE /api/orders -> Cloudflare D1 (syed-ghazi-db)
interface Env { DB?: any; DOCS?: any; }
const json = (data: any, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

export async function onRequestGet(context: { env: Env }) {
  try {
    if (!context.env.DB) return json({ ok: false, orders: [] }, 200);
    const res = await context.env.DB.prepare('SELECT * FROM orders ORDER BY created_at DESC').all();
    const orders = (res.results || []).map((r: any) => ({
      id: r.id, name: r.client_name, phone: r.client_contact, type: r.project_type,
      budget: r.budget || '', timeline: r.timeline || '', refUrl: r.ref_link || '',
      details: r.details || '', fileName: r.file_name || '', status: r.status || 'New',
      createdAt: r.created_at || ''
    }));
    return json({ ok: true, orders });
  } catch (err: any) {
    return json({ ok: false, error: err?.message || 'Read error' }, 500);
  }
}

export async function onRequestPost(context: { request: Request; env: Env }) {
  try {
    if (!context.env.DB) return json({ ok: false, error: 'DB binding missing' }, 400);
    const b = await context.request.json();
    const id = String(b.id || ('ORD-' + Date.now().toString().slice(-6)));
    await context.env.DB.prepare(
      `INSERT INTO orders (id, client_name, client_contact, project_type, budget, timeline, ref_link, details, file_name, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'New')`
    ).bind(
      id, String(b.name||''), String(b.phone||b.contact||''), String(b.type||'Website / Portfolio'),
      String(b.budget||''), String(b.timeline||''), String(b.refUrl||b.refLink||''),
      String(b.details||''), String(b.fileName||'')
    ).run();
    return json({ ok: true, id });
  } catch (err: any) {
    return json({ ok: false, error: err?.message || 'Insert error' }, 500);
  }
}

export async function onRequestPatch(context: { request: Request; env: Env }) {
  try {
    if (!context.env.DB) return json({ ok: false, error: 'DB binding missing' }, 400);
    const b = await context.request.json();
    await context.env.DB.prepare('UPDATE orders SET status = ? WHERE id = ?').bind(String(b.status||'New'), String(b.id||'')).run();
    return json({ ok: true });
  } catch (err: any) {
    return json({ ok: false, error: err?.message || 'Update error' }, 500);
  }
}

export async function onRequestDelete(context: { request: Request; env: Env }) {
  try {
    if (!context.env.DB) return json({ ok: false, error: 'DB binding missing' }, 400);
    const id = new URL(context.request.url).searchParams.get('id') || '';
    if (!id) return json({ ok: false, error: 'Missing id' }, 400);
    await context.env.DB.prepare('DELETE FROM orders WHERE id = ?').bind(id).run();
    return json({ ok: true });
  } catch (err: any) {
    return json({ ok: false, error: err?.message || 'Delete error' }, 500);
  }
}
