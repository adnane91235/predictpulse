import btcImg from "@/assets/market-btc.jpg";
import ethImg from "@/assets/market-eth.jpg";
import sportsImg from "@/assets/market-sports.jpg";
import capitolImg from "@/assets/market-capitol.jpg";
import fedImg from "@/assets/market-fed.jpg";
import inflationImg from "@/assets/market-inflation.jpg";
import oilImg from "@/assets/market-oil.jpg";
import goldImg from "@/assets/market-gold.jpg";
import housingImg from "@/assets/market-housing.jpg";
import unemploymentImg from "@/assets/market-unemployment.jpg";
import presidentImg from "@/assets/market-president.jpg";

export const marketImages: Record<string, string> = {
  'btc-100k-2025': btcImg,
  'eth-5k-2025': ethImg,
  'fed-rate-cut-q1': fedImg,
  'spx-6000-2025': capitolImg,
  'lakers-playoffs': sportsImg,
  'champions-league-madrid': sportsImg,
  'ai-breakthrough': presidentImg,
  'tesla-deliveries': capitolImg,
  'inflation-under-3': inflationImg,
  'oil-under-60': oilImg,
  'gold-3000': goldImg,
  'housing-crash': housingImg,
};

export function getMarketImage(slug: string): string {
  return marketImages[slug] || btcImg;
}