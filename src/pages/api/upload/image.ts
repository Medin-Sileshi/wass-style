import type { APIRoute } from 'astro';

/**
 * POST — Handle image upload to R2
 * Expects multipart/form-data with an 'image' file.
 */
export const POST: APIRoute = async ({ request, locals }) => {
  try {
    const user = (locals as any).user;
    if (!user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get('image') as File;

    if (!file) {
      return new Response(JSON.stringify({ error: 'No image provided' }), { status: 400 });
    }

    const runtime = (locals as any).runtime;
    const R2 = runtime.env.IMAGES_BUCKET; // Binding from wrangler.toml

    if (!R2) {
      return new Response(JSON.stringify({ error: 'R2 bucket binding not found' }), { status: 500 });
    }

    // Generate a unique key
    const timestamp = Date.now();
    const extension = file.name.split('.').pop();
    const key = `uploads/${user.id}/${timestamp}.${extension}`;

    // Upload to R2
    await R2.put(key, file.stream(), {
      httpMetadata: { contentType: file.type }
    });

    // Public URL (assuming the bucket has a public domain or a worker proxy)
    // For this project, we'll assume a custom domain is configured in Cloudflare
    // Or we use the R2_PUBLIC_URL environment variable
    const publicUrlBase = runtime.env.R2_PUBLIC_URL || 'https://images.wass-style.com';
    const publicUrl = `${publicUrlBase}/${key}`;

    return new Response(JSON.stringify({ 
      success: true, 
      url: publicUrl, 
      key: key 
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
};
