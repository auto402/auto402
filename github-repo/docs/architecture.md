# Auto402 Architecture

Technical architecture overview of the Auto402 payment system.

## System Overview

```
┌─────────────┐         ┌──────────────┐         ┌─────────────┐
│   Client    │────────▶│  Auto402 SDK │────────▶│  API Server │
│  (Browser)  │◀────────│              │◀────────│             │
└─────────────┘         └──────────────┘         └─────────────┘
       │                        │                        │
       │                        │                        │
       ▼                        ▼                        ▼
┌─────────────┐         ┌──────────────┐         ┌─────────────┐
│   Solana    │         │   Payment    │         │     AI      │
│   Wallet    │         │   Manager    │         │   Service   │
└─────────────┘         └──────────────┘         └─────────────┘
```

## Components

### 1. Client Application

The user-facing application that integrates Auto402.

**Responsibilities:**
- Wallet connection management
- UI/UX for chat or content
- Cost display and tracking
- Session lifecycle management

**Technologies:**
- React / Next.js
- Solana Wallet Adapter
- Auto402 SDK

### 2. Auto402 SDK

The client-side SDK that handles payment logic.

**Responsibilities:**
- Session creation and management
- Payment transaction signing
- HTTP 402 protocol implementation
- Event emission and handling
- Cost calculation

**Core Classes:**
- `Auto402` - Main SDK class
- `Session` - Payment session manager
- `PaymentManager` - Transaction handler

### 3. API Server

Backend service that processes requests and verifies payments.

**Responsibilities:**
- HTTP 402 response generation
- Payment verification on Solana
- AI service integration
- Rate limiting and security
- Transaction logging

**Stack:**
- Node.js / Express
- Solana Web3.js
- Redis (for session storage)
- PostgreSQL (for transaction logs)

### 4. Solana Blockchain

Decentralized payment rail.

**Responsibilities:**
- Transaction processing
- Payment verification
- Balance management
- Transaction history

**Network:**
- Mainnet for production
- Devnet for testing

### 5. AI Service

The underlying AI model service.

**Responsibilities:**
- Natural language processing
- Response generation
- Context management

**Models:**
- GPT-4
- Claude
- Custom models

## Data Flow

### Session Creation

```
1. Client → SDK: createSession(options)
2. SDK → API: POST /sessions
3. API → DB: Store session metadata
4. API → SDK: Return session ID
5. SDK → Client: Return Session object
```

### Message Flow

```
1. Client → SDK: session.sendMessage(text)
2. SDK → API: POST /chat (no payment)
3. API → SDK: 402 Payment Required + price
4. SDK → Wallet: Request transaction signature
5. Wallet → User: Confirm payment
6. User → Wallet: Approve
7. Wallet → SDK: Signed transaction
8. SDK → Solana: Submit transaction
9. Solana → SDK: Transaction signature
10. SDK → API: POST /chat (with signature)
11. API → Solana: Verify transaction
12. Solana → API: Confirmation
13. API → AI: Process message
14. AI → API: Response
15. API → SDK: AI response + cost
16. SDK → Client: Display response
```

## Payment Verification

### Server-Side Verification Flow

```typescript
async function verifyPayment(signature: string, expectedAmount: number) {
  // 1. Fetch transaction from Solana
  const tx = await connection.getTransaction(signature);
  
  // 2. Verify transaction exists
  if (!tx) throw new Error('Transaction not found');
  
  // 3. Verify transaction is confirmed
  if (!tx.meta.err) throw new Error('Transaction failed');
  
  // 4. Verify amount
  const amount = tx.meta.postBalances[1] - tx.meta.preBalances[1];
  if (amount < expectedAmount) throw new Error('Insufficient payment');
  
  // 5. Verify destination address
  const destination = tx.transaction.message.accountKeys[1];
  if (destination !== PAYMENT_ADDRESS) throw new Error('Invalid destination');
  
  // 6. Verify not used before (prevent replay)
  const used = await redis.get(`tx:${signature}`);
  if (used) throw new Error('Transaction already used');
  
  // 7. Mark as used
  await redis.set(`tx:${signature}`, 'used', 'EX', 86400);
  
  return true;
}
```

## Security Architecture

### Authentication

```
Client Signature → Wallet Signs Message → Server Verifies Signature
```

### Rate Limiting

```typescript
// Per wallet address
const limit = {
  requests: 100,
  window: 60 * 1000, // 1 minute
  cost: 1000 // max $1 per minute
};
```

### Transaction Security

- All transactions signed by wallet
- Server-side verification on Solana
- Replay attack prevention
- Amount verification
- Destination verification

## Scalability

### Horizontal Scaling

```
Load Balancer
    │
    ├─── API Server 1
    ├─── API Server 2
    └─── API Server N
         │
         └─── Shared Redis + Database
```

### Caching Strategy

```typescript
// Session cache (Redis)
session:${sessionId} = {
  wallet: PublicKey,
  cost: number,
  messageCount: number,
  createdAt: timestamp
}

// Transaction cache (Redis)
tx:${signature} = 'used'  // 24h TTL
```

### Database Schema

```sql
-- Sessions table
CREATE TABLE sessions (
  id UUID PRIMARY KEY,
  wallet_address VARCHAR(44),
  created_at TIMESTAMP,
  ended_at TIMESTAMP,
  total_cost DECIMAL(10, 4),
  message_count INTEGER
);

-- Transactions table
CREATE TABLE transactions (
  signature VARCHAR(88) PRIMARY KEY,
  session_id UUID REFERENCES sessions(id),
  amount DECIMAL(10, 9),
  status VARCHAR(20),
  created_at TIMESTAMP
);

-- Messages table
CREATE TABLE messages (
  id UUID PRIMARY KEY,
  session_id UUID REFERENCES sessions(id),
  role VARCHAR(10),
  content TEXT,
  cost DECIMAL(10, 4),
  created_at TIMESTAMP
);
```

## Monitoring

### Metrics

- Request rate (req/s)
- Payment success rate (%)
- Average response time (ms)
- Cost per request ($)
- Active sessions (#)
- Solana confirmation time (s)

### Alerts

- High error rate (>5%)
- Slow responses (>2s)
- Payment failures (>10%)
- Low Solana balance

### Logging

```typescript
logger.info('session.created', {
  sessionId,
  wallet,
  pricePerMessage
});

logger.info('payment.verified', {
  signature,
  amount,
  wallet,
  sessionId
});

logger.error('payment.failed', {
  signature,
  error: error.message,
  wallet
});
```

## Future Enhancements

### Phase 1 (Current)
- ✅ HTTP 402 protocol
- ✅ Phantom wallet support
- ✅ Chat sessions
- ✅ Real-time cost tracking

### Phase 2 (Next)
- 🔄 Video streaming support
- 🔄 API rate limiting per token
- 🔄 Multi-currency support
- 🔄 Batch payments

### Phase 3 (Future)
- 📋 Cross-chain payments
- 📋 Lightning Network integration
- 📋 Streaming micropayments
- 📋 Anonymous payments

