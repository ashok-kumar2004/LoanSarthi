import { Router } from 'express';
import { calculateEmi, getAmortizationSchedule, calculateRiskScore, downloadReport, compareBanks } from '../controllers/financeController';

const router = Router();

router.post('/calculate-emi', calculateEmi);
router.post('/amortization', getAmortizationSchedule);
router.post('/risk-score', calculateRiskScore);
router.post('/compare-banks', compareBanks);
router.post('/report/:documentId', downloadReport);

export default router;
