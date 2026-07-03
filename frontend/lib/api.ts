import type { DepositResponse } from '@/types';
import { demoApi } from './demo-api';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE === 'true';

const buildQueryString = (params?: Record<string, string | boolean | undefined>) => {
  if (!params) return '';

  return new URLSearchParams(
    Object.entries(params).reduce<Record<string, string>>((query, [key, value]) => {
      if (value !== undefined && value !== '') {
        query[key] = String(value);
      }
      return query;
    }, {})
  ).toString();
};

const realApi = {
  // Auth endpoints
  auth: {
    register: async (userData: {
      username: string;
      email: string;
      password: string;
      firstName?: string;
      lastName?: string;
      dateOfBirth?: string;
    }) => {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
      });
      return response.json();
    },

    login: async (credentials: { email: string; password: string; twoFactorCode?: string }) => {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      });
      return response.json();
    },

    verifyEmail: async (token: string) => {
      const response = await fetch(`${API_BASE_URL}/auth/verify/${token}`);
      return response.json();
    },

    resendVerification: async (email: string) => {
      const response = await fetch(`${API_BASE_URL}/auth/resend-verification`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      return response.json();
    },

    forgotPassword: async (email: string) => {
      const response = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      return response.json();
    },

    resetPassword: async (token: string, newPassword: string) => {
      const response = await fetch(`${API_BASE_URL}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword }),
      });
      return response.json();
    },

    setup2FA: async (token: string) => {
      const response = await fetch(`${API_BASE_URL}/auth/2fa/setup`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
      });
      return response.json();
    },

    verify2FA: async (token: string, code: string) => {
      const response = await fetch(`${API_BASE_URL}/auth/2fa/verify`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ token: code }),
      });
      return response.json();
    },

    disable2FA: async (token: string, password: string) => {
      const response = await fetch(`${API_BASE_URL}/auth/2fa/disable`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ password }),
      });
      return response.json();
    },

    get2FAStatus: async (token: string) => {
      const response = await fetch(`${API_BASE_URL}/auth/2fa/status`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.json();
    },
  },

  // Games endpoints
  games: {
    getAll: async (params?: { category?: string; search?: string; isPopular?: boolean; isNew?: boolean }) => {
      const query = buildQueryString(params);
      const response = await fetch(`${API_BASE_URL}/games${query ? `?${query}` : ''}`);
      return response.json();
    },

    getBySlug: async (slug: string) => {
      const response = await fetch(`${API_BASE_URL}/games/${slug}`);
      return response.json();
    },

    getJackpots: async () => {
      const response = await fetch(`${API_BASE_URL}/games/jackpots`);
      return response.json();
    },

    play: async (token: string, slug: string, data: { betAmount: number }) => {
      const response = await fetch(`${API_BASE_URL}/games/${slug}/play`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });
      return response.json();
    },
  },

  // Promotions endpoints
  promotions: {
    getAll: async (params?: { type?: string; isActive?: boolean }) => {
      const query = buildQueryString(params);
      const response = await fetch(`${API_BASE_URL}/promotions${query ? `?${query}` : ''}`);
      return response.json();
    },

    getBySlug: async (slug: string) => {
      const response = await fetch(`${API_BASE_URL}/promotions/${slug}`);
      return response.json();
    },

    claim: async (token: string, slug: string) => {
      const response = await fetch(`${API_BASE_URL}/promotions/${slug}/claim`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });
      return response.json();
    },
  },

  // Transactions endpoints
  transactions: {
    getAll: async (token: string) => {
      const response = await fetch(`${API_BASE_URL}/transactions`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.json();
    },

    deposit: async (token: string, data: { amount: number; paymentMethod: string }): Promise<DepositResponse> => {
      const response = await fetch(`${API_BASE_URL}/transactions/deposit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });
      return response.json();
    },

    withdraw: async (token: string, data: { amount: number; paymentMethod: string }) => {
      const response = await fetch(`${API_BASE_URL}/transactions/withdrawal`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });
      return response.json();
    },
  },

  // User endpoints
  user: {
    getProfile: async (token: string) => {
      const response = await fetch(`${API_BASE_URL}/users/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.json();
    },

    toggleFavorite: async (token: string, gameId: string) => {
      const response = await fetch(`${API_BASE_URL}/users/favorites`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ gameId }),
      });
      return response.json();
    },

    uploadKYCDocument: async (token: string, documentType: string, documentUrl: string) => {
      const response = await fetch(`${API_BASE_URL}/users/kyc/upload`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ documentType, documentUrl }),
      });
      return response.json();
    },

    getKYCDocuments: async (token: string) => {
      const response = await fetch(`${API_BASE_URL}/users/kyc/documents`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.json();
    },
  },
};

export const api = DEMO_MODE ? demoApi : realApi;
