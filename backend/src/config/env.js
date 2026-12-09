import dotenv from 'dotenv';

dotenv.config();

const nodeEnv = process.env.NODE_ENV || 'development';

// CLIENT_URL is preferred (comma-separated). CLIENT_ORIGIN is supported for backward compat.
const clientUrlRaw = process.env.CLIENT_URL || process.env.CLIENT_ORIGIN || 'http://localhost:5173';
const clientOrigins = clientUrlRaw
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret && nodeEnv === 'production') {
  throw new Error('JWT_SECRET is required in production.');
}

export const env = {
  port: Number(process.env.PORT || 4000),
  nodeEnv,
  clientUrl: clientOrigins[0] || 'http://localhost:5173',
  clientOrigins,
  jwtSecret: jwtSecret || 'dev-only-change-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  maxUploadSizeMb: Number(process.env.MAX_UPLOAD_SIZE_MB || 5),
  cloudinaryUrl: process.env.CLOUDINARY_URL || '',
  uploadsEnabled: Boolean(process.env.CLOUDINARY_URL),
};

