import type { DepositResponse, Game, PlayResult, Promotion, Transaction, User } from '@/types';

const USER_KEY = 'cassanova.demo.user';
const PASSWORD_KEY = 'cassanova.demo.password';
const TRANSACTIONS_KEY = 'cassanova.demo.transactions';
const CLAIMED_PROMOTIONS_KEY = 'cassanova.demo.claimedPromotions';
const KYC_DOCUMENTS_KEY = 'cassanova.demo.kycDocuments';
const TWO_FACTOR_KEY = 'cassanova.demo.twoFactorEnabled';

const demoUser: User = {
  id: 'demo-user',
  _id: 'demo-user',
  username: 'demo',
  email: 'demo@cassanova.local',
  firstName: 'Demo',
  lastName: 'Player',
  balance: 1250,
  bonusBalance: 250,
  vipLevel: 'gold',
  kycStatus: 'verified',
  favoriteGames: [],
};

const games: Game[] = [
  {
    _id: 'game-mega-fortune',
    title: 'Mega Fortune',
    slug: 'mega-fortune',
    provider: 'NetEnt',
    category: 'slots',
    subcategory: 'progressive',
    thumbnail: '/demo-assets/games/mega-fortune.png',
    description: 'A luxury themed progressive slot with bonus rounds and jackpot potential.',
    rtp: 96.6,
    volatility: 'high',
    features: ['Progressive jackpot', 'Free spins', 'Bonus wheel'],
    minBet: 0.2,
    maxBet: 100,
    isPopular: true,
    isNew: false,
    isFeatured: true,
    hasJackpot: true,
    jackpotAmount: 1845320,
    demoAvailable: true,
    launchUrl: 'https://example.com/games/mega-fortune',
  },
  {
    _id: 'game-book-of-dead',
    title: 'Book of Dead',
    slug: 'book-of-dead',
    provider: "Play'n GO",
    category: 'slots',
    thumbnail: '/demo-assets/games/book-of-dead.png',
    description: 'Explore ancient tombs in a high volatility slot built around expanding symbols.',
    rtp: 96.21,
    volatility: 'high',
    features: ['Expanding symbols', 'Free spins'],
    minBet: 0.1,
    maxBet: 50,
    isPopular: true,
    isNew: false,
    isFeatured: true,
    hasJackpot: false,
    demoAvailable: true,
    launchUrl: 'https://example.com/games/book-of-dead',
  },
  {
    _id: 'game-starburst',
    title: 'Starburst',
    slug: 'starburst',
    provider: 'NetEnt',
    category: 'slots',
    thumbnail: '/demo-assets/games/starburst.png',
    description: 'A bright, fast slot with expanding wilds and simple replayable action.',
    rtp: 96.09,
    volatility: 'low',
    features: ['Expanding wilds', 'Both ways pays'],
    minBet: 0.1,
    maxBet: 20,
    isPopular: true,
    isNew: false,
    isFeatured: true,
    hasJackpot: false,
    demoAvailable: true,
    launchUrl: 'https://example.com/games/starburst',
  },
  {
    _id: 'game-lightning-roulette',
    title: 'Lightning Roulette',
    slug: 'lightning-roulette',
    provider: 'Evolution',
    category: 'live-casino',
    subcategory: 'roulette',
    thumbnail: '/demo-assets/games/lightning-roulette.png',
    description: 'A live roulette table with boosted lightning multipliers on lucky numbers.',
    rtp: 97.3,
    volatility: 'medium',
    features: ['Live dealer', 'Multipliers', 'HD stream'],
    minBet: 1,
    maxBet: 500,
    isPopular: true,
    isNew: false,
    isFeatured: true,
    hasJackpot: false,
    demoAvailable: false,
    launchUrl: 'https://example.com/games/lightning-roulette',
  },
  {
    _id: 'game-blackjack-classic',
    title: 'Blackjack Classic',
    slug: 'blackjack-classic',
    provider: 'Cassanova Studios',
    category: 'table-games',
    subcategory: 'blackjack',
    thumbnail: '/demo-assets/games/blackjack-classic.png',
    description: 'Classic blackjack with clean table rules and quick rounds.',
    rtp: 99.4,
    volatility: 'medium',
    features: ['Double down', 'Split pairs', 'Insurance'],
    minBet: 1,
    maxBet: 250,
    isPopular: true,
    isNew: false,
    isFeatured: false,
    hasJackpot: false,
    demoAvailable: true,
    launchUrl: 'https://example.com/games/blackjack-classic',
  },
  {
    _id: 'game-mega-moolah',
    title: 'Mega Moolah',
    slug: 'mega-moolah',
    provider: 'Microgaming',
    category: 'slots',
    subcategory: 'jackpot',
    thumbnail: '/demo-assets/games/mega-moolah.png',
    description: 'A jackpot slot with safari styling and a famous progressive prize pool.',
    rtp: 88.12,
    volatility: 'high',
    features: ['Progressive jackpot', 'Bonus wheel', 'Free spins'],
    minBet: 0.25,
    maxBet: 25,
    isPopular: false,
    isNew: false,
    isFeatured: true,
    hasJackpot: true,
    jackpotAmount: 5240880,
    demoAvailable: true,
    launchUrl: 'https://example.com/games/mega-moolah',
  },
  {
    _id: 'game-gates-of-olympus',
    title: 'Gates of Olympus',
    slug: 'gates-of-olympus',
    provider: 'Pragmatic Play',
    category: 'slots',
    thumbnail: '/demo-assets/games/gates-of-olympus.png',
    description: 'A tumbling reels slot with multiplier drops and fast bonus pacing.',
    rtp: 96.5,
    volatility: 'high',
    features: ['Tumbling reels', 'Multipliers', 'Buy bonus'],
    minBet: 0.2,
    maxBet: 125,
    isPopular: false,
    isNew: true,
    isFeatured: true,
    hasJackpot: false,
    demoAvailable: true,
    launchUrl: 'https://example.com/games/gates-of-olympus',
  },
  {
    _id: 'game-jacks-or-better',
    title: 'Jacks or Better',
    slug: 'jacks-or-better',
    provider: 'Cassanova Studios',
    category: 'video-poker',
    thumbnail: '/demo-assets/games/jacks-or-better.png',
    description: 'A familiar video poker cabinet with clear pay tables and quick hands.',
    rtp: 99.54,
    volatility: 'medium',
    features: ['Pay table', 'Double or nothing'],
    minBet: 0.25,
    maxBet: 25,
    isPopular: false,
    isNew: true,
    isFeatured: false,
    hasJackpot: false,
    demoAvailable: true,
    launchUrl: 'https://example.com/games/jacks-or-better',
  },
];

