import 'dotenv/config';
import TelegramDriverBot from './telegram-bot.js';

const TELEGRAM_BOT_TOKEN = process.env['TELEGRAM_BOT_TOKEN'];
const TELEGRAM_CHAT_ID = process.env['TELEGRAM_CHAT_ID'];

if (!TELEGRAM_BOT_TOKEN) {
  throw new Error('TELEGRAM_BOT_TOKEN is required');
}

// Singleton bot instance used by the Hono app
export const bot = new TelegramDriverBot(TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID);

export default bot;


