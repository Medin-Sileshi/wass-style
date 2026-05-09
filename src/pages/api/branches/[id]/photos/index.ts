import type { APIRoute } from 'astro';

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

/**
 * GET — Fetch all photos for a branch (public)
 */
export const GET: APIRoute = async ({ params, locals }) => {
  try {
    const { id } = params;
    const runtime = locals.runtime;
    const DB = runtime.env.DB;

    const { results } = await DB.prepare(
      'SELECT * FROM branch_photos WHERE branch_id = ? ORDER BY display_order ASC, created_at ASC'
    ).bind(id).all();

    return new Response(JSON.stringify(results), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
};

/**
 * POST — Upload a new photo for a branch (Super Admin only)
 * Expects multipart/form-data: { image: File, type: 'interior' | 'exterior' }
 */
export const POST: APIRoute = async ({ params, request, locals }) => {
  try {
    const user = locals.user;
    if (!user || user.role !== 'super_admin') {
      return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403 });
    }

    const { id: branchId } = params;
    const runtime = locals.runtime;
    const { DB, IMAGES_BUCKET: R2, R2_PUBLIC_URL } = runtime.env;

    const formData = await request.formData();
    const file = formData.get('image') as File | null;
    const type = formData.get('type') as string | null;

    // Validate inputs
    if (!file) {
      return new Response(JSON.stringify({ error: 'No image provided' }), { status: 400 });
    }
    if (type !== 'interior' && type !== 'exterior') {
      return new Response(JSON.stringify({ error: 'type must be "interior" or "exterior"' }), { status: 400 });
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      return new Response(JSON.stringify({ error: 'Only JPEG, PNG, and WebP images are allowed' }), { status: 400 });
    }
    if (file.size > MAX_SIZE_BYTES) {
      return new Response(JSON.stringify({ error: 'Image must be 10 MB or smaller' }), { status: 400 });
    }
    if (!R2) {
      return new Response(JSON.stringify({ error: 'R2 bucket binding not configured' }), { status: 500 });
    }

    // Build a unique R2 key
    const timestamp = Date.now();
    const ext = file.name.split('.').pop() || 'jpg';
    const r2Key = `branches/${branchId}/${type}/${timestamp}.${ext}`;

    // Stream upload to R2
    await R2.put(r2Key, file.stream(), {
      httpMetadata: { contentType: file.type },
    });

    // Build public URL
    const publicUrlBase = R2_PUBLIC_URL || 'https://images.wass-style.com';
    const url = `${publicUrlBase}/${r2Key}`;

    // Determine display order (append after last photo of this type)
    const last = await DB.prepare(
      'SELECT MAX(display_order) as max_order FROM branch_photos WHERE branch_id = ? AND type = ?'
    ).bind(branchId, type).first<{ max_order: number | null }>();
    const displayOrder = (last?.max_order ?? -1) + 1;

    // Save metadata to D1
    const result = await DB.prepare(`
      INSERT INTO branch_photos (branch_id, r2_key, url, type, display_order)
      VALUES (?, ?, ?, ?, ?)
    `).bind(branchId, r2Key, url, type, displayOrder).run();

    return new Response(JSON.stringify({ success: true, id: result.meta.last_row_id, url, key: r2Key }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
};
