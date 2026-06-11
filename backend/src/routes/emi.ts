import { Router } from 'express';
import {
  getBasicEMI,
  getClosureAnalysis,
  getPartialPrepaymentAnalysis,
  getExtraEMIAnalysis,
  getWhatIfSimulation
} from '../controllers/emiController';

const router = Router();

router.post('/basic', getBasicEMI);
router.post('/closure', getClosureAnalysis);
router.post('/prepayment', getPartialPrepaymentAnalysis);
router.post('/extra-emi', getExtraEMIAnalysis);
router.post('/what-if', getWhatIfSimulation);

export default router;
