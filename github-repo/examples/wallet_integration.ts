// Example: Solana wallet integration with Auto402

import { useWallet, useConnection } from '@solana/wallet-adapter-react';
import { PhantomWalletAdapter } from '@solana/wallet-adapter-wallets';
import { Auto402 } from '@auto402/sdk';
import { useEffect, useState } from 'react';

// Example 1: React Hook for Auto402
export function useAuto402() {
  const { publicKey, connected, wallet } = useWallet();
  const { connection } = useConnection();
  const [auto402, setAuto402] = useState<Auto402 | null>(null);
  const [balance, setBalance] = useState<number>(0);

  useEffect(() => {
    if (connected && publicKey) {
      const instance = new Auto402({
        network: 'mainnet-beta',
        apiKey: process.env.NEXT_PUBLIC_AUTO402_API_KEY!,
      });
      setAuto402(instance);

      // Get wallet balance
      connection.getBalance(publicKey).then((lamports) => {
        setBalance(lamports / 1e9); // Convert to SOL
      });
    } else {
      setAuto402(null);
      setBalance(0);
    }
  }, [connected, publicKey, connection]);

  return { auto402, balance, publicKey, connected };
}

// Example 2: Wallet connection component
export function WalletConnect() {
  const { connected, connect, disconnect, wallet, select, wallets } = useWallet();

  const connectPhantom = async () => {
    try {
      const phantom = wallets.find(w => w.adapter.name === 'Phantom');
      if (phantom) {
        select(phantom.adapter.name);
        await connect();
      } else {
        alert('Phantom wallet not found. Please install it from phantom.app');
        window.open('https://phantom.app/', '_blank');
      }
    } catch (error) {
      console.error('Failed to connect:', error);
    }
  };

  return (
    <div>
      {!connected ? (
        <button onClick={connectPhantom}>
          Connect Phantom Wallet
        </button>
      ) : (
        <button onClick={disconnect}>
          Disconnect
        </button>
      )}
    </div>
  );
}

// Example 3: Check wallet balance before session
export async function checkBalanceAndCreateSession(
  auto402: Auto402,
  publicKey: any,
  connection: any
) {
  // Get current balance
  const lamports = await connection.getBalance(publicKey);
  const solBalance = lamports / 1e9;

  // Estimate session cost (100 messages * $0.0001)
  const estimatedCost = 0.01; // $0.01 in USD
  const solPrice = 100; // Assume $100 per SOL (fetch from API in production)
  const requiredSol = estimatedCost / solPrice;

  if (solBalance < requiredSol) {
    throw new Error(
      `Insufficient balance. You have ${solBalance.toFixed(4)} SOL, ` +
      `but need at least ${requiredSol.toFixed(4)} SOL for this session.`
    );
  }

  // Create session
  const session = await auto402.createSession({
    contentType: 'chat',
    pricePerMessage: 0.0001,
    wallet: publicKey,
  });

  return session;
}

// Example 4: Transaction signing
export async function signTransaction(wallet: any, transaction: any) {
  try {
    const signed = await wallet.adapter.signTransaction(transaction);
    return signed;
  } catch (error: any) {
    if (error.code === 4001) {
      throw new Error('Transaction rejected by user');
    } else {
      throw error;
    }
  }
}

// Example 5: Multi-wallet support
export function WalletSelector() {
  const { select, wallets, wallet } = useWallet();

  return (
    <div>
      <h3>Select Wallet</h3>
      {wallets.map((w) => (
        <button
          key={w.adapter.name}
          onClick={() => select(w.adapter.name)}
          disabled={wallet?.adapter.name === w.adapter.name}
        >
          {w.adapter.icon && (
            <img src={w.adapter.icon} alt={w.adapter.name} width={20} />
          )}
          {w.adapter.name}
        </button>
      ))}
    </div>
  );
}

// Example 6: Wallet info display
export function WalletInfo() {
  const { publicKey } = useWallet();
  const { connection } = useConnection();
  const [balance, setBalance] = useState<number>(0);
  const [transactions, setTransactions] = useState<any[]>([]);

  useEffect(() => {
    if (!publicKey) return;

    // Get balance
    connection.getBalance(publicKey).then((lamports) => {
      setBalance(lamports / 1e9);
    });

    // Get recent transactions
    connection.getConfirmedSignaturesForAddress2(publicKey, { limit: 10 })
      .then(setTransactions);
  }, [publicKey, connection]);

  if (!publicKey) {
    return <div>Please connect your wallet</div>;
  }

  return (
    <div>
      <h3>Wallet Info</h3>
      <p>Address: {publicKey.toBase58().slice(0, 8)}...{publicKey.toBase58().slice(-8)}</p>
      <p>Balance: {balance.toFixed(4)} SOL</p>
      <p>Recent Transactions: {transactions.length}</p>
    </div>
  );
}

// Example 7: Auto-connect on page load
export function useAutoConnect() {
  const { connect, connected, wallet } = useWallet();

  useEffect(() => {
    if (!connected && wallet) {
      // Try to auto-connect if previously connected
      const previouslyConnected = localStorage.getItem('walletConnected');
      if (previouslyConnected === 'true') {
        connect().catch(() => {
          localStorage.removeItem('walletConnected');
        });
      }
    }
  }, [wallet, connected, connect]);

  useEffect(() => {
    // Save connection state
    if (connected) {
      localStorage.setItem('walletConnected', 'true');
    } else {
      localStorage.removeItem('walletConnected');
    }
  }, [connected]);
}

