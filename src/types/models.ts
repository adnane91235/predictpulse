export type Outcome = {
  key: string;
  label: string;
  price: number;
  shares: number;
  color?: string;
};

export type Market = {
  id: string;
  title: string;
  category: string;
  image?: string;
  thumbnailUrl?: string;
  volume: number;
  oi: number;
  endsAt: string;
  featured?: boolean;
  slug?: string;
  volumeChange24h?: number;
  trendingScore?: number;
  outcomes?: Outcome[];
  canonicalTopic?: string;
  canonicalParams?: any;
  source?: string;
  sourceId?: string;
  dimensionKey?: 'dateSlot' | 'team' | 'threshold' | null;
  metadata?: any;
};

export type OrderRow = { price: number; size: number };

export type MarketDetail = Market & {
  description: string;
  bids: OrderRow[];
  asks: OrderRow[];
  outcomes: Outcome[];
};

export type Position = {
  marketId: string;
  outcomeKey: string;
  avgPrice: number;
  shares: number;
  pnl: number;
  mtmUsd?: number;
};
