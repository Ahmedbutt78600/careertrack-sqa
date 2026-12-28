import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import multer from 'multer';
import { config } from '../config.js';
import { ALLOWED_RESUME_EXTENSIONS, isAllowedResumeExtension } from '../utils/validators.js';

fs.mkdirSync(config.uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    fs.mkdirSync(config.uploadDir, { recursive: true });
    cb(null, config.uploadDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${crypto.randomUUID()}${ext}`);
  },
});

export const uploadResume = multer({
  storage,
  limits: { fileSize: config.maxUploadBytes },
  fileFilter: (_req, file, cb) => {
    if (!isAllowedResumeExtension(file.originalname)) {
      return cb(new Error(`Invalid file type. Allowed types: ${ALLOWED_RESUME_EXTENSIONS.join(', ')}`));
    }
    return cb(null, true);
  },
});
