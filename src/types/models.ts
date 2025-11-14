export type Market = {
  id:string; title:string; category:string; image?:string; thumbnailUrl?:string;
  yes:number; volume:number; oi:number; endsAt:string; featured?:boolean; slug?:string;
  volumeChange24h?: number;
  trendingScore?: number;
};

export type OrderRow = { price:number; size:number };

export type MarketDetail = Market & {
  description:string; bids:OrderRow[]; asks:OrderRow[];
};

export type Position = {
  marketId:string; side:"YES"|"NO"; avgPrice:number; shares:number; pnl:number;
};
