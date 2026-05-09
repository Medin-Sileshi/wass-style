import type { APIRoute } from 'astro';

/**
 * DELETE — Delete a portfolio image and its R2 object
 */
export const DELETE: APIRoute = async ({ params, locals }) => {
  try {
    const { id } = params;
    const user = (locals as any).user;
    if (!user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
    }

    const runtime = (locals as any).runtime;
    const { DB, IMAGES_BUCKET: R2 } = runtime.env;

    // 1. Fetch metadata to get the R2 key
    const image = await DB.prepare('SELECT * FROM employee_portfolio_images WHERE id = ? AND employee_id = ?')
      .bind(id, user.id)
      .first();

    if (!image) {
      return new Response(JSON.stringify({ error: 'Image not found' }), { status: 404 });
    }

    // 2. Delete from R2
    if (R2 && image.r2_key) {
      await R2.delete(image.r2_key);
    }

    // 3. Delete from DB
    await DB.prepare('DELETE FROM employee_portfolio_images WHERE id = ?').bind(id).run();

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
};
