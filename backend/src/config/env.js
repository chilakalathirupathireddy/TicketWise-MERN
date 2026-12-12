import dotenv from 'dotenv';
dotenv.config();

export const env = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/ticketwise',
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  aiProvider: (process.env.AI_PROVIDER || 'anthropic').toLowerCase(),
  aiApiKey: process.env.AI_API_KEY || '',
  aiModel: process.env.AI_MODEL || 'claude-sonnet-5-5',
  aiBaseUrl: process.env.AI_BASE_URL || 'https://api.openai.com/v1',
};

// Fail fast: a missing secret would make every token forgeable.
if (!env.jwtSecret && env.nodeEnv !== 'test') {
  throw new Error('JWT_SECRET is not set. Copy .env.example to .env and set it.');
}
