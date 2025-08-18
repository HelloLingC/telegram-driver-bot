import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import prisma from '../lib/prisma.js';

type Bindings = {
  DATABASE_URL: string;
};

type Variables = {
  prisma: typeof prisma;
};

export const api = new Hono<{ Bindings: Bindings; Variables: Variables }>();

// Middleware
api.use(logger());
api.use('*', cors());

// Routes
api.get('/', (c) => {
  return c.json({ 
    message: 'Telegram Driver Bot API', 
    timestamp: new Date().toISOString() 
  });
});

// Get all files
api.get('/files', async (c) => {
  try {
    const page = parseInt(c.req.query('page') || '1', 10);
    const limit = parseInt(c.req.query('limit') || '20', 10);
    const offset = (page - 1) * limit;
    
    const files = await prisma.file.findMany({
      skip: offset,
      take: limit,
      orderBy: {
        createdAt: 'desc'
      }
    });
    
    const total = await prisma.file.count();
    
    return c.json({
      data: files,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching files:', error);
    return c.json({ error: 'Failed to fetch files' }, 500);
  }
});

// Get file by ID
api.get('/files/:id', async (c) => {
  try {
    const id = c.req.param('id');
    
    const file = await prisma.file.findUnique({
      where: { id }
    });
    
    if (!file) {
      return c.json({ error: 'File not found' }, 404);
    }
    
    return c.json(file);
  } catch (error) {
    console.error('Error fetching file:', error);
    return c.json({ error: 'Failed to fetch file' }, 500);
  }
});

// Search files
api.get('/files/search/:query', async (c) => {
  try {
    const query = c.req.param('query');
    const page = parseInt(c.req.query('page') || '1', 10);
    const limit = parseInt(c.req.query('limit') || '20', 10);
    const offset = (page - 1) * limit;
    
    const files = await prisma.file.findMany({
      where: {
        OR: [
          { fileName: { contains: query, mode: 'insensitive' } },
          { caption: { contains: query, mode: 'insensitive' } },
          { fileType: { contains: query, mode: 'insensitive' } }
        ]
      },
      skip: offset,
      take: limit,
      orderBy: {
        createdAt: 'desc'
      }
    });
    
    const total = await prisma.file.count({
      where: {
        OR: [
          { fileName: { contains: query, mode: 'insensitive' } },
          { caption: { contains: query, mode: 'insensitive' } },
          { fileType: { contains: query, mode: 'insensitive' } }
        ]
      }
    });
    
    return c.json({
      data: files,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error searching files:', error);
    return c.json({ error: 'Failed to search files' }, 500);
  }
});

// Get files by type
api.get('/files/type/:type', async (c) => {
  try {
    const type = c.req.param('type');
    const page = parseInt(c.req.query('page') || '1', 10);
    const limit = parseInt(c.req.query('limit') || '20', 10);
    const offset = (page - 1) * limit;
    
    const files = await prisma.file.findMany({
      where: { fileType: type },
      skip: offset,
      take: limit,
      orderBy: {
        createdAt: 'desc'
      }
    });
    
    const total = await prisma.file.count({
      where: { fileType: type }
    });
    
    return c.json({
      data: files,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching files by type:', error);
    return c.json({ error: 'Failed to fetch files by type' }, 500);
  }
});

export default api;