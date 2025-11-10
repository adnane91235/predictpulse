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
}): Promise<Market[]> {
  const url = new URL(`${BASE_URL}/markets`);
  if (params?.status) url.searchParams.set('status', params.status);
  if (params?.category) url.searchParams.set('category', params.category);
  if (params?.search) url.searchParams.set('search', params.search);

  const res = await fetch(url.toString());
  if (!res.ok) throw new Error('Failed to fetch markets');
  return res.json();
}

export async function fetchMarketDetail(id: string): Promise<Market & { outcomes: any[] }> {
  // For now, fetch from markets list and add mock orderbook
  const markets = await fetchMarkets();
  const market = markets.find(m => m.id === id);
  if (!market) throw new Error('Market not found');
  
  return {
    ...market,
    outcomes: [
      { key: 'YES', shares: 0 },
      { key: 'NO', shares: 0 }
    ]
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