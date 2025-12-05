# Auto402 Integration Guide

Step-by-step guide to integrate Auto402 into your application.

## Prerequisites

- Node.js 16+ or React 18+
- Solana wallet (Phantom, Solflare, or Slope)
- Basic understanding of React and TypeScript

## Installation

```bash
npm install @solana/web3.js @solana/wallet-adapter-react @auto402/sdk
```

## Step 1: Wallet Setup

First, set up Solana wallet integration:

```tsx
import { WalletAdapterNetwork } from '@solana/wallet-adapter-base';
import { ConnectionProvider, WalletProvider } from '@solana/wallet-adapter-react';
import { PhantomWalletAdapter } from '@solana/wallet-adapter-wallets';
import { clusterApiUrl } from '@solana/web3.js';

function App() {
  const network = WalletAdapterNetwork.Mainnet;
  const endpoint = clusterApiUrl(network);
  const wallets = [new PhantomWalletAdapter()];

  return (
    <ConnectionProvider endpoint={endpoint}>
      <WalletProvider wallets={wallets} autoConnect>
        <YourApp />
      </WalletProvider>
    </ConnectionProvider>
  );
}
```

## Step 2: Initialize Auto402

Create an Auto402 instance:

```typescript
import { Auto402 } from '@auto402/sdk';

const auto402 = new Auto402({
  network: 'mainnet-beta',
  apiKey: process.env.NEXT_PUBLIC_AUTO402_API_KEY,
});
```

## Step 3: Create a Payment Session

```typescript
import { useWallet } from '@solana/wallet-adapter-react';

function ChatComponent() {
  const { publicKey } = useWallet();
  const [session, setSession] = useState(null);

  const startSession = async () => {
    if (!publicKey) {
      alert('Please connect your wallet first');
      return;
    }

    const newSession = await auto402.createSession({
      contentType: 'chat',
      pricePerMessage: 0.0001,
      wallet: publicKey,
      metadata: {
        userId: 'user123',
        sessionName: 'Chat Session'
      }
    });

    await newSession.start();
    setSession(newSession);
  };

  return (
    <div>
      <button onClick={startSession}>Start Chat</button>
    </div>
  );
}
```

## Step 4: Handle Messages

```typescript
const [messages, setMessages] = useState([]);
const [cost, setCost] = useState(0);

const sendMessage = async (text) => {
  if (!session) return;

  try {
    // Send message to AI
    const response = await session.sendMessage(text);

    // Update messages
    setMessages([
      ...messages,
      { role: 'user', content: text },
      { role: 'assistant', content: response.content }
    ]);

    // Update cost
    setCost(session.getCurrentCost());

  } catch (error) {
    console.error('Error sending message:', error);
    alert('Failed to send message: ' + error.message);
  }
};
```

## Step 5: Monitor Session Events

```typescript
useEffect(() => {
  if (!session) return;

  // Listen for payment events
  session.on('payment', (payment) => {
    console.log('Payment processed:', payment.amount);
  });

  // Listen for errors
  session.on('error', (error) => {
    if (error.code === 'INSUFFICIENT_FUNDS') {
      alert('Please add more SOL to your wallet');
    }
  });

  // Cleanup
  return () => {
    session.stop();
  };
}, [session]);
```

## Step 6: Display Cost Information

```tsx
function CostDisplay() {
  return (
    <div className="cost-info">
      <p>Messages Sent: {messages.length / 2}</p>
      <p>Total Cost: ${cost.toFixed(4)}</p>
      <p>Rate: $0.0001 per message</p>
    </div>
  );
}
```

## Complete Example

```tsx
import React, { useState, useEffect } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { Auto402 } from '@auto402/sdk';

const auto402 = new Auto402({
  network: 'mainnet-beta',
  apiKey: process.env.NEXT_PUBLIC_AUTO402_API_KEY,
});

export default function ChatApp() {
  const { publicKey, connected } = useWallet();
  const [session, setSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [cost, setCost] = useState(0);
  const [loading, setLoading] = useState(false);

  // Start session
  const startSession = async () => {
    if (!connected || !publicKey) {
      alert('Please connect your wallet');
      return;
    }

    try {
      const newSession = await auto402.createSession({
        contentType: 'chat',
        pricePerMessage: 0.0001,
        wallet: publicKey,
      });

      await newSession.start();

      // Listen for events
      newSession.on('payment', (payment) => {
        console.log('Payment:', payment);
      });

      newSession.on('error', (error) => {
        alert('Error: ' + error.message);
      });

      setSession(newSession);
    } catch (error) {
      alert('Failed to start session: ' + error.message);
    }
  };

  // Send message
  const sendMessage = async () => {
    if (!session || !input.trim()) return;

    setLoading(true);
    try {
      const response = await session.sendMessage(input);

      setMessages([
        ...messages,
        { role: 'user', content: input },
        { role: 'assistant', content: response.content }
      ]);

      setCost(session.getCurrentCost());
      setInput('');
    } catch (error) {
      alert('Failed to send: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (session) session.stop();
    };
  }, [session]);

  return (
    <div className="chat-app">
      {!session ? (
        <button onClick={startSession}>Start Chat Session</button>
      ) : (
        <>
          <div className="messages">
            {messages.map((msg, i) => (
              <div key={i} className={msg.role}>
                {msg.content}
              </div>
            ))}
          </div>

          <div className="cost-info">
            <p>Total Cost: ${cost.toFixed(4)}</p>
          </div>

          <div className="input-area">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
              placeholder="Type a message..."
              disabled={loading}
            />
            <button onClick={sendMessage} disabled={loading}>
              Send
            </button>
          </div>
        </>
      )}
    </div>
  );
}
```

## Best Practices

### 1. Handle Wallet Connection

Always check if the wallet is connected before creating sessions:

```typescript
if (!connected || !publicKey) {
  return <WalletConnectButton />;
}
```

### 2. Session Management

Stop sessions when the component unmounts:

```typescript
useEffect(() => {
  return () => {
    if (session) {
      session.stop();
    }
  };
}, [session]);
```

### 3. Error Handling

Handle all possible errors:

```typescript
try {
  await session.sendMessage(text);
} catch (error) {
  if (error.code === 'INSUFFICIENT_FUNDS') {
    alert('Not enough SOL in wallet');
  } else if (error.code === 'SESSION_EXPIRED') {
    alert('Session expired. Please start a new one');
  } else {
    alert('Error: ' + error.message);
  }
}
```

### 4. Cost Transparency

Always show users the cost:

```tsx
<div className="pricing">
  <p>💰 Rate: $0.0001 per message</p>
  <p>📊 Total: ${cost.toFixed(4)}</p>
</div>
```

### 5. Network Selection

Use testnet for development:

```typescript
const auto402 = new Auto402({
  network: process.env.NODE_ENV === 'production' 
    ? 'mainnet-beta' 
    : 'devnet',
  apiKey: process.env.NEXT_PUBLIC_AUTO402_API_KEY,
});
```

## Troubleshooting

### Wallet Not Connecting

- Make sure the wallet extension is installed
- Check if the wallet is unlocked
- Try refreshing the page

### Payment Failures

- Verify the wallet has enough SOL
- Check network congestion
- Ensure the transaction isn't expired

### Session Errors

- Check if the API key is valid
- Verify the network configuration
- Look at console logs for details

## Next Steps

- Explore the [API Reference](./api_reference.md)
- Check out the [Examples](../examples/)
- Read about the [HTTP 402 Protocol](./http402_protocol.md)

