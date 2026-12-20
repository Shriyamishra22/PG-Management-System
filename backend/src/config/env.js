import dotenv from 'dotenv';

dotenv.config();

export const env = {
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/pg_management',
  jwtSecret: process.env.JWT_SECRET || 'pg_mgmt_dev_secret',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  superAdminEmail: process.env.SUPER_ADMIN_EMAIL || 'superadmin@pgplatform.com',
  superAdminPassword: process.env.SUPER_ADMIN_PASSWORD || 'SuperAdmin@123',
  superAdminName: process.env.SUPER_ADMIN_NAME || 'Platform Operator',
  clientUrls: (process.env.CLIENT_URLS || 'http://localhost:5173,http://localhost:5174')
    .split(',')
    .map((u) => u.trim())
    .filter(Boolean),
  publicFormBaseUrl: (process.env.PUBLIC_FORM_BASE_URL || 'http://localhost:5174').replace(/\/$/, ''),
  uploadDir: process.env.UPLOAD_DIR || 'uploads/kyc'
};
