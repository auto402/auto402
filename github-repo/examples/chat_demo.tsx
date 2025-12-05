// Complete Auto402 Chat Demo Example

import React, { useState, useEffect, useRef } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { Auto402 } from '@auto402/sdk';

// Initialize Auto402
const auto402 = new Auto402({
  network: 'mainnet-beta',
  apiKey: process.env.NEXT_PUBLIC_AUTO402_API_KEY!,
});

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export default function ChatDemo() {
  const { publicKey, connected } = useWallet();
  const [session, setSession] = useState<any>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [cost, setCost] = useState(0);
  const [messageCount, setMessageCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Start chat session
  const startSession = async () => {
    if (!connected || !publicKey) {
      setError('Please connect your wallet first');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const newSession = await auto402.createSession({
        contentType: 'chat',
        pricePerMessage: 0.0001,
        wallet: publicKey,
        metadata: {
          sessionName: 'Chat Demo',
          timestamp: Date.now()
        }
      });

      await newSession.start();

      // Listen for payment events
      newSession.on('payment', (payment: any) => {
        console.log('Payment processed:', payment);
      });

      // Listen for errors
      newSession.on('error', (err: any) => {
        console.error('Session error:', err);
        if (err.code === 'INSUFFICIENT_FUNDS') {
          setError('Insufficient SOL in wallet. Please add funds.');
        } else {
          setError(err.message);
        }
      });

      setSession(newSession);
      setMessages([{
        role: 'assistant',
        content: '👋 Hello! I\'m your AI assistant. Each message costs $0.0001. Ask me anything!',
        timestamp: Date.now()
      }]);
      
    } catch (err: any) {
      setError('Failed to start session: ' + err.message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Send message
  const sendMessage = async () => {
    if (!session || !input.trim() || loading) return;

    const userMessage = input.trim();
    setInput('');
    setLoading(true);
    setError('');

    // Add user message immediately
    setMessages(prev => [...prev, {
      role: 'user',
      content: userMessage,
      timestamp: Date.now()
    }]);

    try {
      // Send to AI
      const response = await session.sendMessage(userMessage);

      // Add AI response
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: response.content,
        timestamp: Date.now()
      }]);

      // Update stats
      setCost(session.getCurrentCost());
      setMessageCount(prev => prev + 1);

    } catch (err: any) {
      console.error('Error sending message:', err);
      setError('Failed to send message: ' + err.message);
      
      // Remove the user message on error
      setMessages(prev => prev.slice(0, -1));
    } finally {
      setLoading(false);
    }
  };

  // Stop session
  const stopSession = async () => {
    if (!session) return;

    try {
      setLoading(true);
      await session.stop();
      setSession(null);
    } catch (err: any) {
      console.error('Error stopping session:', err);
    } finally {
      setLoading(false);
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (session) {
        session.stop().catch(console.error);
      }
    };
  }, [session]);

  return (
    <div className="chat-demo">
      <div className="header">
        <h1>Auto402 Chat Demo</h1>
        <WalletMultiButton />
      </div>

      {!session ? (
        <div className="start-screen">
          <h2>Pay-Per-Use AI Chat</h2>
          <p>Connect your wallet and start chatting for just $0.0001 per message</p>
          {connected ? (
            <button 
              onClick={startSession} 
              disabled={loading}
              className="start-button"
            >
              {loading ? 'Starting...' : 'Start Chat Session'}
            </button>
          ) : (
            <p className="connect-prompt">Please connect your wallet above</p>
          )}
          {error && <div className="error">{error}</div>}
        </div>
      ) : (
        <div className="chat-container">
          <div className="chat-header">
            <div className="session-info">
              <span className="status online">● Online</span>
              <span className="cost">Total: ${cost.toFixed(4)}</span>
              <span className="count">{messageCount} messages</span>
            </div>
            <button onClick={stopSession} className="stop-button">
              End Session
            </button>
          </div>

          <div className="messages">
            {messages.map((msg, i) => (
              <div key={i} className={`message ${msg.role}`}>
                <div className="message-content">
                  {msg.content}
                </div>
                <div className="message-time">
                  {new Date(msg.timestamp).toLocaleTimeString()}
                </div>
              </div>
            ))}
            {loading && (
              <div className="message assistant">
                <div className="message-content typing">
                  <span></span><span></span><span></span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {error && <div className="error">{error}</div>}

          <div className="input-area">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
              placeholder="Type your message..."
              disabled={loading}
              className="message-input"
            />
            <button 
              onClick={sendMessage} 
              disabled={loading || !input.trim()}
              className="send-button"
            >
              Send
            </button>
          </div>

          <div className="pricing-info">
            💰 Rate: $0.0001 per message | 📊 Your total: ${cost.toFixed(4)}
          </div>
        </div>
      )}

      <style jsx>{`
        .chat-demo {
          max-width: 800px;
          margin: 0 auto;
          padding: 20px;
        }

        .header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 30px;
        }

        .start-screen {
          text-align: center;
          padding: 60px 20px;
        }

        .start-button {
          background: #a855f7;
          color: white;
          border: none;
          padding: 15px 30px;
          border-radius: 8px;
          font-size: 16px;
          cursor: pointer;
          margin-top: 20px;
        }

        .start-button:hover {
          background: #9333ea;
        }

        .start-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .chat-container {
          border: 1px solid #ddd;
          border-radius: 12px;
          overflow: hidden;
        }

        .chat-header {
          background: #f5f5f5;
          padding: 15px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .session-info {
          display: flex;
          gap: 20px;
        }

        .status.online {
          color: #10b981;
        }

        .messages {
          height: 500px;
          overflow-y: auto;
          padding: 20px;
          background: white;
        }

        .message {
          margin-bottom: 15px;
          display: flex;
          flex-direction: column;
        }

        .message.user {
          align-items: flex-end;
        }

        .message.assistant {
          align-items: flex-start;
        }

        .message-content {
          max-width: 70%;
          padding: 12px 16px;
          border-radius: 12px;
        }

        .message.user .message-content {
          background: #a855f7;
          color: white;
        }

        .message.assistant .message-content {
          background: #f3f4f6;
          color: #1f2937;
        }

        .message-time {
          font-size: 12px;
          color: #9ca3af;
          margin-top: 4px;
        }

        .typing {
          display: flex;
          gap: 4px;
        }

        .typing span {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #9ca3af;
          animation: typing 1.4s infinite;
        }

        .typing span:nth-child(2) {
          animation-delay: 0.2s;
        }

        .typing span:nth-child(3) {
          animation-delay: 0.4s;
        }

        @keyframes typing {
          0%, 100% { opacity: 0.3; }
          50% { opacity: 1; }
        }

        .input-area {
          display: flex;
          padding: 15px;
          gap: 10px;
          background: #f9fafb;
        }

        .message-input {
          flex: 1;
          padding: 12px;
          border: 1px solid #d1d5db;
          border-radius: 8px;
          font-size: 14px;
        }

        .send-button {
          background: #a855f7;
          color: white;
          border: none;
          padding: 12px 24px;
          border-radius: 8px;
          cursor: pointer;
        }

        .send-button:hover {
          background: #9333ea;
        }

        .send-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .pricing-info {
          text-align: center;
          padding: 10px;
          background: #fffbeb;
          border-top: 1px solid #fde68a;
          font-size: 14px;
        }

        .error {
          background: #fee2e2;
          color: #dc2626;
          padding: 12px;
          border-radius: 8px;
          margin: 10px 0;
        }

        .stop-button {
          background: #ef4444;
          color: white;
          border: none;
          padding: 8px 16px;
          border-radius: 6px;
          cursor: pointer;
        }

        .stop-button:hover {
          background: #dc2626;
        }
      `}</style>
    </div>
  );
}

