import { ApiError } from '../utils/ApiError.js';
import { logger } from '../utils/logger.js';

let sendMessage;

export function setTelegramSender(sender) {
  sendMessage = sender;
}

export function isTelegramReady() {
  return Boolean(sendMessage);
}

export async function sendTelegramCode(chatId, code, purpose) {
  if (!sendMessage) {
    throw new ApiError(503, 'Telegram bot ishga tushmagan.', { code: 'TELEGRAM_DELIVERY_UNAVAILABLE' });
  }
  const telegramChatId = Number(chatId);
  if (!Number.isSafeInteger(telegramChatId)) {
    throw new ApiError(503, 'Telegram akkaunti yaroqsiz.', { code: 'TELEGRAM_DELIVERY_UNAVAILABLE' });
  }
  const text = purpose === 'verify'
    ? `ATHLETIX tasdiqlash kodi: ${code}. Kod 10 daqiqa amal qiladi.`
    : `ATHLETIX parolni tiklash kodi: ${code}. Kod 10 daqiqa amal qiladi.`;
  try {
    await sendMessage(telegramChatId, text);
  } catch (error) {
    logger.error('Telegram orqali kod yuborilmadi:', error.message);
    throw new ApiError(503, 'Telegramga kod yuborilmadi. Bot sozlamalarini tekshiring.', {
      code: 'TELEGRAM_DELIVERY_FAILED',
    });
  }
}
