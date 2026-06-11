import { Router } from 'express';
import { getProfiles, checkEligibility, compareLoans } from '../controllers/recommendationController';

const router = Router();

router.get('/profiles', getProfiles);
router.post('/eligibility', checkEligibility);
router.post('/compare', compareLoans);

export default router;
