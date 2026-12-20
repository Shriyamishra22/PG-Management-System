import http from 'http';
import { env } from './src/config/env.js';
import { connectDB } from './src/config/db.js';
import { initSocket } from './src/config/socket.js';
import { createApp } from './src/app.js';
import { seedInitialData } from './src/seeds/seedInitialData.js';
import { startCronJobs } from './src/jobs/cronJobs.js';

async function bootstrap() {
  await connectDB();
  await seedInitialData();

  const app = createApp();
  const httpServer = http.createServer(app);
  initSocket(httpServer);
  startCronJobs();

  httpServer.listen(env.port, () => {
    console.log(`PG Management API listening on http://localhost:${env.port}`);
  });
}

bootstrap().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
