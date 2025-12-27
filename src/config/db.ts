import mongoose from 'mongoose';

const connectDB = async (): Promise<void> => {
  try {
    // Attempt to connect to MongoDB using the URI from your .env file
    const conn = await mongoose.connect(process.env.MONGO_URL || '');

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    // If connection fails, log the error and stop the server
    console.error(`❌ Error: ${(error as Error).message}`);
    process.exit(1); // Exit with failure
  }
};

export default connectDB;