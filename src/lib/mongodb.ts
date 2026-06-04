import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI;

// In TypeScript, we declare a global namespace extension to prevent type errors on global.mongoose
interface GlobalMongoose {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  // eslint-disable-next-line no-var
  var mongoose: GlobalMongoose | undefined;
}

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

/**
 * Connect to MongoDB and return the Mongoose instance.
 * Reuses the cached connection if already established.
 */
export async function dbConnect() {
  if (cached!.conn) {
    return cached!.conn;
  }

  if (!cached!.promise) {
    const opts = {
      bufferCommands: false,
    };

    cached!.promise = mongoose.connect(MONGODB_URI || 'mongodb://localhost:27017/job-portal', opts).then((m) => {
      console.log('Successfully connected to MongoDB.');
      return m;
    });
  }

  try {
    cached!.conn = await cached!.promise;
  } catch (e) {
    cached!.promise = null;
    throw e;
  }

  return cached!.conn;
}
