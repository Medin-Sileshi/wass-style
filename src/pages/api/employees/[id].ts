import type { APIRoute } from 'astro';
import { hashPassword } from '../../../utils/auth';

/**
 * GET — Fetch specific employee
 */
export const GET: APIRoute = async ({ params, locals }) => {
  try {
    const { id } = params;
    const runtime = (locals as any).runtime;
    const DB = runtime.env.DB;

    const employee = await DB.prepare(`
      SELECT e.*, b.name_en as branch_name
      FROM employees e
      LEFT JOIN branches b ON e.branch_id = b.id
      WHERE e.id = ?
      LIMIT 1
    `).bind(id).first();

    if (!employee) {
      return new Response(JSON.stringify({ error: 'Employee not found' }), { status: 404 });
    }

    return new Response(JSON.stringify(employee), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
};

/**
 * PUT — Update employee profile (Admin or the Employee themselves)
 */
export const PUT: APIRoute = async ({ params, request, locals }) => {
  try {
    const user = (locals as any).user;
    const { id } = params;

    // Check permissions: either Super Admin or the employee themselves
    if (!user || (user.role !== 'super_admin' && user.id.toString() !== id)) {
      return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403 });
    }

    const body = await request.json();
    const runtime = (locals as any).runtime;
    const DB = runtime.env.DB;

    // Fields that any authorized user can update
    const { full_name, bio_en, bio_am, specialties, telegram_chat_id, headshot_url, headshot_r2_key } = body;

    // Fields only Super Admin can update
    const { role, branch_id, is_active, email, password } = body;

    const updates: string[] = [];
    const values: any[] = [];

    const addUpdate = (col: string, val: any) => {
      if (val !== undefined) {
        updates.push(`${col} = ?`);
        values.push(val);
      }
    };

    addUpdate('full_name', full_name);
    addUpdate('bio_en', bio_en);
    addUpdate('bio_am', bio_am);
    addUpdate('specialties', specialties);
    addUpdate('telegram_chat_id', telegram_chat_id);
    addUpdate('headshot_url', headshot_url);
    addUpdate('headshot_r2_key', headshot_r2_key);

    if (user.role === 'super_admin') {
      addUpdate('role', role);
      addUpdate('branch_id', branch_id);
      addUpdate('is_active', is_active);
      addUpdate('email', email);
      if (password) {
        const password_hash = await hashPassword(password);
        addUpdate('password_hash', password_hash);
      }
    }

    if (updates.length === 0) {
      return new Response(JSON.stringify({ error: 'No fields to update' }), { status: 400 });
    }

    values.push(id);
    await DB.prepare(`UPDATE employees SET ${updates.join(', ')} WHERE id = ?`).bind(...values).run();

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
};

/**
 * DELETE — Delete/Deactivate employee (Super Admin only)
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

    // Deactivate instead of deleting to preserve data (as per PRD)
    await DB.prepare('UPDATE employees SET is_active = 0, deactivated_at = ? WHERE id = ?')
      .bind(new Date().toISOString(), id)
      .run();

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
};
