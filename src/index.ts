import 'dotenv/config';
import { serve } from '@hono/node-server';
import app from './hono.js';

const PORT = parseInt(process.env['PORT'] || '8787', 10);

serve({ fetch: app.fetch, port: PORT });

console.log(`Server running on http://localhost:${PORT}`);
if (process.env['BASE_URL']) {
  console.log(`Webhook endpoint: ${process.env['BASE_URL']}/webhook`);
}