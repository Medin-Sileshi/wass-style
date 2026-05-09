import type { APIRoute } from 'astro';
import { hashPassword } from '../../../utils/auth';

/**
 * GET — Fetch all employees
 */
export const GET: APIRoute = async ({ locals }) => {
  try {
    const runtime = (locals as any).runtime;
    const DB = runtime.env.DB;

    // We join with branches to show the branch name
    const { results } = await DB.prepare(`
      SELECT e.*, b.name_en as branch_name
      FROM employees e
      LEFT JOIN branches b ON e.branch_id = b.id
      ORDER BY e.full_name ASC
    `).all();
    
    return new Response(JSON.stringify(results), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
};

/**
 * POST — Create a new employee (Super Admin only)
 */
export const POST: APIRoute = async ({ request, locals }) => {
  try {
    const user = (locals as any).user;
    if (!user || user.role !== 'super_admin') {
      return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403 });
    }

    const body = await request.json();
    const { full_name, email, password, title, branch_id, role } = body;

    if (!full_name || !email || !password) {
      return new Response(JSON.stringify({ error: 'Full name, email, and password are required' }), { status: 400 });
    }

    const runtime = (locals as any).runtime;
    const DB = runtime.env.DB;

    // Hash the password
    const password_hash = await hashPassword(password);

    const result = await DB.prepare(`
      INSERT INTO employees (full_name, email, password_hash, title, branch_id, role, must_reset_password)
      VALUES (?, ?, ?, ?, ?, ?, 1)
    `).bind(full_name, email, password_hash, title, branch_id, role || 'employee').run();

    return new Response(JSON.stringify({ success: true, id: result.meta.last_row_id }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err: any) {
    if (err.message.includes('UNIQUE constraint failed')) {
      return new Response(JSON.stringify({ error: 'Email already exists' }), { status: 400 });
    }
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
};
