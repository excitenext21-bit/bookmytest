import mongoose from 'mongoose';

const MONGODB_URI = 'mongodb+srv://AmanExcite:Excite%40123@cluster0.cmsfpvg.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0';

// Reuse the Mongoose connection across hot reloads and API requests
let cached = global._mongooseCache;
if (!cached) {
  cached = global._mongooseCache = { conn: null, promise: null };
}

const connectDb = async () => {
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  try {
    if (!cached.promise) {
      cached.promise = mongoose.connect(MONGODB_URI, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      }).then((m) => {
        console.log('Connected to MongoDB');
        return m;
      });
    }
    cached.conn = await cached.promise;
    return cached.conn;
  } catch (error) {
    cached.promise = null;
    console.error('Failed to connect to MongoDB:', error);
    return;
  }
};

export default connectDb;
