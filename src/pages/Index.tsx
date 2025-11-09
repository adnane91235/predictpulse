import Header from "@/components/Header";
import Navigation from "@/components/Navigation";
import BreakingHero from "@/components/BreakingHero";
import MarketCard from "@/components/MarketCard";
import CategoryFilter from "@/components/CategoryFilter";

const Index = () => {
  const markets = [
    {
      title: "Will Bitcoin reach $100,000 by end of 2024?",
      category: "Crypto",
      volume: "$45M",
      yesPrice: 67,
      noPrice: 33,
      trend: "up" as const,
    },
    {
      title: "Will the Fed cut interest rates in December 2024?",
      category: "Business",
      volume: "$23M",
      yesPrice: 82,
      noPrice: 18,
      trend: "up" as const,
    },
    {
      title: "Will Trump be indicted before the election?",
      category: "Politics",
      volume: "$89M",
      yesPrice: 45,
      noPrice: 55,
      trend: "down" as const,
    },
    {
      title: "Will Lakers win NBA Championship 2024?",
      category: "Sports",
      volume: "$12M",
      yesPrice: 15,
      noPrice: 85,
    },
    {
      title: "Will Taylor Swift announce new album in 2024?",
      category: "Pop culture",
      volume: "$8M",
      yesPrice: 72,
      noPrice: 28,
      trend: "up" as const,
    },
    {
      title: "Will there be a government shutdown in 2024?",
      category: "Politics",
      volume: "$34M",
      yesPrice: 38,
      noPrice: 62,
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <Navigation />
      <BreakingHero />
      
      <main className="container mx-auto px-4 py-8">
        <CategoryFilter />
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {markets.map((market, index) => (
            <MarketCard key={index} {...market} />
          ))}
        </div>
      </main>
    </div>
  );
};

export default Index;
