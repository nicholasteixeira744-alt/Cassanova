'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { api } from '@/lib/api';
import { Game } from '@/types';

type TabKey = 'popular' | 'new' | 'jackpots';

const tabs: { key: TabKey; label: string }[] = [
  { key: 'popular', label: 'Popular' },
  { key: 'new', label: 'New Games' },
  { key: 'jackpots', label: 'Jackpots' },
];

export default function GameLobbyPreview() {
  const [activeTab, setActiveTab] = useState<TabKey>('popular');
  const [gamesByTab, setGamesByTab] = useState<Record<TabKey, Game[]>>({
    popular: [],
    new: [],
    jackpots: [],
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchGames = async () => {
      setIsLoading(true);

      try {
        const [popularGames, newGames, jackpotGames] = await Promise.all([
          api.games.getAll({ isPopular: true }),
          api.games.getAll({ isNew: true }),
          api.games.getJackpots(),
        ]);

        setGamesByTab({
          popular: Array.isArray(popularGames) ? popularGames.slice(0, 6) : [],
          new: Array.isArray(newGames) ? newGames.slice(0, 6) : [],
          jackpots: Array.isArray(jackpotGames) ? jackpotGames.slice(0, 6) : [],
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchGames();
  }, []);

  const currentGames = gamesByTab[activeTab];

  return (
    <section className="py-16 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">Featured Games</h2>
          <p className="text-lg text-gray-600">Browse live data from the Cassanova game catalog.</p>
        </div>

        <div className="flex flex-wrap justify-center gap-4 mb-8">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-6 py-3 rounded-lg font-bold transition-all ${
                activeTab === tab.key
                  ? 'bg-gradient-to-r from-yellow-400 to-yellow-600 text-gray-900 shadow-lg'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6 mb-8">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="h-64 animate-pulse rounded-xl bg-white shadow-lg" />
            ))}
          </div>
        ) : currentGames.length === 0 ? (
          <div className="mb-8 rounded-xl bg-white p-8 text-center text-gray-600 shadow-lg">
            No games found for this category.
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6 mb-8">
            {currentGames.map((game) => (
              <Link
                key={game._id}
                href={`/games/${game.slug}`}
                className="group bg-white rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition-all transform hover:scale-105"
              >
                <div className="relative aspect-square bg-gray-200">
                  <Image src={game.thumbnail} alt={game.title} fill className="object-cover" />
                </div>
                <div className="p-4">
                  <h3 className="font-bold text-gray-900 text-sm mb-1 truncate">{game.title}</h3>
                  <p className="text-xs text-gray-600 mb-3">{game.provider}</p>
                  <span className="block w-full py-2 bg-gradient-to-r from-yellow-400 to-yellow-600 text-center text-gray-900 font-bold rounded-lg opacity-0 group-hover:opacity-100 transition-opacity">
                    Open Game
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}

        <div className="text-center">
          <Link
            href="/games"
            className="inline-block px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all transform hover:scale-105 shadow-lg"
          >
            View All Games
          </Link>
        </div>
      </div>
    </section>
  );
}
