import dotenv from 'dotenv';

// Load environment variables before configuring test settings.
dotenv.config();

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret';
process.env.AI_API_KEY = ''; // Tests never call a real LLM.
process.env.MONGODB_URI =
  process.env.MONGODB_URI_TEST ||
  'mongodb://127.0.0.1:27017/ticketwise_test';