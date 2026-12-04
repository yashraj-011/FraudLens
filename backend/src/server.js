import app from './app.js';
import { config } from './config/env.js';

function startServer(port) {
  const server = app.listen(port, '0.0.0.0', () => {
    console.log(`[FraudLens Backend] Server running on http://localhost:${port}`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.warn(`[FraudLens Backend] Port ${port} is in use. Trying port ${Number(port) + 1}...`);
      startServer(Number(port) + 1);
    } else {
      console.error('[FraudLens Backend] Server error:', err);
      process.exit(1);
    }
  });
}

startServer(config.port);
