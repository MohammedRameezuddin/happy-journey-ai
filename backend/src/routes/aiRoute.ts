import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { generateTrip, getAttractions } from '../controllers/aiController';

const router = Router();

const aiLimiter = rateLimit({
	windowMs: 10 * 60 * 1000,
	max: 30,
	standardHeaders: true,
	legacyHeaders: false,
	message: { error: 'AI request limit reached. Please retry after a few minutes.' },
});

router.post('/generate-trip', aiLimiter, generateTrip);
router.get('/attractions', aiLimiter, getAttractions);

export default router;
