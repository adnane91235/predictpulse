# PredictPlus Backend Architecture (Hybrid)

## 🏗️ Architecture Overview

This is a **hybrid backend** combining:
1. **Lovable Cloud (Supabase)** - Database, Auth, Core APIs
2. **Edge Functions (Deno)** - Trading, Markets, Auth
3. **External Node.js Backend** - Heavy compute, workers, cron jobs

---

## ✅ Lovable Cloud Components (DEPLOYED)

### Database Schema
- ✅ **users** - Wallet addresses, usernames, balances
- ✅ **sessions** - JWT sessions  
- ✅ **nonces** - Solana sign-in nonces
- ✅ **markets** - Binary prediction markets
- ✅ **outcomes** - YES/NO shares per market
- ✅ **trades** - Trade history
- ✅ **positions** - User positions
- ✅ **candles** - OHLC price data
- ✅ **leaderboard_snapshots** - Cached leaderboard

### Edge Functions (Auto-deployed)
- ✅ `auth-nonce` - Generate Solana sign-in nonce
- ✅ `auth-verify` - Verify signature & create session
- ✅ `trade-quote` - Get LMSR quote for trade
- ✅ `trade-execute` - Execute trade (authenticated)
- ✅ `markets` - Fetch markets with filters

**Endpoint Base:** `https://avialhfeuczvcxmeoqqv.supabase.co/functions/v1/`

---

## 🔧 External Node.js Backend (TO DEPLOY SEPARATELY)

### Required for Production

#### 1. **BullMQ Workers** (Redis + Node)
Deploy these background jobs:

```typescript
// workers/candles.ts
import { Queue, Worker } from 'bullmq';

const candleQueue = new Queue('candles', { connection: REDIS_URL });

// Every 1 minute: Generate OHLC candles
new Worker('candles', async (job) => {
  // Fetch recent trades from Supabase
  // Calculate OHLC per market
  // Insert into candles table
});

// Schedule every 1m
setInterval(() => {
  candleQueue.add('generate-candles', {});
}, 60000);
```

```typescript
// workers/leaderboard.ts
import { Queue, Worker } from 'bullmq';

const leaderboardQueue = new Queue('leaderboard', { connection: REDIS_URL });

// Every 15 minutes: Recalculate leaderboard
new Worker('leaderboard', async (job) => {
  // Calculate PnL for all users
  // Rank by realized + unrealized PnL
  // Store in leaderboard_snapshots
});

setInterval(() => {
  leaderboardQueue.add('recalc-leaderboard', {});
}, 15 * 60000);
```

```typescript
// workers/expiry.ts
import { Queue, Worker } from 'bullmq';

// Every 5 minutes: Check market expiry
new Worker('expiry', async (job) => {
  const now = new Date();
  // SELECT * FROM markets WHERE status='open' AND ends_at < NOW()
  // Update to status='pending_resolution'
});
```

#### 2. **Fastify REST API** (Optional - for complex operations)

If you need REST endpoints beyond Edge Functions:

```typescript
// server.ts
import Fastify from 'fastify';
import { createClient } from '@supabase/supabase-js';

const fastify = Fastify();
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

// Heavy LMSR calculations
fastify.post('/api/advanced-quote', async (req, reply) => {
  // Complex multi-market quotes
  // Portfolio optimization
  // Risk calculations
});

// Admin operations
fastify.post('/api/admin/resolve-market', async (req, reply) => {
  // Resolve market
  // Settle all positions
  // Credit winners
});

fastify.listen({ port: 8080 });
```

#### 3. **WebSocket Server** (Socket.IO)

For real-time market updates:

```typescript
// ws-server.ts
import { Server } from 'socket.io';
import { createClient } from '@supabase/supabase-js';

const io = new Server(3001, {
  cors: { origin: 'https://predictplus.io' }
});

// Namespace: /markets
io.of('/markets').on('connection', (socket) => {
  socket.on('join_market', (marketId) => {
    socket.join(marketId);
  });
});

// Namespace: /portfolio (authenticated)
io.of('/portfolio').use(async (socket, next) => {
  // Verify JWT from socket.handshake.auth.token
  next();
});

// Emit on trade execution
io.of('/markets').to(marketId).emit('market:trade', {
  marketId, side, price, shares, ts: Date.now()
});
```

---

## 🔗 Integration Flow

