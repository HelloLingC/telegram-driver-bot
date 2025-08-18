import TelegramBot from 'node-telegram-bot-api';
import prisma from '../lib/prisma.js';

// Use the TelegramBot types directly
type TelegramMessage = TelegramBot.Message;
type TelegramDocument = TelegramBot.Document;
type TelegramPhotoSize = TelegramBot.PhotoSize;
type TelegramVideo = TelegramBot.Video;
type TelegramAudio = TelegramBot.Audio;
type TelegramVoice = TelegramBot.Voice;
type TelegramAnimation = TelegramBot.Animation;

class TelegramDriverBot {
  private bot: TelegramBot;
  private allowedChatId: number | null;

  constructor(token: string, allowedChatId?: string) {
    // For webhook mode, we don't start polling immediately
    this.bot = new TelegramBot(token, { polling: false });
    this.allowedChatId = allowedChatId ? parseInt(allowedChatId, 10) : null;
    
    this.initializeBot();
  }

  private initializeBot() {
    // Handle document messages (files)
    this.bot.on('document', async (msg: TelegramMessage) => {
      if (!this.isAllowedChat(msg.chat.id)) return;
      
      await this.handleFileMessage(msg, 'document');
    });

    // Handle photo messages
    this.bot.on('photo', async (msg: TelegramMessage) => {
      if (!this.isAllowedChat(msg.chat.id)) return;
      
      await this.handleFileMessage(msg, 'photo');
    });

    // Handle video messages
    this.bot.on('video', async (msg: TelegramMessage) => {
      if (!this.isAllowedChat(msg.chat.id)) return;
      
      await this.handleFileMessage(msg, 'video');
    });

    // Handle audio messages
    this.bot.on('audio', async (msg: TelegramMessage) => {
      if (!this.isAllowedChat(msg.chat.id)) return;
      
      await this.handleFileMessage(msg, 'audio');
    });

    // Handle voice messages
    this.bot.on('voice', async (msg: TelegramMessage) => {
      if (!this.isAllowedChat(msg.chat.id)) return;
      
      await this.handleFileMessage(msg, 'voice');
    });

    // Handle animation messages (GIFs)
    this.bot.on('animation', async (msg: TelegramMessage) => {
      if (!this.isAllowedChat(msg.chat.id)) return;
      
      await this.handleFileMessage(msg, 'animation');
    });

    console.log('Telegram Driver Bot initialized');
  }

  private isAllowedChat(chatId: number): boolean {
    // If no allowed chat ID is set, allow all
    if (!this.allowedChatId) return true;
    
    // Check if the message is from the allowed chat
    return chatId === this.allowedChatId;
  }

  private async handleFileMessage(msg: TelegramMessage, fileType: string) {
    try {
      console.log(`Received ${fileType} file from chat ${msg.chat.id}`);
      
      // Extract file information based on type
      let fileData: {
        fileId: string;
        fileUniqueId: string,
        fileName?: string | null;
        fileSize?: number | null;
        mimeType?: string | null;
      } | null = null;

      switch (fileType) {
        case 'document':
          if (msg.document) {
            fileData = {
              fileId: msg.document.file_id,
              fileUniqueId: msg.document.file_unique_id,
              fileName: msg.document.file_name ?? null,
              fileSize: msg.document.file_size ?? null,
              mimeType: msg.document.mime_type ?? null
            };
          }
          break;
          
        case 'photo':
          if (msg.photo && msg.photo.length > 0) {
            // Get the largest photo
            const largestPhoto = msg.photo.reduce((prev, current) => 
              (prev.file_size || 0) > (current.file_size || 0) ? prev : current
            );
            
            fileData = {
              fileId: largestPhoto.file_id,
              fileUniqueId: largestPhoto.file_unique_id,
              fileSize: largestPhoto.file_size ?? null
            };
          }
          break;
          
        case 'video':
          if (msg.video) {
            fileData = {
              fileId: msg.video.file_id,
              fileUniqueId: msg.video.file_unique_id,
              fileSize: msg.video.file_size ?? null,
              mimeType: msg.video.mime_type ?? null
            };
          }
          break;
          
        case 'audio':
          if (msg.audio) {
            fileData = {
              fileId: msg.audio.file_id,
              fileUniqueId: msg.audio.file_unique_id,
              fileName: null,
              fileSize: msg.audio.file_size ?? null,
              mimeType: msg.audio.mime_type ?? null
            };
          }
          break;
          
        case 'voice':
          if (msg.voice) {
            fileData = {
              fileId: msg.voice.file_id,
              fileUniqueId: msg.voice.file_unique_id,
              fileSize: msg.voice.file_size ?? null,
              mimeType: msg.voice.mime_type ?? null
            };
          }
          break;
          
        case 'animation':
          if (msg.animation) {
            fileData = {
              fileId: msg.animation.file_id,
              fileUniqueId: msg.animation.file_unique_id,
              fileName: msg.animation.file_name ?? null,
              fileSize: msg.animation.file_size ?? null,
              mimeType: msg.animation.mime_type ?? null
            };
          }
          break;
      }

      if (!fileData) {
        console.log('No file data found in message');
        return;
      }

      // Save file information to database
      const savedFile = await prisma.file.create({
        data: {
          fileId: fileData.fileId,
          fileName: fileData.fileName ?? null,
          fileType: fileType,
          fileSize: fileData.fileSize ?? null,
          caption: msg.caption ?? null,
          chatId: BigInt(msg.chat.id),
          messageId: msg.message_id,
          userId: msg.from ? BigInt(msg.from.id) : null,
          userName: msg.from?.username ?? null
        }
      });

      console.log(`Saved file info to database: ${savedFile.id}`);
    } catch (error) {
      console.error('Error handling file message:', error);
    }
  }

  public stop() {
    this.bot.stopPolling();
  }

  public async processUpdate(update: any) {
    return this.bot.processUpdate(update);
  }

  public async setWebHook(url: string) {
    return this.bot.setWebHook(url);
  }

  public async deleteWebHook() {
    return this.bot.deleteWebHook();
  }

  public async getWebHookInfo() {
    return this.bot.getWebHookInfo();
  }
}

export default TelegramDriverBot;