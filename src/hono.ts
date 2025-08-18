import { Hono } from 'hono';
import api from './api/index.js';
import bot from './bot/instance.js';

// Add the API routes to the Hono app
const app = new Hono();

// Health check endpoint
app.get('/', (c) => {
  return c.json({
    message: 'Telegram Driver Bot API on Cloudflare Workers',
    timestamp: new Date().toISOString()
  });
});

// Webhook endpoint for Telegram
app.post('/webhook', async (c) => {
  try {
    const update = await c.req.json();
    await bot.processUpdate(update);
    return c.json({ success: true });
  } catch (error) {
    console.error('Error processing webhook:', error);
    return c.json({ success: false, error: error }, 500);
  }
});

// Mount the API routes
app.route('/api', api);

// Webhook management helpers (optional)
app.post('/webhook/set', async (c) => {
  try {
    const baseUrl = c.req.header('x-external-url') || (c.env as { BASE_URL?: string })?.BASE_URL || process.env['BASE_URL'];
    const override = (await c.req.json().catch(() => null))?.url as string | undefined;
    const url = override || (baseUrl ? `${baseUrl}/webhook` : undefined);
    if (!url) return c.json({ error: 'Webhook URL not provided. Send {"url": "https://..."} or set BASE_URL/x-external-url.' }, 400);
    const res = await bot.setWebHook(url);
    return c.json(res);
  } catch (error) {
    console.error('Error setting webhook:', error);
    return c.json({ error: 'Failed to set webhook' }, 500);
  }
});

app.post('/webhook/delete', async (c) => {
  try {
    const res = await bot.deleteWebHook();
    return c.json(res);
  } catch (error) {
    console.error('Error deleting webhook:', error);
    return c.json({ error: 'Failed to delete webhook' }, 500);
  }
});

app.get('/webhook/info', async (c) => {
  try {
    const info = await bot.getWebHookInfo();
    return c.json(info);
  } catch (error) {
    console.error('Error getting webhook info:', error);
    return c.json({ error: 'Failed to get webhook info' }, 500);
  }
});

export default app;