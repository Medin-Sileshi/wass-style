import type { APIRoute } from 'astro';

/**
 * GET — Fetch all portfolio images for the logged-in employee
 */
export const GET: APIRoute = async ({ locals }) => {
  try {
    const user = (locals as any).user;
    if (!user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
    }

    const runtime = (locals as any).runtime;
    const DB = runtime.env.DB;

    const { results } = await DB.prepare('SELECT * FROM employee_portfolio_images WHERE employee_id = ? ORDER BY created_at DESC')
      .bind(user.id)
      .all();
    
    return new Response(JSON.stringify(results), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
};

/**
 * POST — Save a new portfolio image record
 */
export const POST: APIRoute = async ({ request, locals }) => {
  try {
    const user = (locals as any).user;
    if (!user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
    }

    const body = await request.json();
    const { image_url, r2_key, description } = body;

    if (!image_url || !r2_key) {
      return new Response(JSON.stringify({ error: 'Image URL and R2 key are required' }), { status: 400 });
    }

    const runtime = (locals as any).runtime;
    const DB = runtime.env.DB;

    const result = await DB.prepare(`
      INSERT INTO employee_portfolio_images (employee_id, image_url, r2_key, description)
      VALUES (?, ?, ?, ?)
    `).bind(user.id, image_url, r2_key, description || '').run();

    return new Response(JSON.stringify({ success: true, id: result.meta.last_row_id }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
};
