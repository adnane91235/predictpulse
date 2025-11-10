import {Market, MarketDetail, Position} from "../types/models";

export const mockMarkets:Market[] = Array.from({length:24}).map((_,i)=>({
  id:String(i+1),
  title:[
    "Will BTC close above $100k this year?",
    "Will Team X win the championship?",
    "Will rate cuts happen by Q2?",
    "Will a spot ETH ETF be approved by year end?",
    "Will inflation fall below 2% by year end?",
    "Will there be a government shutdown?",
    "Will oil prices exceed $100/barrel?",
    "Presidential election winner?",
    "Will unemployment rate rise above 5%?",
    "Fed decision in December?",
    "Will housing prices decline in 2024?",
    "Will gold hit new all-time high?"
  ][i%12],
  category:["Crypto","Sports","Economy","Policy","Economy","Politics","Commodities","Politics","Economy","Finance","Real Estate","Commodities"][i%12],
  image: `https://images.unsplash.com/photo-${['1518546305927-5a555bb7020d','1461896836934-ffe607ba8211','1611974789855-9c2a0a7236a3','1639762681485-074b7f938ba0','1559589689-14ca4ec9c635','1555848962-6e79363ec58f','1615485290382-24990033beb0','1541872703-74c5e44368f9','1454165804606-c3d57bc86b40','1611974789855-9c2a0a7236a3','1560518883-ce4f8b9d0513','1610375461246-3a0b5bc0a0e2'][i%12]}?w=64&h=64&fit=crop`,
  yes: [0.62,0.44,0.71,0.53,0.38,0.81,0.29,0.67,0.45,0.76,0.34,0.58][i%12],
  volume: [1254300, 234500, 842210, 453210, 678900, 1123400, 345210, 987600, 456780, 789100, 234890, 567890][i%12],
  oi: [321000, 112000, 230000, 198000, 145000, 289000, 98000, 345000, 167000, 234000, 89000, 178000][i%12],
  endsAt: new Date(Date.now()+ (i+5)*86400000).toISOString(),
  featured: i%7===0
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
