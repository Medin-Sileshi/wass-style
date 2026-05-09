import type { APIRoute } from 'astro';

/**
 * GET — Fetch specific branch
 */
export const GET: APIRoute = async ({ params, locals }) => {
  try {
    const { id } = params;
    const runtime = (locals as any).runtime;
    const DB = runtime.env.DB;

    const branch = await DB.prepare('SELECT * FROM branches WHERE id = ? LIMIT 1')
      .bind(id)
      .first();

    if (!branch) {
      return new Response(JSON.stringify({ error: 'Branch not found' }), { status: 404 });
    }

    return new Response(JSON.stringify(branch), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
};

/**
 * PUT — Update branch (Super Admin only)
 */
export const PUT: APIRoute = async ({ params, request, locals }) => {
  try {
    const user = (locals as any).user;
    if (!user || user.role !== 'super_admin') {
      return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403 });
    }

    const { id } = params;
    const body = await request.json();

    const runtime = (locals as any).runtime;
    const DB = runtime.env.DB;

    // Fetch existing branch for partial update
    const existing = await DB.prepare('SELECT * FROM branches WHERE id = ?').bind(id).first();
    if (!existing) {
      return new Response(JSON.stringify({ error: 'Branch not found' }), { status: 404 });
    }

    // Merge new values into existing values
    const merged = { ...existing, ...body };

    await DB.prepare(`
      UPDATE branches SET
        name_en = ?, name_am = ?, address_en = ?, address_am = ?,
        latitude = ?, longitude = ?, phone_number = ?, whatsapp_number = ?,
        telegram_chat_id = ?, hours_open = ?, hours_close = ?,
        days_open = ?, reservations_enabled = ?
      WHERE id = ?
    `).bind(
      merged.name_en, merged.name_am, merged.address_en, merged.address_am,
      merged.latitude, merged.longitude, merged.phone_number, merged.whatsapp_number,
      merged.telegram_chat_id, merged.hours_open, merged.hours_close,
      merged.days_open, merged.reservations_enabled, id
    ).run();

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
};

/**
 * DELETE — Delete branch (Super Admin only)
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

    await DB.prepare('DELETE FROM branches WHERE id = ?').bind(id).run();

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
};
