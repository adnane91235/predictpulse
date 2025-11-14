const BASE_URL = 'https://avialhfeuczvcxmeoqqv.supabase.co/functions/v1';

export interface Market {
  id: string;
  slug: string;
  title: string;
  category: string;
  description: string;
  endsAt: string;
  status: string;
  volume: number;
  oi: number;
  outcomes?: { key: string; label: string; price: number; shares: number; color?: string }[];
  volumeChange24h?: number;
  trendingScore?: number;
}

export interface TradeQuote {
  price: number;
  costUsd?: number;
  refundUsd?: number;
  pricesAfter: number[];
}

export interface TradeResult {
  tradeId: string;
  filled: boolean;
  newBalanceUsd: number;
  price: number;
}

export interface Position {
  marketId: string;
  outcomeKey: string;
  shares: number;
  mtmUsd: number;
  unrealizedPnlUsd: number;
  market?: any;
}

export async function fetchMarkets(params?: {
  status?: string;
  category?: string;
  search?: string;
  sort?: 'trending' | 'new' | 'ending' | 'popular' | 'default';
  limit?: number;
  offset?: number;
}): Promise<Market[]> {
  const url = new URL(`${BASE_URL}/markets`);
  if (params?.status) url.searchParams.set('status', params.status);
  if (params?.category) url.searchParams.set('category', params.category);
  if (params?.search) url.searchParams.set('search', params.search);
  if (params?.sort) url.searchParams.set('sort', params.sort);
  if (params?.limit) url.searchParams.set('limit', String(params.limit));
  if (params?.offset) url.searchParams.set('offset', String(params.offset));

  const res = await fetch(url.toString());
  if (!res.ok) throw new Error('Failed to fetch markets');
  return res.json();
}

export async function fetchMarketDetail(id: string): Promise<Market & { outcomes: any[]; bids: any[]; asks: any[] }> {
  const markets = await fetchMarkets();
  const market = markets.find(m => m.id === id);
  if (!market) throw new Error('Market not found');
  
  // Market already has outcomes from the API
  return {
    ...market,
    outcomes: market.outcomes || [],
    bids: [],
    asks: [],
  };
}

export async function getTradeQuote(
  marketId: string,
  outcomeKey: string,
  side: 'BUY' | 'SELL',
  shares: number
): Promise<TradeQuote> {
  const res = await fetch(`${BASE_URL}/trade-quote`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ marketId, outcomeKey, side, shares }),
  });
  if (!res.ok) throw new Error('Failed to get quote');
  return res.json();
}

export async function executeTrade(
  marketId: string,
  outcomeKey: string,
  side: 'BUY' | 'SELL',
  shares: number,
  userId: string,
  accessToken: string
): Promise<TradeResult> {
  const res = await fetch(`${BASE_URL}/trade-execute`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ marketId, outcomeKey, side, shares, userId }),
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || 'Failed to execute trade');
  }
  return res.json();
}

export async function fetchPortfolio(userId: string, accessToken: string): Promise<Position[]> {
  const res = await fetch(`${BASE_URL}/portfolio?userId=${userId}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${accessToken}`,
    },
  });
  if (!res.ok) throw new Error('Failed to fetch portfolio');
  const positions = await res.json();
  return positions;
}

export async function fetchCategories(): Promise<{ category: string; count: number }[]> {
  const url = new URL(`${BASE_URL}/markets-categories`);
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`Failed to fetch categories: ${res.statusText}`);
  return res.json();
}