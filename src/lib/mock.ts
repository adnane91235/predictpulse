import {Market, MarketDetail, Position} from "../types/models";

export const mockMarkets:Market[] = Array.from({length:12}).map((_,i)=>({
  id:String(i+1),
  title:[
    "Will BTC close above $100k this year?",
    "Will Team X win the championship?",
    "Will rate cuts happen by Q2?",
    "Will a spot ETH ETF be approved by year end?"
  ][i%4],
  category:["Crypto","Sports","Economy","Policy"][i%4],
  image: `https://images.unsplash.com/photo-${['1518546305927-5a555bb7020d','1461896836934-ffe607ba8211','1611974789855-9c2a0a7236a3','1639762681485-074b7f938ba0'][i%4]}?w=80&h=80&fit=crop`,
  yes: [0.62,0.44,0.71,0.53][i%4],
  volume: [1254300, 234500, 842210, 453210][i%4],
  oi: [321000, 112000, 230000, 198000][i%4],
  endsAt: new Date(Date.now()+ (i+5)*86400000).toISOString(),
  featured: i%5===0
}));

function book(n:number, start:number, step:number){
  return Array.from({length:n}).map((_,i)=>({price:+(start+step*i).toFixed(2),size:Math.floor(100+Math.random()*900)}));
}

export function mockOneMarket(id:string):MarketDetail{
  const base = mockMarkets[(Number(id)||1)%mockMarkets.length];
  return {
    ...base,
    description:"Independent forecasters trade YES/NO shares; settlement at $1 on resolution.",
    bids: book(8, 0.45, 0.01),
    asks: book(8, 0.55, 0.01)
  }
}

export const mockPositions:Position[] = [
  {marketId:"1", side:"YES", avgPrice:0.58, shares:220, pnl:+145.2},
  {marketId:"2", side:"NO",  avgPrice:0.40, shares:300, pnl:-32.1}
];
