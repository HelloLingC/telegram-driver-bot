import TelegramBot = require("node-telegram-bot-api");

const token = '6354509690:AAEekNkriGLa8MBb0piLQwSVDJLuadf6SvQ';

const bot = new TelegramBot(token, {polling: true});

bot.on('message', (msg) => {
    const chatId = msg.chat.id;

    bot.sendMessage(chatId, JSON.stringify(msg, null, 2));
});

console.log("Started")