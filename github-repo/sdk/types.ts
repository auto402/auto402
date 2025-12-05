// TypeScript Type Definitions for Auto402 SDK

import { PublicKey } from '@solana/web3.js';

/**
 * Configuration for Auto402 instance
 */
export interface Auto402Config {
  /** Solana network to use */
  network: 'devnet' | 'mainnet-beta';
  /** Your Auto402 API key */
  apiKey: string;
  /** Optional custom endpoint */
  endpoint?: string;
}

/**
 * Options for creating a payment session
 */
export interface SessionOptions {
  /** Type of content being accessed */
  contentType: 'chat' | 'video' | 'api';
  /** Price per message (for chat) */
  pricePerMessage?: number;
  /** Price per second (for video) */
  pricePerSecond?: number;
  /** User's Solana wallet public key */
  wallet: PublicKey;
  /** Optional metadata for the session */
  metadata?: Record<string, any>;
}

/**
 * Solana transaction details
 */
export interface Transaction {
  /** Transaction signature */
  signature: string;
  /** Timestamp of transaction */
  timestamp: number;
  /** Amount in SOL */
  amount: number;
  /** Transaction status */
  status: 'pending' | 'confirmed' | 'failed';
  /** Optional error message */
  error?: string;
}

/**
 * Payment event data
 */
export interface Payment {
  /** Payment amount in USD */
  amount: number;
  /** Solana transaction signature */
  signature: string;
  /** Timestamp */
  timestamp: number;
  /** Payment status */
  status: 'processing' | 'confirmed' | 'failed';
}

/**
 * Message in a chat session
 */
export interface Message {
  /** Message role */
  role: 'user' | 'assistant' | 'system';
  /** Message content */
  content: string;
  /** Timestamp */
  timestamp: number;
  /** Cost of this message */
  cost?: number;
}

/**
 * Response from AI
 */
export interface Response {
  /** Response content */
  content: string;
  /** Cost of this response */
  cost: number;
  /** Response timestamp */
  timestamp: number;
  /** Optional metadata */
  metadata?: Record<string, any>;
}

/**
 * Error codes
 */
export type ErrorCode =
  | 'INSUFFICIENT_FUNDS'
  | 'INVALID_WALLET'
  | 'SESSION_EXPIRED'
  | 'NETWORK_ERROR'
  | 'UNAUTHORIZED'
  | 'RATE_LIMIT_EXCEEDED'
  | 'PAYMENT_FAILED'
  | 'INVALID_REQUEST';

/**
 * Custom error class for Auto402
 */
export class Auto402Error extends Error {
  code: ErrorCode;
  details?: any;

  constructor(code: ErrorCode, message: string, details?: any) {
    super(message);
    this.code = code;
    this.details = details;
    this.name = 'Auto402Error';
  }
}

/**
 * Session state
 */
export type SessionState = 'idle' | 'starting' | 'active' | 'stopping' | 'stopped';

/**
 * Event types
 */
export type EventType = 'payment' | 'message' | 'error' | 'stateChange';

/**
 * Event handler type
 */
export type EventHandler<T = any> = (data: T) => void;

