import type { APIRoute } from 'astro';

/**
 * GET — Fetch specific reservation (Admin only)
 */
export const GET: APIRoute = async ({ params, locals }) => {
  try {
    const user = (locals as any).user;
    if (!user || user.role !== 'super_admin') {
      return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403 });
    }

    const { id } = params;
    const runtime = (locals as any).runtime;
    const DB = runtime.env.DB;

    const reservation = await DB.prepare(`
      SELECT r.*, b.name_en as branch_name, e.full_name as employee_name, s.name_en as service_name
      FROM reservations r
      LEFT JOIN branches b ON r.branch_id = b.id
      LEFT JOIN employees e ON r.employee_id = e.id
      LEFT JOIN services s ON r.service_id = s.id
      WHERE r.id = ?
      LIMIT 1
    `).bind(id).first();

    if (!reservation) {
      return new Response(JSON.stringify({ error: 'Reservation not found' }), { status: 404 });
    }

    return new Response(JSON.stringify(reservation), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
};

/**
 * PUT — Update reservation status
 * Super Admin: can update any field on any reservation.
 * Employee: can only set status='completed' on their own reservations.
 */
export const PUT: APIRoute = async ({ params, request, locals }) => {
  try {
    const user = (locals as any).user;
    if (!user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
    }

    const { id } = params;
    const body = await request.json();
    const { status, employee_id, appointment_datetime, notes } = body;

    // Employees can only mark their own reservations as 'completed'
    if (user.role !== 'super_admin') {
      if (status !== 'completed' || employee_id !== undefined || appointment_datetime !== undefined || notes !== undefined) {
        return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403 });
      }
    }

    if (!status && employee_id === undefined && appointment_datetime === undefined && notes === undefined) {
      return new Response(JSON.stringify({ error: 'No fields to update' }), { status: 400 });
    }

    const runtime = (locals as any).runtime;
    const DB = runtime.env.DB;

    // Employees: ensure the reservation belongs to them
    if (user.role !== 'super_admin') {
      const reservation = await DB.prepare('SELECT employee_id FROM reservations WHERE id = ?').bind(id).first();
      if (!reservation || reservation.employee_id !== user.id) {
        return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403 });
      }
    }

    const updates: string[] = [];
    const values: any[] = [];

    const addUpdate = (col: string, val: any) => {
      if (val !== undefined) {
        updates.push(`${col} = ?`);
        values.push(val);
      }
    };

    addUpdate('status', status);
    addUpdate('employee_id', employee_id);
    addUpdate('appointment_datetime', appointment_datetime);
    addUpdate('notes', notes);

    values.push(id);
    await DB.prepare(`UPDATE reservations SET ${updates.join(', ')} WHERE id = ?`).bind(...values).run();

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
};

/**
 * DELETE — Cancel reservation
 */
export const DELETE: APIRoute = async ({ params, locals }) => {
  try {
    const { id } = params;
    const runtime = (locals as any).runtime;
    const DB = runtime.env.DB;

    await DB.prepare("UPDATE reservations SET status = 'cancelled' WHERE id = ?").bind(id).run();

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
};
