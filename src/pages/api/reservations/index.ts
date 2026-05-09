import type { APIRoute } from 'astro';
import { sendTelegramMessage, formatReservationMessage } from '../../../utils/telegram';

/**
 * GET — Fetch all reservations (Admin only)
 */
export const GET: APIRoute = async ({ request, locals }) => {
  try {
    const user = (locals as any).user;
    if (!user || user.role !== 'super_admin') {
      return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403 });
    }

    const url = new URL(request.url);
    const branch_id = url.searchParams.get('branch_id');
    const status = url.searchParams.get('status');
    const runtime = (locals as any).runtime;
    const DB = runtime.env.DB;

    let query = `
      SELECT r.*, b.name_en as branch_name, e.full_name as employee_name, s.name_en as service_name
      FROM reservations r
      LEFT JOIN branches b ON r.branch_id = b.id
      LEFT JOIN employees e ON r.employee_id = e.id
      LEFT JOIN services s ON r.service_id = s.id
      WHERE 1=1
    `;
    const params: any[] = [];

    if (branch_id) {
      query += ' AND r.branch_id = ?';
      params.push(branch_id);
    }
    if (status) {
      query += ' AND r.status = ?';
      params.push(status);
    }

    query += ' ORDER BY appointment_datetime DESC';

    const { results } = await DB.prepare(query).bind(...params).all();
    
    return new Response(JSON.stringify(results), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
};

/**
 * POST — Create a new reservation (Public)
 * Trigger Telegram notification asynchronously as per PRD (NFR-04)
 */
export const POST: APIRoute = async ({ request, locals }) => {
  try {
    const body = await request.json();
    const { branch_id, employee_id, customer_name, customer_phone, service_id, appointment_datetime, notes } = body;

    if (!branch_id || !customer_name || !customer_phone || !service_id || !appointment_datetime) {
      return new Response(JSON.stringify({ error: 'Required fields missing' }), { status: 400 });
    }

    const runtime = (locals as any).runtime;
    const { DB, TELEGRAM_BOT_TOKEN } = runtime.env;

    // 1. Fetch names for the message (NFR-17)
    const [branch, employee, service] = await Promise.all([
      DB.prepare('SELECT name_en, telegram_chat_id FROM branches WHERE id = ?').bind(branch_id).first(),
      employee_id ? DB.prepare('SELECT full_name, telegram_chat_id FROM employees WHERE id = ?').bind(employee_id).first() : null,
      DB.prepare('SELECT name_en FROM services WHERE id = ?').bind(service_id).first()
    ]);

    if (!branch || !service) {
      return new Response(JSON.stringify({ error: 'Branch or service not found' }), { status: 400 });
    }

    // 2. Save to database
    const result = await DB.prepare(`
      INSERT INTO reservations (branch_id, employee_id, customer_name, customer_phone, service_id, appointment_datetime, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).bind(branch_id, employee_id || null, customer_name, customer_phone, service_id, appointment_datetime, notes || '').run();

    const reservationId = result.meta.last_row_id;

    // 3. Trigger Telegram Notification asynchronously (NFR-04)
    if (TELEGRAM_BOT_TOKEN) {
      const message = formatReservationMessage(body, branch.name_en, service.name_en, employee?.full_name);
      
      // Determine recipient: personal Telegram Chat ID first, else branch group chat
      const chatId = employee?.telegram_chat_id || branch.telegram_chat_id;
      
      if (chatId) {
        runtime.ctx.waitUntil((async () => {
          const res = await sendTelegramMessage({
            token: TELEGRAM_BOT_TOKEN,
            chatId: chatId,
            message: message
          });
          
          const success = res.ok ? 1 : 0;
          const errorMsg = res.ok ? null : await res.text();
          
          // Log result (FR-12, NFR-18)
          await DB.prepare(`
            INSERT INTO telegram_notification_log (reservation_id, chat_id_used, success, error_message)
            VALUES (?, ?, ?, ?)
          `).bind(reservationId, chatId, success, errorMsg).run();
          
          if (!success) {
            await DB.prepare('UPDATE reservations SET telegram_notified = 0, telegram_error = ? WHERE id = ?')
              .bind(errorMsg, reservationId).run();
          } else {
            await DB.prepare('UPDATE reservations SET telegram_notified = 1 WHERE id = ?')
              .bind(reservationId).run();
          }
        })());
      }
    }
    
    return new Response(JSON.stringify({ success: true, id: reservationId }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
};
