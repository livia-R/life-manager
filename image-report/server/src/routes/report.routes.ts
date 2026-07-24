import { Router } from 'express';
import { upload } from '../middleware/upload';
import { generateReportController } from '../controllers/report.controller';

const router = Router();

router.post('/generate', upload.single('image'), generateReportController);

export default router;
