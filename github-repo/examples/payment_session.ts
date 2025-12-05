// Example: Creating and managing payment sessions

import { Auto402 } from '@auto402/sdk';
import { PublicKey } from '@solana/web3.js';

// Initialize Auto402
const auto402 = new Auto402({
  network: 'mainnet-beta',
  apiKey: process.env.AUTO402_API_KEY!,
});

// Example 1: Basic chat session
async function basicChatSession(walletPublicKey: PublicKey) {
  console.log('Creating chat session...');

  const session = await auto402.createSession({
    contentType: 'chat',
    pricePerMessage: 0.0001,
    wallet: walletPublicKey,
  });

  await session.start();
  console.log('Session started');

  const response = await session.sendMessage('Hello, AI!');
  console.log('AI Response:', response.content);
  console.log('Cost:', response.cost);

  await session.stop();
  console.log('Session ended');
}

// Example 2: Session with event listeners
async function sessionWithEvents(walletPublicKey: PublicKey) {
  const session = await auto402.createSession({
    contentType: 'chat',
    pricePerMessage: 0.0001,
    wallet: walletPublicKey,
  });

  // Listen for payment events
  session.on('payment', (payment) => {
    console.log('✅ Payment processed:', {
      amount: payment.amount,
      signature: payment.signature,
      timestamp: payment.timestamp,
    });
  });

  // Listen for errors
  session.on('error', (error) => {
    console.error('❌ Error:', error.message);
    if (error.code === 'INSUFFICIENT_FUNDS') {
      console.log('Please add more SOL to your wallet');
    }
  });

  // Listen for messages
  session.on('message', (message) => {
    console.log('📩 New message:', message.content);
  });

  await session.start();

  // Send multiple messages
  const messages = ['Hello', 'How are you?', 'Tell me a joke'];
  
  for (const text of messages) {
    const response = await session.sendMessage(text);
    console.log(`You: ${text}`);
    console.log(`AI: ${response.content}`);
    console.log(`Cost so far: $${session.getCurrentCost()}`);
  }

  await session.stop();
}

// Example 3: Session with metadata
async function sessionWithMetadata(walletPublicKey: PublicKey) {
  const session = await auto402.createSession({
    contentType: 'chat',
    pricePerMessage: 0.0001,
    wallet: walletPublicKey,
    metadata: {
      userId: 'user_12345',
      sessionName: 'Customer Support Chat',
      department: 'technical',
      priority: 'high',
      tags: ['support', 'technical', 'urgent'],
    },
  });

  await session.start();
  
  // Your chat logic here
  
  await session.stop();
}

// Example 4: Error handling
async function sessionWithErrorHandling(walletPublicKey: PublicKey) {
  try {
    const session = await auto402.createSession({
      contentType: 'chat',
      pricePerMessage: 0.0001,
      wallet: walletPublicKey,
    });

    await session.start();

    try {
      const response = await session.sendMessage('Hello!');
      console.log(response.content);
    } catch (messageError: any) {
      if (messageError.code === 'INSUFFICIENT_FUNDS') {
        console.error('Not enough SOL. Please add funds.');
      } else if (messageError.code === 'NETWORK_ERROR') {
        console.error('Network error. Please try again.');
      } else {
        console.error('Message error:', messageError.message);
      }
    }

    await session.stop();
    
  } catch (sessionError: any) {
    if (sessionError.code === 'INVALID_WALLET') {
      console.error('Invalid wallet address');
    } else if (sessionError.code === 'UNAUTHORIZED') {
      console.error('Invalid API key');
    } else {
      console.error('Session error:', sessionError.message);
    }
  }
}

// Example 5: Cost tracking
async function sessionWithCostTracking(walletPublicKey: PublicKey) {
  const session = await auto402.createSession({
    contentType: 'chat',
    pricePerMessage: 0.0001,
    wallet: walletPublicKey,
  });

  await session.start();

  // Track costs
  let totalCost = 0;
  let messageCount = 0;

  session.on('payment', (payment) => {
    totalCost += payment.amount;
    messageCount++;
    console.log(`Message ${messageCount}: $${payment.amount}`);
    console.log(`Total so far: $${totalCost.toFixed(4)}`);
  });

  // Send messages
  await session.sendMessage('Message 1');
  await session.sendMessage('Message 2');
  await session.sendMessage('Message 3');

  // Get current cost from session
  const sessionCost = session.getCurrentCost();
  console.log(`Session cost: $${sessionCost}`);

  await session.stop();
}

// Example 6: Session timeout handling
async function sessionWithTimeout(walletPublicKey: PublicKey) {
  const session = await auto402.createSession({
    contentType: 'chat',
    pricePerMessage: 0.0001,
    wallet: walletPublicKey,
  });

  await session.start();

  // Set a timeout to auto-stop the session
  const timeoutMs = 5 * 60 * 1000; // 5 minutes
  const timeout = setTimeout(async () => {
    console.log('Session timeout reached, stopping...');
    await session.stop();
  }, timeoutMs);

  // Your chat logic here
  await session.sendMessage('Hello!');

  // Clear timeout if stopped manually
  clearTimeout(timeout);
  await session.stop();
}

// Export examples
export {
  basicChatSession,
  sessionWithEvents,
  sessionWithMetadata,
  sessionWithErrorHandling,
  sessionWithCostTracking,
  sessionWithTimeout,
};

