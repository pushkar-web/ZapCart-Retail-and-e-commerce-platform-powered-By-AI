
export interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  description: string;
  image: string;
  rating: number;
  reviews: number;
  tags: string[];
}

export interface CartItem extends Product {
  quantity: number;
}

export interface GamificationState {
  level: number;
  xp: number;
  nextLevelXp: number;
  points: number; // Spendable currency
  rank: 'Bronze' | 'Silver' | 'Gold' | 'Platinum' | 'Diamond' | 'Elite';
  streak: number;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  preferences: string[]; // e.g., "tech", "fashion", "budget"
  role?: 'user' | 'seller' | 'admin';
  walletBalance: number;
  gamification: GamificationState;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
  isThinking?: boolean;
  groundingUrls?: Array<{uri: string, title: string}>;
  // New fields for advanced capabilities
  attachment?: { type: 'image', content: string }; // Base64 image
  relatedProducts?: Product[]; // For rendering product cards
  toolCallId?: string;
}

export enum AppView {
  HOME = 'HOME',
  SEARCH = 'SEARCH',
  PRODUCT_DETAILS = 'PRODUCT_DETAILS',
  CART = 'CART',
  SELLER_DASHBOARD = 'SELLER_DASHBOARD',
  VISUAL_MATCH = 'VISUAL_MATCH', // Replaces Creative Studio
  LIVE_ASSISTANT = 'LIVE_ASSISTANT',
  COMPARISON = 'COMPARISON',
  GIFT_GENIE = 'GIFT_GENIE',
  LOOKBOOK = 'LOOKBOOK',
  PROFILE = 'PROFILE'
}

export type ImageAspectRatio = "1:1" | "3:4" | "4:3" | "9:16" | "16:9";
export type ImageSize = "1K" | "2K" | "4K";
