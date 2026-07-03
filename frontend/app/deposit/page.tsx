'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api';

const PAYMENT_METHODS = [
  {
    id: 'stripe-checkout',
    name: 'Stripe Checkout',
    mark: 'CARD',
    description: 'Card payment confirmed by Stripe webhook',
    min: 10,
    max: 10000,
  },
  {
    id: 'local-development',
    name: 'Local Development Credit',
    mark: 'DEV',
    description: 'Enabled only for local testing',
    min: 10,
    max: 10000,
  },
];

export default function DepositPage() {
  const router = useRouter();
  const { user, token, isAuthenticated, isAuthReady, updateUser } = useAuth();
  const [amount, setAmount] = useState('');
  const [selectedMethod, setSelectedMethod] = useState(PAYMENT_METHODS[0].id);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isAuthReady) {
      return;
    }

    if (!isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthReady, isAuthenticated, router]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const status = params.get('status');

    if (status === 'success') {
      setSuccess('Payment submitted. Your wallet updates after Stripe confirms the checkout session.');
    }

    if (status === 'cancelled') {
      setError('Stripe Checkout was cancelled before payment was completed.');
    }
  }, []);

  useEffect(() => {
    if (!token || !success.includes('Stripe')) {
      return;
    }

    api.user.getProfile(token).then((profile) => {
      if (profile?.balance !== undefined) {
        updateUser({ balance: profile.balance });
      }
    }).catch(() => {
      // The webhook can still update the balance after the redirect returns.
    });
  }, [success, token, updateUser]);

  const handleDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const depositAmount = Number.parseFloat(amount);
    const method = PAYMENT_METHODS.find((item) => item.id === selectedMethod);

    if (!method || Number.isNaN(depositAmount)) {
      setError('Enter a valid deposit amount');
      return;
    }

    if (depositAmount < method.min) {
      setError(`Minimum deposit for ${method.name} is $${method.min}`);
      return;
    }

    if (depositAmount > method.max) {
      setError(`Maximum deposit for ${method.name} is $${method.max.toLocaleString()}`);
      return;
    }

    if (!token) {
      setError('You must be logged in to make a deposit');
      return;
    }

    setIsLoading(true);

    try {
      const response = await api.transactions.deposit(token, {
        amount: depositAmount,
        paymentMethod: method.name,
      });

      if (response.checkoutUrl) {
        setSuccess('Redirecting to Stripe Checkout...');
        window.location.href = response.checkoutUrl;
        return;
      }

      if (response.newBalance !== undefined) {
        updateUser({ balance: response.newBalance });
        setSuccess(`Local deposit successful. Your new balance is $${response.newBalance.toFixed(2)}.`);
        setAmount('');
        return;
      }

      if (response.requiresStripeConfiguration) {
        setError('Stripe is not configured yet. Use Local Development Credit for local testing.');
        return;
      }

      setError(response.message || 'Deposit failed');
    } catch {
      setError('An error occurred during deposit');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isAuthReady || !user) {
    return null;
  }

  const selectedPaymentMethod = PAYMENT_METHODS.find((method) => method.id === selectedMethod) || PAYMENT_METHODS[0];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-purple-950 to-gray-950 py-12 px-4">
      <div className="container mx-auto max-w-4xl">
        <div className="mb-8">
          <Link href="/dashboard" className="text-yellow-400 hover:text-yellow-300 mb-4 inline-block">
            Back to Dashboard
          </Link>
          <h1 className="text-4xl font-bold text-white mb-2">Make a Deposit</h1>
          <p className="text-gray-300">Add funds with Stripe Checkout or a local development credit.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="bg-gray-900/70 backdrop-blur-lg border border-purple-500/20 rounded-lg p-8">
              {error && (
                <div className="bg-red-500/20 border border-red-500 text-red-200 px-4 py-3 rounded-lg mb-6">
                  {error}
                </div>
              )}

              {success && (
                <div className="bg-green-500/20 border border-green-500 text-green-200 px-4 py-3 rounded-lg mb-6">
                  {success}
                </div>
              )}

              <form onSubmit={handleDeposit} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-4">
                    Payment Method
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {PAYMENT_METHODS.map((method) => (
                      <button
                        key={method.id}
                        type="button"
                        onClick={() => setSelectedMethod(method.id)}
                        className={`p-4 rounded-lg border-2 text-left transition-all ${
                          selectedMethod === method.id
                            ? 'border-yellow-400 bg-yellow-400/10'
                            : 'border-gray-700 bg-gray-800/60 hover:border-gray-500'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="flex h-10 w-12 items-center justify-center rounded border border-gray-600 bg-gray-950 text-xs font-bold text-yellow-300">
                            {method.mark}
                          </span>
                          <div>
                            <div className="text-white font-semibold text-sm">{method.name}</div>
                            <div className="text-gray-400 text-xs mt-1">{method.description}</div>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="amount" className="block text-sm font-medium text-gray-300 mb-2">
                    Deposit Amount
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-xl">
                      $
                    </span>
                    <input
                      id="amount"
                      name="amount"
                      type="number"
                      step="0.01"
                      min={selectedPaymentMethod.min}
                      max={selectedPaymentMethod.max}
                      required
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="w-full pl-10 pr-4 py-4 bg-gray-800/80 border border-gray-700 rounded-lg text-white text-xl placeholder-gray-500 focus:outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/20 transition-all"
                      placeholder="0.00"
                    />
                  </div>
                  <p className="mt-2 text-sm text-gray-400">
                    Min: ${selectedPaymentMethod.min} | Max: ${selectedPaymentMethod.max.toLocaleString()}
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Quick Select
                  </label>
                  <div className="grid grid-cols-4 gap-3">
                    {[25, 50, 100, 500].map((quickAmount) => (
                      <button
                        key={quickAmount}
                        type="button"
                        onClick={() => setAmount(quickAmount.toString())}
                        className="py-2 px-4 bg-gray-800/80 border border-gray-700 rounded-lg text-white hover:border-yellow-400 hover:bg-yellow-400/10 transition-all"
                      >
                        ${quickAmount}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-4 px-6 bg-yellow-400 text-gray-950 font-bold text-lg rounded-lg hover:bg-yellow-300 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? 'Processing...' : `Continue with ${selectedPaymentMethod.name}`}
                </button>
              </form>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-gradient-to-br from-green-500 to-emerald-700 rounded-lg p-6 text-white">
              <div className="text-sm opacity-90 mb-1">Current Balance</div>
              <div className="text-3xl font-bold">${user.balance.toFixed(2)}</div>
            </div>

            <div className="bg-gray-900/70 backdrop-blur-lg border border-purple-500/20 rounded-lg p-6">
              <h3 className="text-white font-bold text-lg mb-4">Deposit Status</h3>
              <ul className="space-y-3 text-sm text-gray-300">
                <li>Stripe deposits stay pending until the webhook confirms payment.</li>
                <li>Local credit is available only in the development environment.</li>
                <li>All wallet changes are stored in transaction history.</li>
              </ul>
            </div>

            <div className="bg-gray-900/70 backdrop-blur-lg border border-purple-500/20 rounded-lg p-6">
              <h3 className="text-white font-bold text-lg mb-4">Responsible Gaming</h3>
              <p className="text-sm text-gray-300 mb-4">
                Set deposit limits before using a production wallet.
              </p>
              <Link
                href="/dashboard"
                className="text-yellow-400 hover:text-yellow-300 text-sm font-medium"
              >
                Manage Limits
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
