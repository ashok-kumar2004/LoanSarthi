import { Router } from 'express';
import { calculateEmi, getAmortizationSchedule, calculateRiskScore, downloadReport } from '../controllers/financeController';

const router = Router();

router.post('/calculate-emi', calculateEmi);
router.post('/amortization', getAmortizationSchedule);
router.post('/risk-score', calculateRiskScore);
router.get('/report/:documentId', downloadReport);

export default router;
