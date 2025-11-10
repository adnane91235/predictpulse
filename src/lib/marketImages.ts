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
  
  // Politics
  'trump-2024-election': presidentImg,
  'biden-approval-50': presidentImg,
  'scotus-ruling-2025': capitolImg,
  'midterm-house-flip': capitolImg,
  'climate-bill-passed': capitolImg,
  'senate-majority-2026': capitolImg,
  'presidential-debate-views': presidentImg,
  'vp-harris-run': presidentImg,
  'desantis-gop-nomination': presidentImg,
  'ukraine-peace-deal': capitolImg,
  
  // Economy
  'recession-2025': inflationImg,
  'unemployment-under-4': unemploymentImg,
  'minimum-wage-increase': capitolImg,
  'gdp-growth-3pct': inflationImg,
  'student-debt-relief': capitolImg,
  'universal-basic-income': inflationImg,
  'trade-war-china': inflationImg,
  
  // Finance
  'dow-40k': capitolImg,
  'tesla-1trillion': capitolImg,
  'apple-4trillion': capitolImg,
  'sp500-record': capitolImg,
  'nvidia-split': capitolImg,
  'bank-failure': capitolImg,
  'rate-hike-june': fedImg,
  
  // Sports
  'warriors-title': sportsImg,
  'messi-retirement': sportsImg,
  'nfl-expansion': sportsImg,
  'olympics-records': sportsImg,
  'mahomes-mvp': sportsImg,
  'world-cup-usa': sportsImg,
  'ufc-300-ppv': sportsImg,
  
  // Crypto
  'btc-150k': btcImg,
  'eth-10k': ethImg,
  'xrp-sec-win': btcImg,
  'doge-1-dollar': btcImg,
  'sol-500': ethImg,
  'crypto-etf-approval': btcImg,
  'binance-lawsuit': btcImg,
  
  // Technology
  'openai-gpt5': presidentImg,
  'apple-vision-pro-2': presidentImg,
  'spacex-mars': presidentImg,
  'quantum-breakthrough': presidentImg,
  'tesla-robotaxi': capitolImg,
  'neuralink-human-trial': presidentImg,
  'meta-ar-glasses': presidentImg,
  
  // Culture
  'taylor-swift-tour': sportsImg,
  'beyonce-album': sportsImg,
  'marvel-phase6': sportsImg,
  'tiktok-ban': presidentImg,
  'gta6-release': sportsImg,
  'succession-emmys': sportsImg,
  'barbie-billion': sportsImg,
  
  // Commodities
  'gold-2500': goldImg,
  'silver-35': goldImg,
  'oil-100': oilImg,
  'copper-record': goldImg,
  'wheat-shortage': goldImg,
  'coffee-10-dollar': goldImg,
  
  // Real Estate
  'housing-market-crash': housingImg,
  'mortgage-rates-8': housingImg,
  'reits-recovery': housingImg,
  'rent-control-national': housingImg,
  'airbnb-regulation': housingImg,
};

export function getMarketImage(slug: string): string {
  return marketImages[slug] || btcImg;
}