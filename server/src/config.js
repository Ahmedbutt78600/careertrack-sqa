import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SERVER_ROOT = path.resolve(__dirname, '..');

export const config = {
  port: Number(process.env.PORT || 4000),
  jwtSecret: process.env.JWT_SECRET || 'careertrack-dev-secret-change-in-production',
  jwtExpiresIn: '24h',
  dbPath: process.env.DB_PATH || path.join(SERVER_ROOT, 'data', 'careertrack.db'),
  uploadDir: process.env.UPLOAD_DIR || path.join(SERVER_ROOT, 'uploads'),
  clientOrigin: process.env.CLIENT_ORIGIN || '*',
  maxUploadBytes: 5 * 1024 * 1024, // 5 MB
};
