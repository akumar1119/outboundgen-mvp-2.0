// api/health.js — Vercel serverless function for health checks
import { setCorsHeaders, handlePreflight } from './_helpers.js';

export default async function handler(req, res) {
  setCorsHeaders(res);

  if (handlePreflight(req, res)) return;

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const status = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'outboundgen-api',
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'production'
  };

  // Light-touch DB ping (optional — fail open so health check always succeeds for the demo)
  if (process.env.MONGODB_URI) {
    try {
      const { getDb } = await import('./_db.js');
      const db = await getDb();
      await db.command({ ping: 1 });
      status.database = 'connected';
    } catch (err) {
      status.database = 'disconnected';
      status.databaseError = err.message;
    }
  } else {
    status.database = 'not_configured';
  }

  status.zai = process.env.ZAI_API_KEY ? 'configured' : 'not_configured';

  return res.status(200).json(status);
}
