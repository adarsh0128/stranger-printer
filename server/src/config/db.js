import dns from 'node:dns';
import mongoose from 'mongoose';

const FALLBACK_DNS_SERVERS = ['8.8.8.8', '1.1.1.1'];
const LOOPBACK_DNS_PATTERN = /^(127\.\d+\.\d+\.\d+(?::\d+)?|\[?::1\]?(?::\d+)?)$/;

/**
 * Node's c-ares resolver (used by mongodb+srv://) can default to loopback on
 * Windows when local/IPv6 DNS settings lack an active listener on port 53.
 * Only override when every configured DNS server is loopback, leaving
 * production and custom DNS environments untouched.
 * @param {string} uri - MongoDB connection string.
 */
function ensureSrvDnsResolvers(uri) {
  if (!uri.startsWith('mongodb+srv://')) {
    return;
  }

  const servers = dns.getServers();
  if (servers.length === 0 || servers.every((server) => LOOPBACK_DNS_PATTERN.test(server))) {
    dns.setServers(FALLBACK_DNS_SERVERS);
  }
}

/**
 * Establishes a MongoDB connection using the provided connection URI.
 * @param {string} uri - MongoDB connection string.
 */
export async function connectDB(uri) {
  if (!uri) {
    throw new Error('MONGODB_URI environment variable is required.');
  }

  ensureSrvDnsResolvers(uri);

  mongoose.set('strictQuery', true);

  const conn = await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
    maxPoolSize: 20,
  });

  console.log(`MongoDB connected: ${conn.connection.host}`);
  return conn;
}

export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
