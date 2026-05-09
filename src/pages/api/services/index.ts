import type { APIRoute } from 'astro';

/**
 * GET — Fetch all services (optionally filter by branch)
 */
export const GET: APIRoute = async ({ request, locals }) => {
  try {
    const url = new URL(request.url);
    const branch_id = url.searchParams.get('branch_id');
    const runtime = (locals as any).runtime;
    const DB = runtime.env.DB;

    let query = 'SELECT * FROM services WHERE is_active = 1';
    const params: any[] = [];

    if (branch_id) {
      query += ' AND branch_id = ?';
      params.push(branch_id);
    }

    query += ' ORDER BY name_en ASC';

    const { results } = await DB.prepare(query).bind(...params).all();
    
    return new Response(JSON.stringify(results), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
};

/**
 * POST — Create a new service (Super Admin only)
 */
export const POST: APIRoute = async ({ request, locals }) => {
  try {
    const user = (locals as any).user;
    if (!user || user.role !== 'super_admin') {
      return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403 });
    }

    const body = await request.json();
    const { branch_id, name_en, name_am, price_etb, duration_minutes } = body;

    if (!branch_id || !name_en || !price_etb) {
      return new Response(JSON.stringify({ error: 'Branch id, name, and price are required' }), { status: 400 });
    }

    const runtime = (locals as any).runtime;
    const DB = runtime.env.DB;

    const result = await DB.prepare(`
      INSERT INTO services (branch_id, name_en, name_am, price_etb, duration_minutes)
      VALUES (?, ?, ?, ?, ?)
    `).bind(branch_id, name_en, name_am, price_etb, duration_minutes).run();

    return new Response(JSON.stringify({ success: true, id: result.meta.last_row_id }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
};