const now = new Date();
const validUntil = new Date(now);
validUntil.setMonth(validUntil.getMonth() + 3);

const promotions: Promotion[] = [
  {
    _id: 'promotion-welcome-bonus',
    title: 'Welcome Bonus',
    slug: 'welcome-bonus',
    description: 'Get a 200% match up to $500 plus 100 free spins.',
    type: 'welcome-bonus',
    bonusPercentage: 200,
    freeSpins: 100,
    minDeposit: 20,
    maxBonus: 500,
    wageringRequirement: 35,
    validFrom: now.toISOString(),
    validUntil: validUntil.toISOString(),
    promoCode: 'WELCOME200',
    terms: 'Minimum deposit applies. Bonus funds are for demo testing only.',
    image: '/demo-assets/promotions/welcome-bonus.png',
    isActive: true,
    eligibleVipLevels: [],
  },
  {
    _id: 'promotion-weekly-cashback',
    title: 'Weekly Cashback',
    slug: 'weekly-cashback',
    description: 'Receive up to 20% cashback on weekly net losses.',
    type: 'cashback',
    bonusPercentage: 20,
    wageringRequirement: 10,
    validFrom: now.toISOString(),
    validUntil: validUntil.toISOString(),
    promoCode: 'CASHBACK20',
    terms: 'Cashback is calculated weekly and credited as demo bonus balance.',
    image: '/demo-assets/promotions/weekly-cashback.png',
    isActive: true,
    eligibleVipLevels: ['silver', 'gold', 'platinum'],
  },
  {
    _id: 'promotion-friday-free-spins',
    title: 'Friday Free Spins',
    slug: 'friday-free-spins',
    description: 'Claim 50 free spins every Friday on selected slots.',
    type: 'free-spins',
    freeSpins: 50,
    wageringRequirement: 20,
    validFrom: now.toISOString(),
    validUntil: validUntil.toISOString(),
    promoCode: 'FRIDAY50',
    terms: 'Free spins are available on selected demo slot games.',
    image: '/demo-assets/promotions/friday-free-spins.png',
    isActive: true,
    eligibleVipLevels: [],
  },
  {
    _id: 'promotion-reload-bonus',
    title: 'Reload Bonus',
    slug: 'reload-bonus',
    description: 'Reload with a 100% match bonus up to $200.',
    type: 'reload-bonus',
    bonusPercentage: 100,
    minDeposit: 25,
    maxBonus: 200,
    wageringRequirement: 30,
    validFrom: now.toISOString(),
    validUntil: validUntil.toISOString(),
    promoCode: 'RELOAD100',
    terms: 'One claim per demo account. Not valid with other active offers.',
    image: '/demo-assets/promotions/reload-bonus.png',
    isActive: true,
    eligibleVipLevels: [],
  },
];

