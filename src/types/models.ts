export type Market = {
  id:string; title:string; category:string; image?:string;
  yes:number; volume:number; oi:number; endsAt:string; featured?:boolean;
};

export type OrderRow = { price:number; size:number };

export type MarketDetail = Market & {
  description:string; bids:OrderRow[]; asks:OrderRow[];
};

export type Position = {
  marketId:string; side:"YES"|"NO"; avgPrice:number; shares:number; pnl:number;
};
