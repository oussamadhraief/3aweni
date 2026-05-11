import type { FundraiserCategory, TunisianState } from './index';

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  image?: string | null;
  role: 'user' | 'admin';
  emailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export type FundraiserType = 'Forme' | 'Forsomeone';

export interface Fundraiser {
  id: string;
  user: PublicUser | string;
  category: FundraiserCategory;
  state: TunisianState;
  zipCode: number;
  type: FundraiserType;
  goal: number;
  title: string;
  description: string | null;
  image: string | null;
  secondaryImages: string[];
  secondaryVideos: string[];
  archived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface FundraiserWithStats extends Fundraiser {
  collectedAmount: number;
  lastDonationCreatedAt: string | null;
}

export interface Donation {
  id: string;
  user: PublicUser | string | null;
  fundraiser: Fundraiser | string;
  amount: number;
  tip: number;
  incognito: boolean;
  message: string;
  status: 'pending' | 'succeeded' | 'failed';
  paymentRef?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ContactMessage {
  id: string;
  senderId: PublicUser | string | null;
  recipientId: PublicUser | string;
  name: string;
  email: string;
  message: string;
  seen: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface ApiError {
  statusCode: number;
  message: string | string[];
  error?: string;
}

export interface AuthSession {
  user: PublicUser;
}

export interface UserStats {
  totalDonations: number;
  totalFundraisers: number;
  totalMoneySent: number;
  totalMoneyReceived: number;
  weeklyReceived: number[];
  lastFiveDonationsReceived: Donation[];
  messages: ContactMessage[];
}
