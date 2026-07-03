'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { Game, PlayResult } from '@/types';

const reelSymbols = ['BAR', '7', 'A', 'K', 'Q', '$'];

function getDemoResult(game: Game, betAmount: number, demoBalance: number): PlayResult {
  const volatilityMultiplier = {
    low: 1.4,
    medium: 2,
    high: 3.5,
  }[game.volatility];

  const winChance = Math.min(0.85, Math.max(0.05, game.rtp / 100 / volatilityMultiplier));
  const isWin = Math.random() < winChance;
  const payoutMultiplier = isWin
    ? Number((volatilityMultiplier + Math.random() * volatilityMultiplier).toFixed(2))
    : 0;
  const payout = Number((betAmount * payoutMultiplier).toFixed(2));

  return {
    message: isWin ? 'Demo round won' : 'Demo round lost',
    result: isWin ? 'win' : 'loss',
    betAmount,
    payout,
    payoutMultiplier,
    balanceBefore: demoBalance,
    balanceAfter: Number((demoBalance - betAmount + payout).toFixed(2)),
  };
}

function PlayGameContent() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const slug = params.slug as string;
  const requestedMode = searchParams.get('mode') === 'demo' ? 'demo' : 'real';
  const { user, token, isAuthenticated, isAuthReady, updateUser } = useAuth();

  const [game, setGame] = useState<Game | null>(null);
  const [betAmount, setBetAmount] = useState('1');
  const [demoBalance, setDemoBalance] = useState(1000);
  const [reels, setReels] = useState(['BAR', '7', '$']);
  const [result, setResult] = useState<PlayResult | null>(null);
  const [rounds, setRounds] = useState<PlayResult[]>([]);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSpinning, setIsSpinning] = useState(false);

  const mode = requestedMode === 'real' && isAuthReady && !isAuthenticated ? 'demo' : requestedMode;
  const currentBalance = mode === 'real' ? user?.balance ?? 0 : demoBalance;

  useEffect(() => {
    const fetchGame = async () => {
      setIsLoading(true);
      setError('');

      try {
        const gameData = await api.games.getBySlug(slug);
        if (gameData._id) {
          setGame(gameData);
          setBetAmount(String(gameData.minBet));
        } else {
          setError(gameData.message || 'Game not found');
        }
      } catch {
        setError('Failed to load game');
      } finally {
        setIsLoading(false);
      }
    };

    fetchGame();
  }, [slug]);

  const canSpin = useMemo(() => {
    if (!game || isSpinning) return false;
    const amount = Number(betAmount);
    return Number.isFinite(amount) && amount >= game.minBet && amount <= game.maxBet && amount <= currentBalance;
  }, [betAmount, currentBalance, game, isSpinning]);

  const spinReels = () => {
    setReels(
      Array.from({ length: 3 }, () => reelSymbols[Math.floor(Math.random() * reelSymbols.length)])
    );
  };

  const handleSpin = async () => {
    if (!game) return;

    const amount = Number(betAmount);
    setError('');

    if (!Number.isFinite(amount) || amount < game.minBet || amount > game.maxBet) {
      setError(`Bet must be between $${game.minBet} and $${game.maxBet}`);
      return;
    }

    if (amount > currentBalance) {
      setError('Insufficient balance for this bet');
      return;
    }

    if (mode === 'real' && !isAuthReady) {
      return;
    }

    if (mode === 'real' && !token) {
      router.push('/login');
      return;
    }

    setIsSpinning(true);
    spinReels();

    try {
      const playResult =
        mode === 'real' && token
          ? await api.games.play(token, slug, { betAmount: amount })
          : getDemoResult(game, amount, demoBalance);

      if (playResult.balanceAfter === undefined) {
        setError(playResult.message || 'Round failed');
        return;
      }

      if (mode === 'demo') {
        setDemoBalance(playResult.balanceAfter);
      } else {
        updateUser({ balance: playResult.balanceAfter });
      }

      setResult(playResult);
      setRounds((currentRounds) => [playResult, ...currentRounds].slice(0, 8));
    } catch {
      setError('Round failed. Please try again.');
    } finally {
      setIsSpinning(false);
    }
  };

  if (isLoading) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading game...</div>
      </main>
    );
  }

  if (error && !game) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 flex items-center justify-center px-4">
        <div className="text-center">
          <p className="text-red-300 text-xl mb-4">{error}</p>
          <Link href="/games" className="text-yellow-400 hover:text-yellow-300">
            Back to games
          </Link>
        </div>
      </main>
    );
  }

  if (!game) return null;

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 px-4 py-12">
      <div className="container mx-auto max-w-6xl">
        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <Link href={`/games/${game.slug}`} className="text-yellow-400 hover:text-yellow-300">
              Back to {game.title}
            </Link>
            <h1 className="mt-3 text-4xl font-bold text-white">{game.title}</h1>
            <p className="text-gray-300">
              {mode === 'real' ? 'Real balance mode' : 'Demo balance mode'} · RTP {game.rtp}% · {game.volatility} volatility
            </p>
          </div>

          <div className="flex gap-3">
            <Link
              href={`/play/${game.slug}?mode=demo`}
              className={`rounded-lg px-4 py-2 font-semibold ${
                mode === 'demo' ? 'bg-yellow-400 text-gray-900' : 'bg-gray-800 text-white'
              }`}
            >
              Demo
            </Link>
            <Link
              href={!isAuthReady || isAuthenticated ? `/play/${game.slug}?mode=real` : '/login'}
              className={`rounded-lg px-4 py-2 font-semibold ${
                mode === 'real' ? 'bg-yellow-400 text-gray-900' : 'bg-gray-800 text-white'
              }`}
            >
              Real
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <section className="lg:col-span-2 rounded-xl border border-purple-500/20 bg-gray-800/60 p-6">
            <div className="mb-6 grid grid-cols-3 gap-4">
              {reels.map((symbol, index) => (
                <div
                  key={`${symbol}-${index}`}
                  className="flex aspect-square items-center justify-center rounded-xl bg-gradient-to-br from-yellow-400 to-purple-500 text-4xl font-black text-gray-950 shadow-xl md:text-6xl"
                >
                  {symbol}
                </div>
              ))}
            </div>

            {result && (
              <div
                className={`mb-6 rounded-lg border p-4 ${
                  result.result === 'win'
                    ? 'border-green-500/50 bg-green-500/20 text-green-100'
                    : 'border-red-500/50 bg-red-500/20 text-red-100'
                }`}
              >
                <div className="text-lg font-bold">{result.message}</div>
                <div className="text-sm">
                  Bet ${result.betAmount.toFixed(2)} · Payout ${result.payout.toFixed(2)} · Balance ${result.balanceAfter.toFixed(2)}
                </div>
              </div>
            )}

            {error && (
              <div className="mb-6 rounded-lg border border-red-500/50 bg-red-500/20 p-4 text-red-100">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 md:grid-cols-[1fr_auto]">
              <div>
                <label htmlFor="betAmount" className="mb-2 block text-sm font-medium text-gray-300">
                  Bet amount
                </label>
                <input
                  id="betAmount"
                  type="number"
                  min={game.minBet}
                  max={game.maxBet}
                  step="0.01"
                  value={betAmount}
                  onChange={(event) => setBetAmount(event.target.value)}
                  className="w-full rounded-lg border border-gray-600 bg-gray-700 px-4 py-3 text-white outline-none focus:border-yellow-400"
                />
                <p className="mt-2 text-sm text-gray-400">
                  Min ${game.minBet} · Max ${game.maxBet}
                </p>
              </div>

              <button
                onClick={handleSpin}
                disabled={!canSpin}
                className="self-end rounded-lg bg-yellow-400 px-10 py-3 font-bold text-gray-900 transition-colors hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSpinning ? 'Spinning...' : 'Spin'}
              </button>
            </div>
          </section>

          <aside className="space-y-6">
            <div className="rounded-xl border border-purple-500/20 bg-gray-800/60 p-6">
              <div className="text-sm text-gray-400">Available Balance</div>
              <div className="mt-1 text-4xl font-bold text-white">${currentBalance.toFixed(2)}</div>
              {mode === 'demo' && (
                <button
                  onClick={() => {
                    setDemoBalance(1000);
                    setResult(null);
                    setRounds([]);
                  }}
                  className="mt-4 rounded-lg bg-gray-700 px-4 py-2 text-sm font-semibold text-white hover:bg-gray-600"
                >
                  Reset demo balance
                </button>
              )}
            </div>

            <div className="rounded-xl border border-purple-500/20 bg-gray-800/60 p-6">
              <h2 className="mb-4 text-xl font-bold text-white">Recent rounds</h2>
              {rounds.length === 0 ? (
                <p className="text-sm text-gray-400">No rounds played yet.</p>
              ) : (
                <div className="space-y-3">
                  {rounds.map((round, index) => (
                    <div key={index} className="flex items-center justify-between rounded-lg bg-gray-900/70 p-3">
                      <div>
                        <div className="font-semibold capitalize text-white">{round.result}</div>
                        <div className="text-xs text-gray-400">Bet ${round.betAmount.toFixed(2)}</div>
                      </div>
                      <div className={round.result === 'win' ? 'text-green-400' : 'text-red-300'}>
                        ${round.payout.toFixed(2)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default function PlayGamePage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 flex items-center justify-center">
          <div className="text-white text-xl">Loading game...</div>
        </main>
      }
    >
      <PlayGameContent />
    </Suspense>
  );
}
