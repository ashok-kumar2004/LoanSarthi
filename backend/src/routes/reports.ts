import { Router } from 'express';
import { downloadReport, emailReport } from '../controllers/reportController';

const router = Router();

// Used for direct PDF downloads
router.post('/download', downloadReport);

// Used for sharing the PDF via email attachment
router.post('/email', emailReport);

export default router;
