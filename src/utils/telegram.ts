/**
 * Telegram Bot API utilities for Wass-Style notifications.
 */

interface SendTelegramMessageParams {
  token: string;
  chatId: string;
  message: string;
}

/**
 * Sends a message via the Telegram Bot API.
 */
export async function sendTelegramMessage({ token, chatId, message }: SendTelegramMessageParams) {
  const url = `https://api.telegram.org/bot${token}/sendMessage`;
  
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text: message,
      parse_mode: 'HTML'
    })
  });

  return response;
}

/**
 * Formats a reservation notification message.
 */
export function formatReservationMessage(reservation: any, branchName: string, serviceName: string, barberName?: string): string {
  let msg = `<b>New Reservation at ${branchName}</b>\n\n`;
  msg += `👤 <b>Customer:</b> ${reservation.customer_name}\n`;
  msg += `📞 <b>Phone:</b> ${reservation.customer_phone}\n`;
  msg += `📅 <b>Date/Time:</b> ${reservation.appointment_datetime}\n`;
  msg += `💇‍♂️ <b>Service:</b> ${serviceName}\n`;
  
  if (barberName) {
    msg += `✂️ <b>Barber:</b> ${barberName}\n`;
  }
  
  if (reservation.notes) {
    msg += `📝 <b>Notes:</b> ${reservation.notes}\n`;
  }
  
  return msg;
}
