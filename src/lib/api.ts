import {Market, MarketDetail, Position} from "../types/models";
import {mockMarkets, mockOneMarket, mockPositions} from "./mock";

export async function fetchMarkets():Promise<Market[]> {
  await delay(120); return mockMarkets;
}
export async function fetchMarketDetail(id:string):Promise<MarketDetail> {
  await delay(120); return mockOneMarket(id);
}
export async function fetchPortfolio():Promise<Position[]> {
  await delay(120); return mockPositions;
}
function delay(ms:number){return new Promise(r=>setTimeout(r,ms));}
