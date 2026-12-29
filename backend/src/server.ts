import { setServers } from 'node:dns';
import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { env } from './config/env.js';

async function main(): Promise<void> {
  const servers = process.env.MONGODB_DNS_SERVERS?.trim();
  if (servers && env.MONGODB_URI.startsWith('mongodb+srv://')) {
    setServers(servers.split(',').map((server) => server.trim()));
  }

  try {
    await connectDatabase(env.MONGODB_URI);
  } catch (error) {
    console.error('Could not connect to MongoDB. Is it running, and is MONGODB_URI correct?');
    throw error;
  }

  const server = createApp().listen(env.PORT, (error) => {
    if (error) {
      console.error(error.message);
      process.exit(1);
    }
    console.log(`API ready on http://localhost:${env.PORT}`);
  });

  const shutdown = () => {
    server.close(() => {
      void disconnectDatabase().finally(() => process.exit(0));
    });
  };
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
