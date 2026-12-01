import mongoose from 'mongoose';

const connectDB = async (): Promise<void> => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is missing in .env');
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log('Mongo DB is connected successfully');
  } catch (error) {
    console.error('Mongo DB connection failed', error);
  }
};

export default connectDB;
