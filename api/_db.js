// api/_db.js — shared MongoDB connection for Vercel serverless functions
import { MongoClient } from 'mongodb';

const uri = process.env.MONGODB_URI;

if (!uri) {
  console.warn('⚠️  MONGODB_URI not set — auth endpoints will fail');
}

// Reuse the client across warm invocations in the same Vercel instance
const client = new MongoClient(uri || 'mongodb://localhost:27017/placeholder', {
  maxPoolSize: 10,
  minPoolSize: 0,
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000
});

let clientPromise = null;

export const getDb = async () => {
  if (!uri) {
    throw new Error('MONGODB_URI environment variable is not set');
  }
  if (!clientPromise) {
    clientPromise = client.connect();
  }
  await clientPromise;
  // Use the database name from the URI; fall back to 'outboundgen' if absent.
  // client.options.dbName is populated by the driver when the URI contains /<dbname>
  const dbName = client.options?.dbName || 'outboundgen';
  return client.db(dbName);
};

export const getUsersCollection = async () => {
  const db = await getDb();
  return db.collection('users');
};
