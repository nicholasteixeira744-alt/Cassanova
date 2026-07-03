'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { api } from '@/lib/api';
import { Promotion } from '@/types';

const types = [
  { value: '', label: 'All' },
  { value: 'welcome-bonus', label: 'Welcome' },
  { value: 'reload-bonus', label: 'Reload' },
  { value: 'free-spins', label: 'Free Spins' },
  { value: 'cashback', label: 'Cashback' },
  { value: 'vip-bonus', label: 'VIP' },
];

export default function PromotionsPage() {
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [type, setType] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchPromotions = async () => {
      setIsLoading(true);
      setError('');

      try {
        const data = await api.promotions.getAll({ isActive: true });
        setPromotions(Array.isArray(data) ? data : []);
      } catch {
        setError('Failed to load promotions');
      } finally {
        setIsLoading(false);
      }
    };

    fetchPromotions();
  }, []);

  const filteredPromotions = useMemo(
    () => (type ? promotions.filter((promotion) => promotion.type === type) : promotions),
    [promotions, type]
  );

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 px-4 py-12">
      <div className="container mx-auto max-w-7xl">
        <div className="mb-8">
          <Link href="/" className="mb-3 inline-block text-yellow-400 hover:text-yellow-300">
            Home
          </Link>
          <h1 className="text-4xl font-bold text-white">Promotions</h1>
          <p className="mt-2 text-gray-300">Active demo offers for local testing.</p>
        </div>

        <div className="mb-8 flex flex-wrap gap-3">
          {types.map((item) => (
            <button
              key={item.value || 'all'}
              onClick={() => setType(item.value)}
              className={`rounded-lg px-4 py-2 font-semibold transition-colors ${
                type === item.value
                  ? 'bg-yellow-400 text-gray-900'
                  : 'bg-gray-800 text-gray-200 hover:bg-gray-700'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {isLoading && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="h-96 animate-pulse rounded-xl bg-gray-800/70" />
            ))}
          </div>
        )}

        {!isLoading && error && (
          <div className="rounded-xl border border-red-500/30 bg-red-950/30 p-6 text-red-200">
            {error}
          </div>
        )}

        {!isLoading && !error && filteredPromotions.length === 0 && (
          <div className="rounded-xl border border-purple-500/20 bg-gray-800/60 p-8 text-center text-gray-300">
            No promotions found.
          </div>
        )}

        {!isLoading && !error && filteredPromotions.length > 0 && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {filteredPromotions.map((promotion) => (
              <Link
                key={promotion._id}
                href={`/promotions/${promotion.slug}`}
                className="group overflow-hidden rounded-xl border border-purple-500/20 bg-gray-800/70 transition-all hover:border-yellow-400"
              >
                <div className="relative h-48 bg-gray-700">
                  <Image src={promotion.image} alt={promotion.title} fill className="object-cover" />
                </div>
                <div className="p-6">
                  <div className="mb-3 text-sm font-semibold uppercase tracking-wide text-yellow-400">
                    {promotion.type.replace('-', ' ')}
                  </div>
                  <h2 className="text-2xl font-bold text-white">{promotion.title}</h2>
                  <p className="mt-3 min-h-12 text-gray-300">{promotion.description}</p>

                  <div className="mt-6 grid grid-cols-3 gap-3 text-center text-sm">
                    <div className="rounded-lg bg-gray-900/70 p-3">
                      <div className="font-bold text-white">
                        {promotion.bonusPercentage ? `${promotion.bonusPercentage}%` : '-'}
                      </div>
                      <div className="text-gray-400">Bonus</div>
                    </div>
                    <div className="rounded-lg bg-gray-900/70 p-3">
                      <div className="font-bold text-white">{promotion.freeSpins || '-'}</div>
                      <div className="text-gray-400">Spins</div>
                    </div>
                    <div className="rounded-lg bg-gray-900/70 p-3">
                      <div className="font-bold text-white">{promotion.wageringRequirement}x</div>
                      <div className="text-gray-400">Wager</div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
