import type { APIRoute } from 'astro';

/**
 * GET — Fetch specific service
 */
export const GET: APIRoute = async ({ params, locals }) => {
  try {
    const { id } = params;
    const runtime = (locals as any).runtime;
    const DB = runtime.env.DB;

    const service = await DB.prepare('SELECT * FROM services WHERE id = ? LIMIT 1')
      .bind(id)
      .first();

    if (!service) {
      return new Response(JSON.stringify({ error: 'Service not found' }), { status: 404 });
    }

    return new Response(JSON.stringify(service), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
};

/**
 * PUT — Update service (Super Admin only)
 */
export const PUT: APIRoute = async ({ params, request, locals }) => {
  try {
    const user = (locals as any).user;
    if (!user || user.role !== 'super_admin') {
      return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403 });
    }

    const { id } = params;
    const body = await request.json();
    const { name_en, name_am, price_etb, duration_minutes, is_active } = body;

    const runtime = (locals as any).runtime;
    const DB = runtime.env.DB;

    await DB.prepare(`
      UPDATE services SET
        name_en = ?, name_am = ?, price_etb = ?, duration_minutes = ?, is_active = ?
      WHERE id = ?
    `).bind(name_en, name_am, price_etb, duration_minutes, is_active, id).run();

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
};

/**
 * DELETE — Delete/Deactivate service (Super Admin only)
 */
export const DELETE: APIRoute = async ({ params, locals }) => {
  try {
    const user = (locals as any).user;
    if (!user || user.role !== 'super_admin') {
      return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403 });
    }

    const { id } = params;
    const runtime = (locals as any).runtime;
    const DB = runtime.env.DB;

    // Deactivate instead of deleting to preserve history (as per PRD)
    await DB.prepare('UPDATE services SET is_active = 0 WHERE id = ?').bind(id).run();

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
};
