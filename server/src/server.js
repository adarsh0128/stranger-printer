import 'dotenv/config';
import { connectDB, disconnectDB } from './config/db.js';
import { configureCloudinary } from './config/cloudinary.js';
import { createApp } from './app.js';

const PORT = Number.parseInt(process.env.PORT, 10) || 5000;

async function bootstrap() {
  configureCloudinary();
  await connectDB(process.env.MONGODB_URI);

  const app = createApp();
  const server = app.listen(PORT, () => {
    console.log(`Stranger Printer API listening on port ${PORT}`);
  });

  const shutdown = async (signal) => {
    console.log(`${signal} received. Shutting down gracefully...`);
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

bootstrap().catch((err) => {
  console.error('Failed to start Stranger Printer API:', err);
  process.exit(1);
});
