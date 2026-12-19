// Cloudflare Pages Function: POST /api/orders -> D1 (SQL) + R2 (Docs Storage)
export async function onRequestPost(context: { request: Request; env: { DB: any; DOCS: any } }) {
  try {
    const fd = await context.request.formData();
    const id = 'ord_' + crypto.randomUUID().slice(0, 8);
    const file = fd.get('file') as File | null;
    let fileName = '';
    let r2Key = '';

    if (file && file.size > 0 && context.env.DOCS) {
      fileName = file.name;
      r2Key = `${id}/${file.name}`;
      await context.env.DOCS.put(r2Key, await file.arrayBuffer(), {
        httpMetadata: { contentType: file.type || 'application/octet-stream' }
      });
    }

    await context.env.DB.prepare(
      `INSERT INTO orders (id, client_name, client_contact, project_type, budget, ref_link, details, file_name, file_r2_key, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'New')`
    ).bind(
      id,
      String(fd.get('name') || ''),
      String(fd.get('contact') || ''),
      String(fd.get('type') || 'Website / Portfolio'),
      String(fd.get('budget') || ''),
      String(fd.get('refLink') || ''),
      String(fd.get('details') || ''),
      fileName,
      r2Key
    ).run();

    return new Response(JSON.stringify({ ok: true, id }), { headers: { 'Content-Type': 'application/json' } });
  } catch (err: any) {
    return new Response(JSON.stringify({ ok: false, error: err?.message || 'Error' }), { status: 500 });
  }
}
