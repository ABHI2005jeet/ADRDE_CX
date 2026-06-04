import path from 'node:path';
import { Router } from 'express';
import multer from 'multer';
import { listDocuments, uploadDocument } from '../controllers/documentController.js';
import { protect } from '../middleware/auth.js';

const router = Router();
const storage = multer.diskStorage({
  destination: 'backend/uploads',
  filename: (_req, file, cb) => {
    const safeBase = path.basename(file.originalname).replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `${Date.now()}-${safeBase}`);
  },
});
const upload = multer({ storage });

router.use(protect);
router.get('/', listDocuments);
router.post('/upload', upload.single('file'), uploadDocument);

export default router;
