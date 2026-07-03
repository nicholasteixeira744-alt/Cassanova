import { Request, Response } from 'express';
import Stripe from 'stripe';
import { AuthRequest } from '../middleware/auth.middleware';
import Transaction from '../models/Transaction';
import User from '../models/User';

const DEFAULT_CURRENCY = 'usd';
const MIN_DEPOSIT_AMOUNT = 10;
const MAX_DEPOSIT_AMOUNT = 10000;

let stripeClient: Stripe | null = null;

const getStripe = () => {
  const secretKey = process.env.STRIPE_SECRET_KEY;

  if (!secretKey) {
    return null;
  }

  if (!stripeClient) {
    stripeClient = new Stripe(secretKey);
  }

  return stripeClient;
};

const toMoney = (value: number) => Number(value.toFixed(2));

const parseAmount = (amount: unknown) => {
  const parsed = Number(amount);

  if (!Number.isFinite(parsed)) {
    return null;
  }

  return toMoney(parsed);
};

const getCurrency = () => (process.env.STRIPE_CURRENCY || DEFAULT_CURRENCY).toLowerCase();

const getFrontendUrl = () => process.env.FRONTEND_URL || 'http://localhost:3000';

const isLocalDepositAllowed = () => {
  return process.env.ENABLE_LOCAL_DEPOSITS === 'true' && process.env.NODE_ENV !== 'production';
};

const isLocalDepositRequest = (paymentMethod?: string) => {
  return paymentMethod?.toLowerCase().includes('local') === true;
};

async function completeStripeDeposit(session: Stripe.Checkout.Session) {
  const transaction = await Transaction.findOne({
    transactionId: session.id,
    type: 'deposit',
  });

  if (!transaction) {
    console.warn(`Stripe checkout session ${session.id} has no matching deposit transaction`);
    return;
  }

  if (transaction.status === 'completed') {
    return;
  }

  if (transaction.status !== 'pending') {
    console.warn(`Stripe checkout session ${session.id} ignored because deposit is ${transaction.status}`);
    return;
  }

  const user = await User.findById(transaction.userId);
  if (!user) {
    transaction.status = 'failed';
    transaction.description = 'Stripe deposit failed because the user account was not found';
    await transaction.save();
    return;
  }

  const amount = session.amount_total ? toMoney(session.amount_total / 100) : transaction.amount;
  const balanceBefore = user.balance;
  const balanceAfter = toMoney(balanceBefore + amount);

  transaction.amount = amount;
  transaction.status = 'completed';
  transaction.balanceBefore = balanceBefore;
  transaction.balanceAfter = balanceAfter;
  transaction.provider = 'stripe';
  transaction.currency = session.currency || getCurrency();
  transaction.description = `Stripe deposit confirmed via Checkout session ${session.id}`;

  user.balance = balanceAfter;

  await transaction.save();
  await user.save();
}

async function markStripeDeposit(session: Stripe.Checkout.Session, status: 'failed' | 'cancelled') {
  const transaction = await Transaction.findOne({
    transactionId: session.id,
    type: 'deposit',
    status: 'pending',
  });

  if (!transaction) {
    return;
  }

  transaction.status = status;
  transaction.description = `Stripe deposit ${status} for Checkout session ${session.id}`;
  await transaction.save();
}

export const getUserTransactions = async (req: AuthRequest, res: Response) => {
  try {
    const { type, status } = req.query;
    const filter: any = { userId: req.userId };

    if (type) filter.type = type;
    if (status) filter.status = status;

    const transactions = await Transaction.find(filter).sort({ createdAt: -1 }).limit(50);
    res.json(transactions);
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({ message: 'Failed to fetch transactions', error });
  }
};

