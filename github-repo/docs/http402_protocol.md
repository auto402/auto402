# HTTP 402 Protocol Implementation

Auto402's implementation of the HTTP 402 Payment Required status code.

## What is HTTP 402?

The HTTP 402 Payment Required status code was originally reserved for future use in digital cash or micropayment systems. Auto402 implements this protocol to enable true pay-per-use AI services.

## Protocol Flow

### 1. Client Requests Resource

```http
GET /api/chat/message HTTP/1.1
Host: api.auto402.com
Authorization: Bearer {wallet_signature}
```

### 2. Server Responds with 402

If payment is required, the server responds with a 402 status code:

```http
HTTP/1.1 402 Payment Required
Content-Type: application/json
X-Payment-Required: true
X-Price: 0.0001
X-Payment-Address: SoLaNaWaLLeTaDdReSs...

{
  "error": "Payment required",
  "price": 0.0001,
  "currency": "USD",
  "paymentAddress": "SoLaNaWaLLeTaDdReSs...",
  "resource": "/api/chat/message",
  "expires": 1704067200
}
```

### 3. Client Authorizes Payment

Client creates and signs a Solana transaction:

```typescript
const transaction = new Transaction().add(
  SystemProgram.transfer({
    fromPubkey: wallet.publicKey,
    toPubkey: new PublicKey(paymentAddress),
    lamports: priceInLamports,
  })
);

const signature = await wallet.signTransaction(transaction);
await connection.sendTransaction(signature);
```

### 4. Client Retries Request with Payment Proof

```http
GET /api/chat/message HTTP/1.1
Host: api.auto402.com
Authorization: Bearer {wallet_signature}
X-Payment-Signature: {transaction_signature}
```

### 5. Server Verifies and Provides Access

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "content": "AI response here",
  "cost": 0.0001,
  "balance": 0.9999
}
```

## Auto402 Implementation

Auto402 handles all of this automatically through the SDK:

```typescript
// All payment logic is handled internally
const session = await auto402.createSession({
  contentType: 'chat',
  pricePerMessage: 0.0001,
  wallet: walletPublicKey,
});

// This triggers the 402 flow automatically
const response = await session.sendMessage('Hello!');
```

## Payment Verification

The server verifies payments by:

1. Checking the transaction signature exists on Solana
2. Verifying the amount matches the required price
3. Confirming the destination address is correct
4. Ensuring the transaction is confirmed (not pending)
5. Checking the transaction hasn't been used before (no replay attacks)

## Security Features

### Rate Limiting

Requests are rate-limited per wallet:

```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1704067200
```

### Signature Verification

All requests must be signed by the wallet:

```typescript
const message = new TextEncoder().encode(requestData);
const signature = await wallet.signMessage(message);
```

### Transaction Expiry

Payment transactions expire after 60 seconds:

```json
{
  "expires": 1704067200,
  "expiresIn": 60
}
```

## Error Codes

| Status Code | Meaning |
|------------|---------|
| 402 | Payment Required |
| 400 | Invalid payment signature |
| 402 | Insufficient payment amount |
| 410 | Payment expired |
| 429 | Too many requests |
| 503 | Payment verification failed |

## Example: Full Flow

```typescript
import { Auto402 } from '@auto402/sdk';

const auto402 = new Auto402({
  network: 'mainnet-beta',
  apiKey: 'your-api-key'
});

try {
  // Create session (initiates 402 flow)
  const session = await auto402.createSession({
    contentType: 'chat',
    pricePerMessage: 0.0001,
    wallet: walletPublicKey
  });

  // Start session (authorizes initial payment)
  await session.start();

  // Send message (triggers automatic payment)
  const response = await session.sendMessage('Hello AI!');
  
  console.log('Response:', response.content);
  console.log('Cost:', response.cost);

  // Stop session (final settlement)
  await session.stop();

} catch (error) {
  if (error.statusCode === 402) {
    console.error('Payment required but wallet has insufficient funds');
  } else {
    console.error('Error:', error);
  }
}
```

## Benefits of HTTP 402

1. **Standards-based**: Uses existing HTTP protocol
2. **Transparent**: Clear pricing in every response
3. **Automatic**: SDK handles all payment logic
4. **Secure**: Cryptographic signatures prevent fraud
5. **Fair**: Pay exactly for what you use

## Future Enhancements

- Support for multiple payment currencies
- Streaming micropayments (pay-per-byte)
- Batch payment optimization
- Lightning Network integration
- Cross-chain payment support

