# Auto402 – Solana HTTP 402 Micropayment System

Auto402 provides a new pay-per-use AI monetization system using Solana blockchain. It enables developers to add micropayments into any AI application, charging users based on real-time use.

Auto402 implementss a complete HTTP 402 Payment Required flow, wallet-based authorization, and automatic payment session management.

## ⚡ Quick Start

### 1. Install Dependencies

```bash
npm install @solana/web3.js @solana/wallet-adapter-react
npm install @auto402/sdk
```

### 2. Initialize Auto402

```typescript
import { Auto402 } from '@auto402/sdk';

const auto402 = new Auto402({
  network: 'devnet', // or 'mainnet-beta'
  apiKey: 'your-api-key',
});
```

### 3. Create a Session

```typescript
const session = await auto402.createSession({
  contentType: 'chat',
  pricePerMessage: 0.0001,
  wallet: walletPublicKey,
});

await session.start();
await session.sendMessage('Hello AI!');
await session.stop();
```


## Features

- **Micropayments**: Pay only $0.0001 per AI interaction
- **Solana Integration**: Fast, cheap transactions on Solana blockchain
- **Wallet Support**: Phantom, Solflare, and Slope wallets
- **Real-time Tracking**: Monitor usage and costs in real-time
- **Easy Integration**: Simple SDK for any application
- **HTTP 402 Protocol**: Native implementation of payment required status

## Documentation

- [API Reference](./docs/api_reference.md) - Complete API documentation
- [Architecture](./docs/architecture.md) - System architecture overview
- [HTTP 402 Protocol](./docs/http402_protocol.md) - Protocol implementation details
- [Integration Guide](./docs/integration_guide.md) - Step-by-step integration

## Examples

Check out the `/examples` folder for complete working examples:

- **Chat Demo** - Full chat application with AI
- **Payment Session** - How to manage payment sessions
- **Wallet Integration** - Connect and manage Solana wallets

## Development

```bash
# Clone the repository
git clone https://github.com/auto402/auto402-sdk.git

# Install dependencies
npm install

# Run tests
npm test

# Build SDK
npm run build
```

## License

MIT License - see LICENSE file for details

## 🔗 Links

- [Website](https://auto402.com)
- [Twitter](https://twitter.com/auto402)
- [Documentation](https://auto402.com/#docs)

## 🤝 Contributing

Contributions are welcome! Please read our contributing guidelines before submitting PRs.

---

Built with ❤️ for the future of AI micropayments

