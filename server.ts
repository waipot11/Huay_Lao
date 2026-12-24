import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import {
  app,
  runFacebookAutoPostCheck,
  runTelegramAutoScheduler,
  runPostDrawLiveSyncCheck,
  syncAllLotteriesFromLive,
  markStartupLiveSyncCompleted,
} from './src/server/app.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

let initialLiveSyncReady = false;

// Facebook Automatic schedule checker (runs in background every 60s)
setInterval(() => {
  void runFacebookAutoPostCheck();
}, 60000);

const disableLocalTelegramCron = String(process.env.TELEGRAM_DISABLE_LOCAL_CRON || '').toLowerCase() === 'true';

// Telegram Automatic Notification Checker (waits until initial live draw sync finishes so predictions never use stale seeds)
setInterval(() => {
  if (!initialLiveSyncReady || disableLocalTelegramCron) return;
  void runTelegramAutoScheduler({ source: 'interval-30s' });
}, 30000);

// Live Lottery Result Auto-Fetcher (polls post-draw windows every 60s; internal 3-min cooldown per lottery)
setInterval(() => {
  void runPostDrawLiveSyncCheck();
}, 60000);

// Run initial Live Result sync BEFORE initial Telegram check 3 seconds after startup
setTimeout(async () => {
  await Promise.race([
    syncAllLotteriesFromLive({ force: true }),
    new Promise((resolve) => setTimeout(resolve, 8000)),
  ]);
  markStartupLiveSyncCompleted();
  initialLiveSyncReady = true;
  if (!disableLocalTelegramCron) {
    await runTelegramAutoScheduler({ source: 'startup' });
  }
}, 3000);

// Setup Vite middleware in dev or static files in production (non-Vercel Node server)
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
