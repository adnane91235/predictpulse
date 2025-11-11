const BASE_URL = 'https://avialhfeuczvcxmeoqqv.supabase.co/functions/v1';

export interface Market {
  id: string;
  slug: string;
  title: string;
  category: string;
  description: string;
  endsAt: string;
  status: string;
  yes: number;
  volume: number;
  oi: number;
}

export interface TradeQuote {
  price: number;
  costUsd?: number;
  refundUsd?: number;
  pYes: number;
  pNo: number;
}

export interface TradeResult {
  tradeId: string;
  filled: boolean;
  newBalanceUsd: number;
  price: number;
}

export interface Position {
  marketId: string;
  yesShares: number;
  noShares: number;
  mtmUsd: number;
  unrealizedPnlUsd: number;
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
  // For now, fetch from markets list and add mock orderbook
  const markets = await fetchMarkets();
  const market = markets.find(m => m.id === id);
  if (!market) throw new Error('Market not found');
  
  // Generate mock order book data based on current price
  const midPrice = market.yes;
  const bids = [
    { price: midPrice - 0.02, size: 1000 },
    { price: midPrice - 0.04, size: 2500 },
    { price: midPrice - 0.06, size: 5000 },
  ];
  const asks = [
    { price: midPrice + 0.02, size: 800 },
    { price: midPrice + 0.04, size: 1500 },
    { price: midPrice + 0.06, size: 3000 },
  ];
  
  return {
    ...market,
    outcomes: [
      { key: 'YES', shares: 0 },
      { key: 'NO', shares: 0 }
    ],
    bids,
    asks,
  };
}

export async function getTradeQuote(
  marketId: string,
  side: 'BUY_YES' | 'BUY_NO' | 'SELL_YES' | 'SELL_NO',
  shares: number
): Promise<TradeQuote> {
  const res = await fetch(`${BASE_URL}/trade-quote`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ marketId, side, shares }),
  });
  if (!res.ok) throw new Error('Failed to get quote');
  return res.json();
}

export async function executeTrade(
  marketId: string,
  side: 'BUY_YES' | 'BUY_NO' | 'SELL_YES' | 'SELL_NO',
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
    body: JSON.stringify({ marketId, side, shares, userId }),
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || 'Failed to execute trade');
  }
  return res.json();
}

export async function fetchPortfolio(userId: string): Promise<Position[]> {
  // For now, return empty array - will implement with proper JWT parsing
  return [];
}

export async function fetchCategories(): Promise<{ category: string; count: number }[]> {
  const url = new URL(`${BASE_URL}/markets-categories`);
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`Failed to fetch categories: ${res.statusText}`);
  return res.json();
}