import type { APIRoute } from 'astro';

/**
 * GET — Fetch all branches
 */
export const GET: APIRoute = async ({ locals }) => {
  try {
    const runtime = (locals as any).runtime;
    const DB = runtime.env.DB;

    const { results } = await DB.prepare('SELECT * FROM branches ORDER BY name_en ASC').all();
    
    return new Response(JSON.stringify(results), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
};

/**
 * POST — Create a new branch (Super Admin only)
 */
export const POST: APIRoute = async ({ request, locals }) => {
  try {
    const user = (locals as any).user;
    if (!user || user.role !== 'super_admin') {
      return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403 });
    }

    const body = await request.json();
    const { name_en, name_am, address_en, address_am, latitude, longitude, phone_number, whatsapp_number, telegram_chat_id, hours_open, hours_close, days_open } = body;

    const runtime = (locals as any).runtime;
    const DB = runtime.env.DB;

    const result = await DB.prepare(`
      INSERT INTO branches (name_en, name_am, address_en, address_am, latitude, longitude, phone_number, whatsapp_number, telegram_chat_id, hours_open, hours_close, days_open)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(name_en, name_am, address_en, address_am, latitude, longitude, phone_number, whatsapp_number, telegram_chat_id, hours_open, hours_close, days_open).run();

    return new Response(JSON.stringify({ success: true, id: result.meta.last_row_id }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
};
