'use client';

import { FormEvent, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { api } from '@/lib/api';
import { Game } from '@/types';

const categories = [
  { value: '', label: 'All' },
  { value: 'slots', label: 'Slots' },
  { value: 'table-games', label: 'Table Games' },
  { value: 'live-casino', label: 'Live Casino' },
  { value: 'video-poker', label: 'Video Poker' },
  { value: 'specialty', label: 'Specialty' },
];

export default function GamesPage() {
  const [games, setGames] = useState<Game[]>([]);
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');
  const [submittedSearch, setSubmittedSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const initialCategory = new URLSearchParams(window.location.search).get('category');
    if (initialCategory) {
      setCategory(initialCategory);
    }
  }, []);

  useEffect(() => {
    const fetchGames = async () => {
      setIsLoading(true);
      setError('');

      try {
        const params: { category?: string; search?: string } = {};
        if (category) params.category = category;
        if (submittedSearch.trim()) params.search = submittedSearch.trim();

        const data = await api.games.getAll(params);
        setGames(Array.isArray(data) ? data : []);
      } catch {
        setError('Failed to load games');
      } finally {
        setIsLoading(false);
      }
    };

    fetchGames();
  }, [category, submittedSearch]);

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmittedSearch(search);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 px-4 py-12">
      <div className="container mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Link href="/" className="mb-3 inline-block text-yellow-400 hover:text-yellow-300">
              Home
            </Link>
            <h1 className="text-4xl font-bold text-white">Games</h1>
            <p className="mt-2 text-gray-300">Slots, live tables, poker, and jackpot titles.</p>
          </div>

          <form onSubmit={handleSearch} className="flex w-full max-w-xl gap-3">
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search games"
              className="min-w-0 flex-1 rounded-lg border border-purple-500/30 bg-gray-800 px-4 py-3 text-white outline-none focus:border-yellow-400"
            />
            <button
              type="submit"
              className="rounded-lg bg-yellow-400 px-5 py-3 font-bold text-gray-900 transition-colors hover:bg-yellow-300"
            >
              Search
            </button>
          </form>
        </div>

        <div className="mb-8 flex flex-wrap gap-3">
          {categories.map((item) => (
            <button
              key={item.value || 'all'}
              onClick={() => setCategory(item.value)}
              className={`rounded-lg px-4 py-2 font-semibold transition-colors ${
                category === item.value
                  ? 'bg-yellow-400 text-gray-900'
                  : 'bg-gray-800 text-gray-200 hover:bg-gray-700'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {isLoading && (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div key={index} className="h-80 animate-pulse rounded-xl bg-gray-800/70" />
            ))}
          </div>
        )}

        {!isLoading && error && (
          <div className="rounded-xl border border-red-500/30 bg-red-950/30 p-6 text-red-200">
            {error}
          </div>
        )}

        {!isLoading && !error && games.length === 0 && (
          <div className="rounded-xl border border-purple-500/20 bg-gray-800/60 p-8 text-center text-gray-300">
            No games found.
          </div>
        )}

        {!isLoading && !error && games.length > 0 && (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {games.map((game) => (
              <Link
                key={game._id}
                href={`/games/${game.slug}`}
                className="group overflow-hidden rounded-xl border border-purple-500/20 bg-gray-800/70 transition-all hover:border-yellow-400"
              >
                <div className="relative aspect-square bg-gray-700">
                  <Image src={game.thumbnail} alt={game.title} fill className="object-cover" />
                  {game.hasJackpot && game.jackpotAmount && (
                    <div className="absolute right-3 top-3 rounded-full bg-yellow-400 px-3 py-1 text-xs font-bold text-gray-900">
                      ${game.jackpotAmount.toLocaleString()}
                    </div>
                  )}
                  {game.isNew && (
                    <div className="absolute left-3 top-3 rounded-full bg-purple-500 px-3 py-1 text-xs font-bold text-white">
                      NEW
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <h2 className="truncate text-lg font-bold text-white">{game.title}</h2>
                  <p className="text-sm text-gray-400">{game.provider}</p>
                  <div className="mt-4 flex items-center justify-between text-sm">
                    <span className="capitalize text-gray-300">{game.category.replace('-', ' ')}</span>
                    <span className="font-semibold text-yellow-400">{game.rtp}% RTP</span>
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
