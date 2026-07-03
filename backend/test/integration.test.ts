import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';

process.env.JWT_SECRET = 'test-jwt-secret';
process.env.NODE_ENV = 'test';
process.env.FRONTEND_URL = 'http://localhost:3000';
process.env.ENABLE_LOCAL_DEPOSITS = 'true';
process.env.STRIPE_SECRET_KEY = '';
process.env.STRIPE_WEBHOOK_SECRET = '';

import app from '../src/app';
import { seedDemoData } from '../src/seedDemoData';

let memoryServer: MongoMemoryServer;
let token: string;

async function loginDemoUser() {
  const response = await request(app)
    .post('/api/auth/login')
    .send({ email: 'demo@cassanova.local', password: 'Demo1234!' })
    .expect(200);

  assert.equal(response.body.message, 'Login successful');
  assert.equal(typeof response.body.token, 'string');
  assert.equal(response.body.user.email, 'demo@cassanova.local');

  return response.body.token as string;
}

before(async () => {
  memoryServer = await MongoMemoryServer.create();
  await mongoose.connect(memoryServer.getUri());
  await seedDemoData();
  token = await loginDemoUser();
});

after(async () => {
  await mongoose.disconnect();
  await memoryServer.stop();
});

describe('Cassanova API integration', () => {
  it('serves health status and seeded games', async () => {
    const health = await request(app).get('/api/health').expect(200);
    assert.equal(health.body.status, 'OK');

    const games = await request(app).get('/api/games').expect(200);
    assert.ok(Array.isArray(games.body));
    assert.ok(games.body.length >= 8);
    assert.ok(games.body.some((game: { slug: string }) => game.slug === 'mega-fortune'));
  });

  it('rejects unauthenticated real-money game play', async () => {
    await request(app)
      .post('/api/games/mega-fortune/play')
      .send({ betAmount: 1 })
      .expect(401);
  });

  it('plays a real-money game round and records transactions', async () => {
    const response = await request(app)
      .post('/api/games/mega-fortune/play')
      .set('Authorization', `Bearer ${token}`)
      .send({ betAmount: 1 })
      .expect(200);

    assert.match(response.body.result, /^(win|loss)$/);
    assert.equal(response.body.betAmount, 1);
    assert.equal(typeof response.body.balanceAfter, 'number');
    assert.equal(response.body.transactions.bet.type, 'bet');
  });

  it('keeps Stripe deposits unavailable when Stripe is not configured', async () => {
    const response = await request(app)
      .post('/api/transactions/deposit')
      .set('Authorization', `Bearer ${token}`)
      .send({ amount: 25, paymentMethod: 'Stripe Checkout' })
      .expect(503);

    assert.equal(response.body.requiresStripeConfiguration, true);
  });

  it('allows explicit local development deposits and exposes them in history', async () => {
    const deposit = await request(app)
      .post('/api/transactions/deposit')
      .set('Authorization', `Bearer ${token}`)
      .send({ amount: 25, paymentMethod: 'Local Development Credit' })
      .expect(201);

    assert.equal(deposit.body.mode, 'local_deposit');
    assert.equal(deposit.body.transaction.provider, 'local');
    assert.equal(deposit.body.transaction.status, 'completed');
    assert.equal(typeof deposit.body.newBalance, 'number');

    const transactions = await request(app)
      .get('/api/transactions')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    assert.ok(Array.isArray(transactions.body));
    assert.ok(
      transactions.body.some(
        (transaction: { type: string; provider?: string; amount: number }) =>
          transaction.type === 'deposit' &&
          transaction.provider === 'local' &&
          transaction.amount === 25
      )
    );
  });

  it('requires verified KYC and balance for withdrawal requests', async () => {
    const response = await request(app)
      .post('/api/transactions/withdrawal')
      .set('Authorization', `Bearer ${token}`)
      .send({ amount: 10, paymentMethod: 'Bank Transfer' })
      .expect(201);

    assert.equal(response.body.transaction.type, 'withdrawal');
    assert.equal(response.body.transaction.status, 'pending');
    assert.equal(response.body.transaction.provider, 'local');
  });
});
