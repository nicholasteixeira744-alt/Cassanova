import { Router } from 'express';
import { getAllPromotions, getPromotionBySlug, createPromotion, claimPromotion } from '../controllers/promotion.controller';
import { authenticateToken } from '../middleware/auth.middleware';

const router = Router();

router.get('/', getAllPromotions);
router.post('/:slug/claim', authenticateToken, claimPromotion);
router.get('/:slug', getPromotionBySlug);
router.post('/', authenticateToken, createPromotion);

export default router;