function canUseStorage() {
  return typeof window !== 'undefined' && Boolean(window.localStorage);
}

function readJson<T>(key: string, fallback: T): T {
  if (!canUseStorage()) return fallback;

  const rawValue = window.localStorage.getItem(key);
  if (!rawValue) return fallback;

  try {
    return JSON.parse(rawValue) as T;
  } catch {
    window.localStorage.removeItem(key);
    return fallback;
  }
}

function writeJson<T>(key: string, value: T) {
  if (!canUseStorage()) return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

function createId(prefix: string) {
  const randomPart =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

  return `${prefix}-${randomPart}`;
}

function getUser() {
  return readJson<User>(USER_KEY, demoUser);
}

function saveUser(user: User) {
  writeJson(USER_KEY, user);

  if (!canUseStorage()) return;

  const authUser = window.localStorage.getItem('user');
  if (authUser) {
    window.localStorage.setItem('user', JSON.stringify(user));
  }
}

function getPassword() {
  if (!canUseStorage()) return 'Demo1234!';
  return window.localStorage.getItem(PASSWORD_KEY) || 'Demo1234!';
}

function getTransactions() {
  return readJson<Transaction[]>(TRANSACTIONS_KEY, [
    {
      _id: 'transaction-demo-welcome',
      userId: demoUser.id,
      type: 'bonus',
      amount: 250,
      status: 'completed',
      provider: 'local',
      currency: 'USD',
      balanceBefore: 0,
      balanceAfter: 250,
      description: 'Welcome demo bonus',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      _id: 'transaction-demo-opening',
      userId: demoUser.id,
      type: 'deposit',
      amount: 1250,
      status: 'completed',
      paymentMethod: 'Demo Wallet',
      provider: 'local',
      currency: 'USD',
      balanceBefore: 0,
      balanceAfter: 1250,
      description: 'Opening demo balance',
      createdAt: new Date(Date.now() - 172800000).toISOString(),
    },
  ]);
}

function saveTransactions(transactions: Transaction[]) {
  writeJson(TRANSACTIONS_KEY, transactions);
}

function addTransaction(transaction: Transaction) {
  const transactions = getTransactions();
  saveTransactions([transaction, ...transactions]);
}

function getClaimedPromotions() {
  return readJson<string[]>(CLAIMED_PROMOTIONS_KEY, []);
}

function saveClaimedPromotions(claimedPromotions: string[]) {
  writeJson(CLAIMED_PROMOTIONS_KEY, claimedPromotions);
}

function getKycDocuments() {
  return readJson<string[]>(KYC_DOCUMENTS_KEY, []);
}

function saveKycDocuments(documents: string[]) {
  writeJson(KYC_DOCUMENTS_KEY, documents);
}

function getTwoFactorEnabled() {
  if (!canUseStorage()) return false;
  return window.localStorage.getItem(TWO_FACTOR_KEY) === 'true';
}

function saveTwoFactorEnabled(enabled: boolean) {
  if (!canUseStorage()) return;
  window.localStorage.setItem(TWO_FACTOR_KEY, String(enabled));
}

function calculatePlayResult(game: Game, betAmount: number, balance: number): PlayResult {
  const volatilityMultiplier = {
    low: 1.35,
    medium: 2,
    high: 3.25,
  }[game.volatility];

  const winChance = Math.min(0.82, Math.max(0.08, game.rtp / 100 / volatilityMultiplier));
  const isWin = Math.random() < winChance;
  const payoutMultiplier = isWin
    ? Number((volatilityMultiplier + Math.random() * volatilityMultiplier).toFixed(2))
    : 0;
  const payout = Number((betAmount * payoutMultiplier).toFixed(2));

  return {
    message: isWin ? 'Demo wallet round won' : 'Demo wallet round lost',
    result: isWin ? 'win' : 'loss',
    betAmount,
    payout,
    payoutMultiplier,
    balanceBefore: balance,
    balanceAfter: Number((balance - betAmount + payout).toFixed(2)),
  };
}

export const demoApi = {
  auth: {
    register: async (userData: {
      username: string;
      email: string;
      password: string;
      firstName?: string;
      lastName?: string;
      dateOfBirth?: string;
    }) => {
      const user: User = {
        ...demoUser,
        id: 'registered-demo-user',
        _id: 'registered-demo-user',
        username: userData.username,
        email: userData.email,
        firstName: userData.firstName || userData.username,
        lastName: userData.lastName || '',
        balance: 1000,
        bonusBalance: 100,
        vipLevel: 'bronze',
        kycStatus: 'pending',
        favoriteGames: [],
      };

      writeJson(USER_KEY, user);
      if (canUseStorage()) {
        window.localStorage.setItem(PASSWORD_KEY, userData.password);
      }

      return { message: 'Registration successful', userId: user.id };
    },

    login: async (credentials: { email: string; password: string; twoFactorCode?: string }) => {
      const user = getUser();
      const password = getPassword();

      if (credentials.email !== user.email || credentials.password !== password) {
        return {
          message: 'Use demo@cassanova.local / Demo1234! or the account created in this browser.',
        };
      }

      if (getTwoFactorEnabled() && !credentials.twoFactorCode) {
        return { requiresTwoFactor: true };
      }

      if (getTwoFactorEnabled() && credentials.twoFactorCode && credentials.twoFactorCode.length < 6) {
        return { message: 'Invalid two-factor code' };
      }

      return {
        token: 'demo-token',
        user,
      };
    },

    verifyEmail: async () => ({ message: 'Demo email verified successfully' }),
    resendVerification: async () => ({ message: 'Demo verification email sent' }),
    forgotPassword: async () => ({ message: 'Demo reset link sent' }),
    resetPassword: async (_token: string, newPassword: string) => {
      if (canUseStorage()) {
        window.localStorage.setItem(PASSWORD_KEY, newPassword);
      }
      return { message: 'Demo password reset successfully' };
    },

    setup2FA: async () => ({
      qrCode:
        'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22256%22 height=%22256%22 viewBox=%220 0 256 256%22%3E%3Crect width=%22256%22 height=%22256%22 fill=%22white%22/%3E%3Crect x=%2232%22 y=%2232%22 width=%2264%22 height=%2264%22 fill=%22000%22/%3E%3Crect x=%22160%22 y=%2232%22 width=%2264%22 height=%2264%22 fill=%22000%22/%3E%3Crect x=%2232%22 y=%22160%22 width=%2264%22 height=%2264%22 fill=%22000%22/%3E%3Crect x=%22120%22 y=%22120%22 width=%2224%22 height=%2224%22 fill=%22000%22/%3E%3Crect x=%22160%22 y=%22160%22 width=%2224%22 height=%2224%22 fill=%22000%22/%3E%3Crect x=%22196%22 y=%22196%22 width=%2224%22 height=%2224%22 fill=%22000%22/%3E%3Ctext x=%22128%22 y=%22240%22 font-size=%2216%22 text-anchor=%22middle%22 fill=%22000%22%3ECassanova Demo%3C/text%3E%3C/svg%3E',
      secret: 'CASSANOVADEMO2FA',
      backupCodes: ['CAS-1042', 'CAS-2849', 'CAS-5128', 'CAS-7741', 'CAS-9035'],
    }),

    verify2FA: async (_token: string, code: string) => {
      if (code.length !== 6) return { message: 'Invalid verification code' };
      saveTwoFactorEnabled(true);
      return { message: 'Two-factor authentication enabled successfully' };
    },

    disable2FA: async (_token: string, password: string) => {
      if (password !== getPassword()) return { message: 'Incorrect password' };
      saveTwoFactorEnabled(false);
      return { message: 'Two-factor authentication disabled successfully' };
    },

    get2FAStatus: async () => ({ twoFactorEnabled: getTwoFactorEnabled() }),
  },

  games: {
    getAll: async (params?: { category?: string; search?: string; isPopular?: boolean; isNew?: boolean }) => {
      return games.filter((game) => {
        if (params?.category && game.category !== params.category) return false;
        if (params?.isPopular !== undefined && game.isPopular !== params.isPopular) return false;
        if (params?.isNew !== undefined && game.isNew !== params.isNew) return false;
        if (params?.search) {
          const search = params.search.toLowerCase();
          return (
            game.title.toLowerCase().includes(search) ||
            game.provider.toLowerCase().includes(search) ||
            game.category.toLowerCase().includes(search)
          );
        }

        return true;
      });
    },

    getBySlug: async (slug: string) => {
      return games.find((game) => game.slug === slug) || { message: 'Game not found' };
    },

    getJackpots: async () => games.filter((game) => game.hasJackpot),

    play: async (_token: string, slug: string, data: { betAmount: number }) => {
      const game = games.find((item) => item.slug === slug);
      if (!game) return { message: 'Game not found' };

      const user = getUser();
      if (data.betAmount < game.minBet || data.betAmount > game.maxBet) {
        return { message: `Bet must be between $${game.minBet} and $${game.maxBet}` };
      }

      if (data.betAmount > user.balance) {
        return { message: 'Insufficient balance' };
      }

      const result = calculatePlayResult(game, data.betAmount, user.balance);
      saveUser({ ...user, balance: result.balanceAfter });

      addTransaction({
        _id: createId('transaction-bet'),
        userId: user.id,
        type: 'bet',
        amount: data.betAmount,
        status: 'completed',
        provider: 'local',
        currency: 'USD',
        balanceBefore: result.balanceBefore,
        balanceAfter: Number((result.balanceBefore - data.betAmount).toFixed(2)),
        description: `Bet on ${game.title}`,
        createdAt: new Date().toISOString(),
      });

      if (result.payout > 0) {
        addTransaction({
          _id: createId('transaction-win'),
          userId: user.id,
          type: 'win',
          amount: result.payout,
          status: 'completed',
          provider: 'local',
          currency: 'USD',
          balanceBefore: Number((result.balanceBefore - data.betAmount).toFixed(2)),
          balanceAfter: result.balanceAfter,
          description: `Win on ${game.title}`,
          createdAt: new Date().toISOString(),
        });
      }

      return result;
    },
  },

  promotions: {
    getAll: async (params?: { type?: string; isActive?: boolean }) => {
      return promotions.filter((promotion) => {
        if (params?.type && promotion.type !== params.type) return false;
        if (params?.isActive !== undefined && promotion.isActive !== params.isActive) return false;
        return true;
      });
    },

    getBySlug: async (slug: string) => {
      return promotions.find((promotion) => promotion.slug === slug) || { message: 'Promotion not found' };
    },

    claim: async (_token: string, slug: string) => {
      const promotion = promotions.find((item) => item.slug === slug && item.isActive);
      if (!promotion) return { message: 'Promotion not found or inactive' };

      const user = getUser();
      if (promotion.eligibleVipLevels.length > 0 && !promotion.eligibleVipLevels.includes(user.vipLevel)) {
        return { message: 'Your VIP level is not eligible for this promotion' };
      }

      const claimedPromotions = getClaimedPromotions();
      if (claimedPromotions.includes(slug)) {
        return { message: 'Promotion already claimed' };
      }

      const bonusCredit = promotion.maxBonus || promotion.bonusAmount || (promotion.freeSpins ? 25 : 50);
      const bonusBalance = Number((user.bonusBalance + bonusCredit).toFixed(2));
      saveUser({ ...user, bonusBalance });
      saveClaimedPromotions([...claimedPromotions, slug]);

      addTransaction({
        _id: createId('transaction-bonus'),
        userId: user.id,
        type: 'bonus',
        amount: bonusCredit,
        status: 'completed',
        provider: 'local',
        currency: 'USD',
        balanceBefore: user.bonusBalance,
        balanceAfter: bonusBalance,
        description: `Promotion claimed: ${promotion.title}`,
        createdAt: new Date().toISOString(),
      });

      return {
        message: 'Promotion claimed successfully',
        bonusCredit,
        bonusBalance,
      };
    },
  },

  transactions: {
    getAll: async () => getTransactions(),

    deposit: async (_token: string, data: { amount: number; paymentMethod: string }): Promise<DepositResponse> => {
      const user = getUser();
      const newBalance = Number((user.balance + data.amount).toFixed(2));
      const transaction: Transaction = {
        _id: createId('transaction-deposit'),
        userId: user.id,
        type: 'deposit',
        amount: data.amount,
        status: 'completed',
        paymentMethod: data.paymentMethod,
        provider: 'local',
        currency: 'USD',
        transactionId: createId('demo-deposit'),
        balanceBefore: user.balance,
        balanceAfter: newBalance,
        description: `Demo deposit via ${data.paymentMethod}`,
        createdAt: new Date().toISOString(),
      };

      saveUser({ ...user, balance: newBalance });
      addTransaction(transaction);

      return {
        message: 'Demo deposit successful',
        mode: 'local_deposit',
        transaction,
        newBalance,
      };
    },

    withdraw: async (_token: string, data: { amount: number; paymentMethod: string }) => {
      const user = getUser();
      if (data.amount > user.balance) return { message: 'Insufficient balance' };

      const newBalance = Number((user.balance - data.amount).toFixed(2));
      const transaction: Transaction = {
        _id: createId('transaction-withdrawal'),
        userId: user.id,
        type: 'withdrawal',
        amount: data.amount,
        status: 'pending',
        paymentMethod: data.paymentMethod,
        provider: 'local',
        currency: 'USD',
        transactionId: createId('demo-withdrawal'),
        balanceBefore: user.balance,
        balanceAfter: newBalance,
        description: `Demo withdrawal via ${data.paymentMethod}`,
        createdAt: new Date().toISOString(),
      };

      saveUser({ ...user, balance: newBalance });
      addTransaction(transaction);

      return {
        message: 'Withdrawal request submitted',
        transaction,
        newBalance,
      };
    },
  },

  user: {
    getProfile: async () => getUser(),

    toggleFavorite: async (_token: string, gameId: string) => {
      const user = getUser();
      const favoriteGames = user.favoriteGames || [];
      const nextFavoriteGames = favoriteGames.includes(gameId)
        ? favoriteGames.filter((favoriteGameId) => favoriteGameId !== gameId)
        : [...favoriteGames, gameId];

      saveUser({ ...user, favoriteGames: nextFavoriteGames });

      return {
        message: 'Favorites updated',
        favoriteGames: nextFavoriteGames,
      };
    },

    uploadKYCDocument: async (_token: string, documentType: string, documentUrl: string) => {
      const documents = getKycDocuments();
      const nextDocuments = [
        JSON.stringify({
          type: documentType,
          url: documentUrl,
          uploadedAt: new Date().toISOString(),
        }),
        ...documents,
      ];

      saveKycDocuments(nextDocuments);
      const user = getUser();
      saveUser({ ...user, kycStatus: 'pending' });

      return {
        message: 'Document uploaded successfully',
        kycDocuments: nextDocuments,
        kycStatus: 'pending',
      };
    },

    getKYCDocuments: async () => ({
      kycDocuments: getKycDocuments(),
      kycStatus: getUser().kycStatus,
    }),
  },
};
