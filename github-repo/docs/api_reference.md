# Auto402 API Reference

Complete API documentation for the Auto402 SDK.

## Table of Contents

- [Auto402 Class](#auto402-class)
- [Session Class](#session-class)
- [Types](#types)
- [Events](#events)

---

## Auto402 Class

Main class for interacting with the Auto402 payment system.

### Constructor

```typescript
constructor(config: Auto402Config)
```

**Parameters:**
- `config` (Auto402Config) - Configuration object

**Example:**
```typescript
const auto402 = new Auto402({
  network: 'mainnet-beta',
  apiKey: 'your-api-key',
  endpoint: 'https://api.auto402.com' // optional
});
```

### Methods

#### `createSession(options: SessionOptions): Promise<Session>`

Creates a new payment session.

**Parameters:**
- `options` (SessionOptions) - Session configuration

**Returns:** Promise<Session>

**Example:**
```typescript
const session = await auto402.createSession({
  contentType: 'chat',
  pricePerMessage: 0.0001,
  wallet: walletPublicKey,
  metadata: {
    sessionName: 'AI Chat',
    tags: ['demo']
  }
});
```

#### `getBalance(wallet: PublicKey): Promise<number>`

Gets the balance of a wallet in SOL.

**Parameters:**
- `wallet` (PublicKey) - Solana wallet public key

**Returns:** Promise<number> - Balance in SOL

**Example:**
```typescript
const balance = await auto402.getBalance(walletPublicKey);
console.log(`Balance: ${balance} SOL`);
```

#### `getTransactionHistory(wallet: PublicKey): Promise<Transaction[]>`

Gets transaction history for a wallet.

**Parameters:**
- `wallet` (PublicKey) - Solana wallet public key

**Returns:** Promise<Transaction[]> - Array of transactions

**Example:**
```typescript
const history = await auto402.getTransactionHistory(walletPublicKey);
history.forEach(tx => console.log(tx));
```

---

## Session Class

Manages individual payment sessions.

### Methods

#### `start(): Promise<void>`

Starts the payment session.

**Example:**
```typescript
await session.start();
```

#### `stop(): Promise<void>`

Stops the payment session and processes final payment.

**Example:**
```typescript
await session.stop();
```

#### `sendMessage(message: string): Promise<Response>`

Sends a message in a chat session.

**Parameters:**
- `message` (string) - Message content

**Returns:** Promise<Response> - AI response

**Example:**
```typescript
const response = await session.sendMessage('Hello AI!');
console.log(response.content);
```

#### `getCurrentCost(): number`

Gets the current cost of the session.

**Returns:** number - Cost in USD

**Example:**
```typescript
const cost = session.getCurrentCost();
console.log(`Current cost: $${cost}`);
```

#### `on(event: string, callback: Function): void`

Registers an event listener.

**Parameters:**
- `event` (string) - Event name
- `callback` (Function) - Event handler

**Example:**
```typescript
session.on('payment', (payment) => {
  console.log('Payment processed:', payment);
});

session.on('error', (error) => {
  console.error('Error:', error);
});
```

---

## Types

### Auto402Config

```typescript
interface Auto402Config {
  network: 'devnet' | 'mainnet-beta';
  apiKey: string;
  endpoint?: string;
}
```

### SessionOptions

```typescript
interface SessionOptions {
  contentType: 'chat' | 'video' | 'api';
  pricePerMessage?: number;
  pricePerSecond?: number;
  wallet: PublicKey;
  metadata?: Record<string, any>;
}
```

### Transaction

```typescript
interface Transaction {
  signature: string;
  timestamp: number;
  amount: number;
  status: 'pending' | 'confirmed' | 'failed';
}
```

### Response

```typescript
interface Response {
  content: string;
  cost: number;
  timestamp: number;
}
```

---

## Events

### payment

Emitted when a payment is processed.

```typescript
session.on('payment', (payment: Payment) => {
  console.log('Amount:', payment.amount);
  console.log('Status:', payment.status);
});
```

### error

Emitted when an error occurs.

```typescript
session.on('error', (error: Error) => {
  console.error('Error:', error.message);
});
```

### message

Emitted when a message is received (chat sessions).

```typescript
session.on('message', (message: Message) => {
  console.log('Message:', message.content);
});
```

---

## Error Handling

All methods can throw errors. Always wrap calls in try-catch blocks:

```typescript
try {
  const session = await auto402.createSession(options);
  await session.start();
} catch (error) {
  if (error.code === 'INSUFFICIENT_FUNDS') {
    console.error('Not enough SOL in wallet');
  } else {
    console.error('Error:', error.message);
  }
}
```

## Common Error Codes

- `INSUFFICIENT_FUNDS` - Not enough SOL in wallet
- `INVALID_WALLET` - Invalid wallet address
- `SESSION_EXPIRED` - Session has expired
- `NETWORK_ERROR` - Network connection error
- `UNAUTHORIZED` - Invalid API key

