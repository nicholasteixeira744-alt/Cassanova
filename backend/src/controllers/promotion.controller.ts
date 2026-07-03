import { Request, Response } from 'express';
import Promotion from '../models/Promotion';
import Transaction from '../models/Transaction';
import User from '../models/User';
import { AuthRequest } from '../middleware/auth.middleware';

export const getAllPromotions = async (req: Request, res: Response) => {
  try {
    const { type, isActive } = req.query;
    const filter: any = {};

    if (type) filter.type = type;
    if (isActive !== undefined) filter.isActive = isActive === 'true';

    const currentDate = new Date();
    filter.validFrom = { $lte: currentDate };
    filter.$or = [
      { validUntil: { $exists: false } },
      { validUntil: { $gte: currentDate } }
    ];

    const promotions = await Promotion.find(filter).sort({ createdAt: -1 });
    res.json(promotions);
  } catch (error) {
    console.error('Get promotions error:', error);
    res.status(500).json({ message: 'Failed to fetch promotions', error });
  }
};

export const getPromotionBySlug = async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;
    const promotion = await Promotion.findOne({ slug });

    if (!promotion) {
      return res.status(404).json({ message: 'Promotion not found' });
    }

    res.json(promotion);
  } catch (error) {
    console.error('Get promotion error:', error);
    res.status(500).json({ message: 'Failed to fetch promotion', error });
  }
};

export const createPromotion = async (req: Request, res: Response) => {
  try {
    const promotion = new Promotion(req.body);
    await promotion.save();
    res.status(201).json({ message: 'Promotion created successfully', promotion });
  } catch (error) {
    console.error('Create promotion error:', error);
    res.status(500).json({ message: 'Failed to create promotion', error });
  }
};

export const claimPromotion = async (req: AuthRequest, res: Response) => {
  try {
    const { slug } = req.params;
    const promotion = await Promotion.findOne({ slug, isActive: true });

    if (!promotion) {
      return res.status(404).json({ message: 'Promotion not found or inactive' });
    }

    const now = new Date();
    if (promotion.validFrom > now || (promotion.validUntil && promotion.validUntil < now)) {
      return res.status(400).json({ message: 'Promotion is not currently valid' });
    }

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (
      promotion.eligibleVipLevels.length > 0 &&
      !promotion.eligibleVipLevels.includes(user.vipLevel)
    ) {
      return res.status(403).json({ message: 'Your VIP level is not eligible for this promotion' });
    }

    const transactionId = `promo:${promotion.slug}:${req.userId}`;
    const existingClaim = await Transaction.findOne({ transactionId });
    if (existingClaim) {
      return res.status(400).json({ message: 'Promotion already claimed' });
    }

    const bonusCredit =
      promotion.bonusAmount ??
      promotion.maxBonus ??
      (promotion.freeSpins ? Number((promotion.freeSpins * 0.5).toFixed(2)) : 0);

    if (bonusCredit <= 0) {
      return res.status(400).json({ message: 'Promotion has no claimable bonus credit' });
    }

    const balanceBefore = user.bonusBalance;
    const balanceAfter = Number((balanceBefore + bonusCredit).toFixed(2));

    const transaction = new Transaction({
      userId: req.userId,
      type: 'bonus',
      amount: bonusCredit,
      status: 'completed',
      transactionId,
      balanceBefore,
      balanceAfter,
      description: `Promotion claimed: ${promotion.title}`,
    });

    await transaction.save();
    user.bonusBalance = balanceAfter;
    await user.save();

    res.json({
      message: 'Promotion claimed successfully',
      bonusCredit,
      bonusBalance: balanceAfter,
      transaction,
    });
  } catch (error) {
    console.error('Claim promotion error:', error);
    res.status(500).json({ message: 'Failed to claim promotion', error });
  }
};
