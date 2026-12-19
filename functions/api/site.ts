// Cloudflare Pages Function: GET & POST /api/site -> Cloudflare D1 (syed-ghazi-db)
interface Env { DB?: any; }
const json = (data: any, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

export async function onRequestGet(context: { env: Env }) {
  try {
    if (!context.env.DB) return json({ ok: false, fallback: true }, 200);
    const db = context.env.DB;
    const [profileRow, chapRows, contactRows, projRows] = await Promise.all([
      db.prepare('SELECT * FROM profile WHERE id = 1').first(),
      db.prepare('SELECT * FROM chapters').all(),
      db.prepare('SELECT * FROM contacts').all(),
      db.prepare('SELECT * FROM projects ORDER BY created_at DESC').all()
    ]);
    let pwHash: string | null = null;
    let deal: any = null;
    try {
      const sRows = await db.prepare('SELECT key, value FROM settings').all();
      for (const sr of (sRows.results || [])) {
        if (sr.key === 'pw_hash') pwHash = sr.value || null;
        if (sr.key === 'deal_config' && sr.value) {
          try { deal = JSON.parse(sr.value); } catch {}
        }
      }
    } catch {}
    if (!profileRow && !(chapRows.results?.length) && !(projRows.results?.length) && !(contactRows.results?.length) && !deal) {
      return json({ ok: true, empty: true });
    }
    const chapters: Record<string, any> = {};
    for (const r of (chapRows.results || [])) {
      chapters[r.id] = {
        title: r.title, sub: r.sub, desc: r.desc, cta: r.cta,
        listTitle: r.list_title, list: JSON.parse(r.list_json || '[]')
      };
    }
    const contacts: Record<string, string> = {};
    for (const r of (contactRows.results || [])) contacts[r.key] = r.value || '';
    const projects = (projRows.results || []).map((r: any) => ({
      id: r.id, title: r.title, category: r.category || 'Website',
      location: r.location || '', description: r.description || '',
      url: r.url || '', imageUrl: r.image_url || ''
    }));
    return json({
      ok: true,
      data: {
        pwHash,
        deal,
        profile: profileRow ? {
          name: profileRow.name, role: profileRow.role,
          qualification: profileRow.qualification || '', status: profileRow.status || 'AVAILABLE WORLDWIDE',
          bio: profileRow.bio || ''
        } : null,
        chapters: Object.keys(chapters).length ? chapters : null,
        contacts: Object.keys(contacts).length ? contacts : null,
        projects
      }
    });
  } catch (err: any) {
    return json({ ok: false, error: err?.message || 'Read error' }, 500);
  }
}

export async function onRequestPost(context: { request: Request; env: Env }) {
  try {
    if (!context.env.DB) return json({ ok: false, error: 'DB binding missing' }, 400);
    const body = await context.request.json();
    const state = body?.state;
    if (!state) return json({ ok: false, error: 'Missing state' }, 400);
    const db = context.env.DB;
    const stmts: any[] = [];
    if (state.profile) {
      stmts.push(db.prepare(
        `INSERT INTO profile (id, name, role, qualification, status, bio) VALUES (1, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET name=excluded.name, role=excluded.role, qualification=excluded.qualification, status=excluded.status, bio=excluded.bio, updated_at=CURRENT_TIMESTAMP`
      ).bind(state.profile.name||'', state.profile.role||'', state.profile.qualification||'', state.profile.status||'', state.profile.bio||''));
    }
    if (state.chapters) {
      for (const [id, c] of Object.entries<any>(state.chapters)) {
        stmts.push(db.prepare(
          `INSERT INTO chapters (id, title, sub, desc, cta, list_title, list_json) VALUES (?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT(id) DO UPDATE SET title=excluded.title, sub=excluded.sub, desc=excluded.desc, cta=excluded.cta, list_title=excluded.list_title, list_json=excluded.list_json`
        ).bind(id, c.title||'', c.sub||'', c.desc||'', c.cta||'', c.listTitle||'', JSON.stringify(c.list||[])));
      }
    }
    if (state.contacts) {
      for (const [k, v] of Object.entries<string>(state.contacts)) {
        stmts.push(db.prepare('INSERT INTO contacts (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').bind(k, v||''));
      }
    }
    stmts.push(db.prepare('DELETE FROM projects'));
    (state.projects || []).forEach((p: any, i: number) => {
      stmts.push(db.prepare(
        'INSERT INTO projects (id, title, category, location, description, url, image_url) VALUES (?, ?, ?, ?, ?, ?, ?)'
      ).bind(p.id||`prj_${i}`, p.title||'', p.category||'Website', p.location||'', p.description||'', p.url||'', p.imageUrl||''));
    });
    stmts.push(db.prepare("CREATE TABLE IF NOT EXISTS settings ( key TEXT PRIMARY KEY, value TEXT DEFAULT '' )"));
    if (state.auth?.pwHash) {
      stmts.push(db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').bind('pw_hash', state.auth.pwHash));
    }
    if (state.deal && typeof state.deal === 'object') {
      stmts.push(db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').bind('deal_config', JSON.stringify(state.deal)));
    }
    await db.batch(stmts);
    return json({ ok: true });
  } catch (err: any) {
    return json({ ok: false, error: err?.message || 'Save error' }, 500);
  }
}
