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
  // Original markets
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
  'trump-2024': presidentImg,
  'biden-2024': presidentImg,
  'scotus-expand': capitolImg,
  'abortion-ban': capitolImg,
  'china-taiwan': presidentImg,
  'uk-eu-rejoin': capitolImg,
  'carbon-tax-us': capitolImg,
  'pandemic-2025': presidentImg,
  'ukraine-peace': capitolImg,
  
  // Economy
  'recession-2025': inflationImg,
  'student-debt': capitolImg,
  'ubi-us': inflationImg,
  'gas-6-dollar': oilImg,
  'min-wage-20': unemploymentImg,
  'prime-price-hike': inflationImg,
  
  // Finance
  'sp500-6k': capitolImg,
  'gme-squeeze2': capitolImg,
  'rivn-double': capitolImg,
  'apple-4t': capitolImg,
  
  // Sports
  'lakers-chip': sportsImg,
  'messi-mls': sportsImg,
  'yankees-ws': sportsImg,
  'nfl-expand': sportsImg,
  'wwc-views': sportsImg,
  'wimbledon-upset': sportsImg,
  'ufc-hw-record': sportsImg,
  'f1-us-team': sportsImg,
  'ronaldo-retire': sportsImg,
  
  // Crypto
  'doge-1-dollar': btcImg,
  'sol-flip-eth': ethImg,
  'ada-defi-boom': ethImg,
  'xrp-sec': btcImg,
  'binance-us-close': btcImg,
  'coinbase-tokens': btcImg,
  'eth-2-launch': ethImg,
  'btc-etf-q1': btcImg,
  
  // Technology
  'openai-ipo': presidentImg,
  'cybertruck-flop': capitolImg,
  'spacex-mars': presidentImg,
  'quantum-break': presidentImg,
  'autonomous-legal': presidentImg,
  'ai-jobs-2026': presidentImg,
  'vision-pro-flop': presidentImg,
  'fusion-energy': presidentImg,
  'google-agi': presidentImg,
  'meta-vr-market': presidentImg,
  
  // Culture
  'swift-album': sportsImg,
  'netflix-subs': sportsImg,
  'tiktok-ban': presidentImg,
  'beyonce-tour': sportsImg,
  'wb-disney': sportsImg,
  'marvel-flop': sportsImg,
  'disney-beats-nflx': sportsImg,
  'grammy-scandal': sportsImg,
  
  // Commodities
  'gold-3k': goldImg,
  'copper-crisis': goldImg,
  'lithium-crash': goldImg,
  'solar-us-1': goldImg,
  'oil-120': oilImg,
  
  // Real Estate
  'nyc-rent-drop': housingImg,
  'office-crash': housingImg,
  'miami-bubble': housingImg,
  'ca-housing-crash': housingImg,
  'vegas-luxury': housingImg,
  'austin-exodus': housingImg,
};

export function getMarketImage(slug: string): string {
  return marketImages[slug] || btcImg;
}