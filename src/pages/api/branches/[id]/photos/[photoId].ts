import type { APIRoute } from 'astro';

/**
 * DELETE — Remove a specific branch photo (Super Admin only)
 * Deletes from R2 and then from D1.
 */
export const DELETE: APIRoute = async ({ params, locals }) => {
  try {
    const user = locals.user;
    if (!user || user.role !== 'super_admin') {
      return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403 });
    }

    const { id: branchId, photoId } = params;
    const runtime = locals.runtime;
    const { DB, IMAGES_BUCKET: R2 } = runtime.env;

    // Fetch the photo record, scoped to this branch for safety
    const photo = await DB.prepare(
      'SELECT * FROM branch_photos WHERE id = ? AND branch_id = ?'
    ).bind(photoId, branchId).first();

    if (!photo) {
      return new Response(JSON.stringify({ error: 'Photo not found' }), { status: 404 });
    }

    // Delete from R2 first (non-fatal if it fails — still clean up DB)
    if (R2 && photo.r2_key) {
      try {
        await R2.delete(photo.r2_key);
      } catch (_) {
        // Log and continue — the DB record must still be removed
        console.error(`R2 delete failed for key: ${photo.r2_key}`);
      }
    }

    // Delete from D1
    await DB.prepare('DELETE FROM branch_photos WHERE id = ?').bind(photoId).run();

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
};