export const createDeposit = async (req: AuthRequest, res: Response) => {
  try {
    const { amount, paymentMethod } = req.body;
    const depositAmount = parseAmount(amount);

    if (!depositAmount || depositAmount < MIN_DEPOSIT_AMOUNT || depositAmount > MAX_DEPOSIT_AMOUNT) {
      return res.status(400).json({ message: 'Invalid deposit amount' });
    }

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const stripe = getStripe();
    const useLocalDeposit = isLocalDepositRequest(paymentMethod);

    if (!stripe && !useLocalDeposit) {
      return res.status(503).json({
        message: 'Stripe is not configured',
        requiresStripeConfiguration: true,
      });
    }

    if (useLocalDeposit && !isLocalDepositAllowed()) {
      return res.status(503).json({
        message: 'Stripe is not configured and local deposits are disabled',
        requiresStripeConfiguration: true,
      });
    }

    if (useLocalDeposit) {
      const balanceBefore = user.balance;
      const balanceAfter = toMoney(balanceBefore + depositAmount);

      const transaction = new Transaction({
        userId: req.userId,
        type: 'deposit',
        amount: depositAmount,
        status: 'completed',
        provider: 'local',
        currency: getCurrency(),
        paymentMethod: 'Local Development Credit',
        balanceBefore,
        balanceAfter,
        description: 'Local development deposit credit',
      });

      await transaction.save();

      user.balance = balanceAfter;
      await user.save();

      return res.status(201).json({
        message: 'Local development deposit successful',
        mode: 'local_deposit',
        transaction,
        newBalance: balanceAfter,
      });
    }

    const balanceBefore = user.balance;

    const transaction = new Transaction({
      userId: req.userId,
      type: 'deposit',
      amount: depositAmount,
      status: 'pending',
      provider: 'stripe',
      currency: getCurrency(),
      paymentMethod: paymentMethod || 'Stripe Checkout',
      balanceBefore,
      balanceAfter: balanceBefore,
      description: 'Stripe Checkout deposit pending confirmation',
    });

    await transaction.save();

    const frontendUrl = getFrontendUrl();
    const session = await stripe!.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      client_reference_id: String(req.userId),
      line_items: [
        {
          price_data: {
            currency: getCurrency(),
            product_data: {
              name: 'Cassanova Wallet Deposit',
              description: `Wallet deposit for ${user.email}`,
            },
            unit_amount: Math.round(depositAmount * 100),
          },
          quantity: 1,
        },
      ],
      success_url: `${frontendUrl}/deposit?status=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${frontendUrl}/deposit?status=cancelled`,
      metadata: {
        type: 'deposit',
        transactionId: String(transaction._id),
        userId: String(req.userId),
      },
    });

    transaction.transactionId = session.id;
    await transaction.save();

    res.status(201).json({
      message: 'Stripe Checkout session created',
      mode: 'stripe_checkout',
      checkoutUrl: session.url,
      sessionId: session.id,
      transaction,
    });
  } catch (error) {
    console.error('Deposit error:', error);
    res.status(500).json({ message: 'Deposit failed', error });
  }
};

export const createWithdrawal = async (req: AuthRequest, res: Response) => {
  try {
    const { amount, paymentMethod } = req.body;
    const withdrawalAmount = parseAmount(amount);

    if (!withdrawalAmount || withdrawalAmount <= 0) {
      return res.status(400).json({ message: 'Invalid withdrawal amount' });
    }

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.balance < withdrawalAmount) {
      return res.status(400).json({ message: 'Insufficient balance' });
    }

    if (user.kycStatus !== 'verified') {
      return res.status(400).json({ message: 'KYC verification required for withdrawals' });
    }

    const balanceBefore = user.balance;
    const balanceAfter = toMoney(balanceBefore - withdrawalAmount);

    const transaction = new Transaction({
      userId: req.userId,
      type: 'withdrawal',
      amount: withdrawalAmount,
      status: 'pending',
      provider: 'local',
      currency: getCurrency(),
      paymentMethod,
      balanceBefore,
      balanceAfter,
      description: `Withdrawal via ${paymentMethod}`,
    });

    await transaction.save();

    user.balance = balanceAfter;
    await user.save();

    res.status(201).json({ 
      message: 'Withdrawal request submitted', 
      transaction,
      newBalance: balanceAfter 
    });
  } catch (error) {
    console.error('Withdrawal error:', error);
    res.status(500).json({ message: 'Withdrawal failed', error });
  }
};

export const handleStripeWebhook = async (req: Request, res: Response) => {
  const stripe = getStripe();
  const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!stripe) {
    return res.status(503).json({ message: 'Stripe is not configured' });
  }

  let event: Stripe.Event;

  try {
    if (endpointSecret) {
      const signature = req.headers['stripe-signature'];

      if (!signature || Array.isArray(signature)) {
        return res.status(400).json({ message: 'Missing Stripe signature' });
      }

      event = stripe.webhooks.constructEvent(req.body, signature, endpointSecret);
    } else if (process.env.ALLOW_UNVERIFIED_STRIPE_WEBHOOKS === 'true' && process.env.NODE_ENV !== 'production') {
      const rawBody = Buffer.isBuffer(req.body) ? req.body.toString('utf8') : JSON.stringify(req.body);
      event = JSON.parse(rawBody);
    } else {
      return res.status(503).json({ message: 'Stripe webhook secret is not configured' });
    }
  } catch (error) {
    console.error('Stripe webhook verification error:', error);
    return res.status(400).json({ message: 'Stripe webhook verification failed' });
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed':
      case 'checkout.session.async_payment_succeeded':
        await completeStripeDeposit(event.data.object as Stripe.Checkout.Session);
        break;
      case 'checkout.session.async_payment_failed':
        await markStripeDeposit(event.data.object as Stripe.Checkout.Session, 'failed');
        break;
      case 'checkout.session.expired':
        await markStripeDeposit(event.data.object as Stripe.Checkout.Session, 'cancelled');
        break;
      default:
        break;
    }

    return res.json({ received: true });
  } catch (error) {
    console.error('Stripe webhook handler error:', error);
    return res.status(500).json({ message: 'Stripe webhook processing failed' });
  }
};