### Frontend → Lovable Cloud
```typescript
// 1. Solana Auth
const { nonce, messageToSign } = await fetch(
  'https://avialhfeuczvcxmeoqqv.supabase.co/functions/v1/auth-nonce',
  { method: 'POST', body: JSON.stringify({ walletChain: 'solana', walletAddress }) }
);

// User signs in wallet
const signature = await wallet.signMessage(messageToSign);

// 2. Verify
const { accessToken, user } = await fetch(
  'https://avialhfeuczvcxmeoqqv.supabase.co/functions/v1/auth-verify',
  { method: 'POST', body: JSON.stringify({ walletAddress, signature, message: messageToSign }) }
);

// 3. Trade
const quote = await fetch(
  'https://avialhfeuczvcxmeoqqv.supabase.co/functions/v1/trade-quote',
  { method: 'POST', body: JSON.stringify({ marketId, side: 'BUY_YES', shares: 100 }) }
);

const result = await fetch(
  'https://avialhfeuczvcxmeoqqv.supabase.co/functions/v1/trade-execute',
  {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify({ marketId, side: 'BUY_YES', shares: 100, userId })
  }
);
```

### Frontend → External Node Backend
```typescript
// Connect to WebSocket
const socket = io('https://your-node-backend.com/markets');
socket.emit('join_market', { marketId: 'abc123' });
socket.on('market:trade', (data) => {
  console.log('New trade:', data);
});

// Advanced features
const advancedQuote = await fetch('https://your-node-backend.com/api/advanced-quote', {
  method: 'POST',
  body: JSON.stringify({ /* complex params */ })
});
```

---

## 🚀 Deployment Checklist

### Lovable Cloud (Done ✅)
- [x] Database schema deployed
- [x] Edge Functions deployed
- [x] RLS policies active

### External Node Backend (Your Responsibility)
- [ ] Deploy BullMQ workers to **Railway/Render/Fly.io**
- [ ] Set up Redis instance (Upstash, Railway, etc.)
- [ ] Deploy Fastify API (if needed)
- [ ] Deploy Socket.IO server
- [ ] Set environment variables:
  - `DATABASE_URL` (Supabase connection string)
  - `REDIS_URL`
  - `SUPABASE_URL`
  - `SUPABASE_SERVICE_KEY`
  - `JWT_SECRET`

---

## 📊 LMSR Implementation (Already in Edge Functions)

Binary LMSR with liquidity parameter `b`:

```typescript
// Cost function
C(q) = b * ln(e^(qYES/b) + e^(qNO/b))

// Price of YES
pYES = e^(qYES/b) / (e^(qYES/b) + e^(qNO/b))

// Buy cost
cost = C(qYES + Δ, qNO) - C(qYES, qNO)

// Sell refund
refund = C(qYES, qNO) - C(qYES - Δ, qNO)
```

✅ Implemented in `trade-quote` and `trade-execute` Edge Functions.

---

## 🔐 Security Notes

1. **JWT Secret**: Set `JWT_SECRET` environment variable
2. **Service Key**: Never expose `SUPABASE_SERVICE_ROLE_KEY` in frontend
3. **RLS**: Database has RLS enabled on all tables
4. **Rate Limiting**: Add in Node backend (not in Edge Functions yet)
5. **Signature Verification**: Done via `tweetnacl` in `auth-verify`

---

## 📝 Next Steps

1. **Seed Markets**: Insert initial markets into `markets` table
2. **Deploy Workers**: Set up BullMQ workers for candles/leaderboard
3. **Frontend Integration**: Update API calls to use Edge Function URLs
4. **Testing**: Test full auth → trade → settlement flow
5. **Monitoring**: Add logging to Edge Functions and workers

---

## 🤝 Hybrid Benefits

| Feature | Lovable Cloud | External Node |
|---------|---------------|---------------|
| Database | ✅ PostgreSQL | - |
| Auth (Solana) | ✅ Edge Functions | - |
| Trading | ✅ Edge Functions | - |
| Markets API | ✅ Edge Functions | - |
| BullMQ Workers | - | ✅ Required |
| WebSockets | - | ✅ Socket.IO |
| Heavy Compute | - | ✅ Fastify |
| Cron Jobs | - | ✅ BullMQ |

**Result**: Best of both worlds - instant deployment + advanced backend features.