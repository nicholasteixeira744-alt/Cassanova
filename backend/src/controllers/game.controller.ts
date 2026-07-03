import { Request, Response } from 'express';
import Game from '../models/Game';
import Transaction from '../models/Transaction';
import User from '../models/User';
import { AuthRequest } from '../middleware/auth.middleware';

export const getAllGames = async (req: Request, res: Response) => {
  try {
    const { category, provider, isPopular, isNew, search } = req.query;
    const filter: any = {};

    if (category) filter.category = category;
    if (provider) filter.provider = provider;
    if (isPopular === 'true') filter.isPopular = true;
    if (isNew === 'true') filter.isNew = true;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { provider: { $regex: search, $options: 'i' } },
      ];
    }

    const games = await Game.find(filter).sort({ createdAt: -1 });
    res.json(games);
  } catch (error) {
    console.error('Get games error:', error);
    res.status(500).json({ message: 'Failed to fetch games', error });
  }
};

export const getGameBySlug = async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;
    const game = await Game.findOne({ slug });

    if (!game) {
      return res.status(404).json({ message: 'Game not found' });
    }

    res.json(game);
  } catch (error) {
    console.error('Get game error:', error);
    res.status(500).json({ message: 'Failed to fetch game', error });
  }
};

export const getJackpotGames = async (req: Request, res: Response) => {
  try {
    const games = await Game.find({ hasJackpot: true }).sort({ jackpotAmount: -1 });
    res.json(games);
  } catch (error) {
    console.error('Get jackpot games error:', error);
    res.status(500).json({ message: 'Failed to fetch jackpot games', error });
  }
};

export const createGame = async (req: Request, res: Response) => {
  try {
    const game = new Game(req.body);
    await game.save();
    res.status(201).json({ message: 'Game created successfully', game });
  } catch (error) {
    console.error('Create game error:', error);
    res.status(500).json({ message: 'Failed to create game', error });
  }
};

export const playGame = async (req: AuthRequest, res: Response) => {
  try {
    const { slug } = req.params;
    const { betAmount } = req.body;
    const amount = Number(betAmount);

    const game = await Game.findOne({ slug });
    if (!game) {
      return res.status(404).json({ message: 'Game not found' });
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({ message: 'Invalid bet amount' });
    }

    if (amount < game.minBet || amount > game.maxBet) {
      return res.status(400).json({
        message: `Bet must be between $${game.minBet} and $${game.maxBet}`,
      });
    }

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.balance < amount) {
      return res.status(400).json({ message: 'Insufficient balance' });
    }

    const balanceBeforeBet = user.balance;
    const afterBetBalance = balanceBeforeBet - amount;

    const volatilityMultiplier = {
      low: 1.4,
      medium: 2,
      high: 3.5,
    }[game.volatility];

    const jackpotBoost = game.hasJackpot ? 0.02 : 0;
    const winChance = Math.min(0.85, Math.max(0.05, game.rtp / 100 / volatilityMultiplier + jackpotBoost));
    const isWin = Math.random() < winChance;
    const payoutMultiplier = isWin
      ? Number((volatilityMultiplier + Math.random() * volatilityMultiplier).toFixed(2))
      : 0;
    const payout = Number((amount * payoutMultiplier).toFixed(2));
    const finalBalance = Number((afterBetBalance + payout).toFixed(2));

    const betTransaction = new Transaction({
      userId: req.userId,
      type: 'bet',
      amount,
      status: 'completed',
      balanceBefore: balanceBeforeBet,
      balanceAfter: afterBetBalance,
      description: `Bet on ${game.title}`,
    });

    await betTransaction.save();

    let winTransaction = null;
    if (isWin && payout > 0) {
      winTransaction = new Transaction({
        userId: req.userId,
        type: 'win',
        amount: payout,
        status: 'completed',
        balanceBefore: afterBetBalance,
        balanceAfter: finalBalance,
        description: `Win on ${game.title}`,
      });
      await winTransaction.save();
    }

    user.balance = finalBalance;
    await user.save();

    res.json({
      message: isWin ? 'Round won' : 'Round lost',
      result: isWin ? 'win' : 'loss',
      betAmount: amount,
      payout,
      payoutMultiplier,
      balanceBefore: balanceBeforeBet,
      balanceAfter: finalBalance,
      transactions: {
        bet: betTransaction,
        win: winTransaction,
      },
    });
  } catch (error) {
    console.error('Play game error:', error);
    res.status(500).json({ message: 'Failed to play game', error });
  }
};
