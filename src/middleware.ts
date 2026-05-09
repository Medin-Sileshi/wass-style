import { defineMiddleware } from 'astro:middleware';
import { verifyJWT } from './utils/auth';

export const onRequest = defineMiddleware(async (context, next) => {
  const { locals, request, cookies, redirect, url } = context;
  const token = cookies.get('auth_token')?.value;
  const runtime: any = locals.runtime;
  const secret = runtime?.env?.ADMIN_JWT_SECRET || 'dev_secret_only_for_local';

  // Define paths that require authentication
  const isPublicApi = (
    url.pathname.startsWith('/api/auth/login') ||
    (request.method === 'GET' && url.pathname.startsWith('/api/services')) ||
    (request.method === 'GET' && url.pathname.startsWith('/api/employees')) ||
    (request.method === 'GET' && url.pathname.startsWith('/api/branches')) ||
    (request.method === 'POST' && url.pathname === '/api/reservations')
  );

  const isProtectedPath = url.pathname.startsWith('/api/') && !isPublicApi;
  const isAdminPath = url.pathname.startsWith('/admin') && !url.pathname.startsWith('/admin/login');
  const isPortalPath = url.pathname.startsWith('/portal') && !url.pathname.startsWith('/portal/login');

  if (isProtectedPath || isAdminPath || isPortalPath) {
    if (!token) {
      if (url.pathname.startsWith('/api/')) {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
      }
      return redirect('/admin/login'); // Or appropriate login page
    }

    const payload = await verifyJWT(token, secret);
    if (!payload) {
      cookies.delete('auth_token', { path: '/' });
      if (url.pathname.startsWith('/api/')) {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
      }
      return redirect('/admin/login');
    }

    // Role-based access control
    if (isAdminPath && payload.role !== 'super_admin') {
      return redirect('/portal'); // Redirect regular employees to their portal
    }

    // Attach user payload to locals for use in routes
    (locals as any).user = payload;
  }

  return next();
});
