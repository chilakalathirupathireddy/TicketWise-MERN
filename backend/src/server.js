import app from './app.js';
import { env } from './config/env.js';
import { connectDB } from './config/db.js';

async function start() {
  try {
    await connectDB();
  } catch (err) {
    // Stage 1: keep the API up so we can see the problem via /api/health.
    console.error('MongoDB connection failed:', err.message);
  }
  app.listen(env.port, () => console.log(`API running on http://localhost:${env.port}`));
}
start();
