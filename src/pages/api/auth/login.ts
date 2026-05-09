import type { APIRoute } from 'astro';
import { hashPassword, signJWT, verifyPassword } from '../../../utils/auth';

export const POST: APIRoute = async ({ request, locals }) => {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return new Response(JSON.stringify({ error: 'Email and password are required' }), { status: 400 });
    }

    // Access Cloudflare D1
    const runtime = (locals as any).runtime;
    if (!runtime || !runtime.env || !runtime.env.DB) {
      return new Response(JSON.stringify({ error: 'Database binding not found' }), { status: 500 });
    }

    const { DB, ADMIN_JWT_SECRET } = runtime.env;

    // Find employee by email
    const result = await DB.prepare('SELECT * FROM employees WHERE email = ? AND is_active = 1 LIMIT 1')
      .bind(email)
      .first();

    if (!result) {
      return new Response(JSON.stringify({ error: 'Invalid credentials' }), { status: 401 });
    }

    // Verify password
    const isPasswordValid = await verifyPassword(password, result.password_hash);
    if (!isPasswordValid) {
      return new Response(JSON.stringify({ error: 'Invalid credentials' }), { status: 401 });
    }

    // Create JWT
    const token = await signJWT(
      { 
        id: result.id, 
        email: result.email, 
        role: result.role,
        full_name: result.full_name,
        branch_id: result.branch_id
      },
      ADMIN_JWT_SECRET || 'dev_secret_only_for_local'
    );

    // Set HttpOnly cookie
    return new Response(JSON.stringify({ success: true, role: result.role }), {
      status: 200,
      headers: {
        'Set-Cookie': `auth_token=${token}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${60 * 60 * 24}`,
        'Content-Type': 'application/json'
      }
    });

  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
};
