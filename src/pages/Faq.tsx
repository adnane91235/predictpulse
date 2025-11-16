import { 
  Accordion, 
  AccordionContent, 
  AccordionItem, 
  AccordionTrigger 
} from "@/components/ui/accordion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  HelpCircle, 
  TrendingUp, 
  Wallet, 
  DollarSign, 
  Shield, 
  Clock, 
  Users, 
  BarChart3,
  Zap,
  Target,
  Award,
  Lock,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Info,
  Search,
  MessageCircle,
  BookOpen,
  Sparkles,
  Star
} from "lucide-react";
import { useState, useMemo } from "react";

interface FAQ {
  id: string;
  question: string;
  answer: React.ReactNode;
  category: string;
  icon: any;
  tags: string[];
}

export default function Faq() {
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);

  const faqs: FAQ[] = [
    {
      id: "what-is-predictplus",
      question: "What is PredictPlus and how does it work?",
      category: "getting-started",
      icon: Users,
      tags: ["basics", "introduction", "overview"],
      answer: (
        <div className="space-y-4" style={{ color: "var(--pp-text-secondary)" }}>
          <p className="text-base leading-relaxed">
            PredictPlus is a <strong>prediction market platform</strong> where you can trade on the outcomes of real-world events. 
            Built on blockchain technology, we use an advanced <strong>LMSR (Logarithmic Market Scoring Rule)</strong> algorithm 
            for dynamic pricing that ensures constant liquidity and fair markets.
          </p>
          <p className="text-base leading-relaxed">
            When you buy "Yes" or "No" shares, you're investing in your belief about a specific outcome. As more people 
            agree with you, the price increases. When the event concludes and the outcome is known, winning shareholders 
            receive $1 per share automatically.
          </p>
          <div 
            className="p-4 rounded-xl"
            style={{ background: "var(--pp-primary-glow)", border: "1px solid var(--pp-primary-ink)" }}
          >
            <p className="font-semibold mb-2" style={{ color: "var(--pp-primary)" }}>
              💡 Key Features:
            </p>
            <ul className="space-y-2">
              {[
                "Real-time price discovery based on collective wisdom",
                "Blockchain-verified transactions on Solana",
                "Zero trading fees - all profits are yours",
                "Instant settlement with automated payouts"
              ].map((feature, idx) => (
                <li key={idx} className="flex gap-2 text-sm">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: "var(--pp-positive)" }} />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )
    },
    {
      id: "how-to-start",
      question: "How do I get started and create an account?",
      category: "getting-started",
      icon: Zap,
      tags: ["account", "setup", "registration", "wallet"],
      answer: (
        <div className="space-y-4" style={{ color: "var(--pp-text-secondary)" }}>
          <p className="text-base">Getting started takes less than 5 minutes:</p>
          <div className="space-y-3">
            {[
              { 
                step: "Connect Wallet", 
                desc: "Use Phantom, Solflare, Coinbase Wallet, or Backpack - any Solana wallet works",
                icon: Wallet
              },
              { 
                step: "Auto Registration", 
                desc: "Your wallet automatically creates a secure account in our system",
                icon: Sparkles
              },
              { 
                step: "Fund Account", 
                desc: "Add funds via crypto, credit card, or bank transfer - starting from just $10",
                icon: DollarSign
              },
              { 
                step: "Start Trading", 
                desc: "Browse markets and place your first prediction immediately",
                icon: TrendingUp
              }
            ].map((item, idx) => (
              <div 
                key={idx}
                className="flex gap-4 p-4 rounded-xl hover-scale transition-all duration-300"
                style={{ background: "var(--pp-chip)", border: "1px solid var(--pp-line)" }}
              >
                <div 
                  className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 font-bold"
                  style={{ background: "var(--pp-primary)", color: "white" }}
                >
                  {idx + 1}
                </div>
                <div className="flex-1">
                  <p className="font-semibold mb-1 flex items-center gap-2" style={{ color: "var(--pp-text)" }}>
                    <item.icon className="w-4 h-4" />
                    {item.step}
                  </p>
                  <p className="text-sm">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )
    },
    {
      id: "pricing-mechanism",
      question: "How does the pricing mechanism work?",
      category: "trading",
      icon: BarChart3,
      tags: ["pricing", "lmsr", "algorithm", "odds"],
      answer: (
        <div className="space-y-4" style={{ color: "var(--pp-text-secondary)" }}>
          <p className="text-base leading-relaxed">
            We use the <strong>LMSR (Logarithmic Market Scoring Rule)</strong> - a sophisticated automated market maker 
            that's used by major prediction platforms worldwide. It ensures there's always liquidity and fair pricing.
          </p>
          
          <div 
            className="p-5 rounded-xl"
            style={{ background: "var(--pp-surface)", border: "2px solid var(--pp-line)" }}
          >
            <p className="font-semibold text-lg mb-3" style={{ color: "var(--pp-text)" }}>
              How Prices Move:
            </p>
            <div className="space-y-3">
              {[
                { 
                  icon: TrendingUp, 
                  text: "Buying 'Yes' shares increases their price and decreases 'No' price",
                  color: "var(--pp-positive)"
                },
                { 
                  icon: Target, 
                  text: "Prices always sum to exactly 100% (Yes: 70¢ means No: 30¢)",
                  color: "var(--pp-primary)"
                },
                { 
                  icon: Users, 
                  text: "More trading volume = smaller price impact per trade",
                  color: "var(--pp-warning)"
                },
                { 
                  icon: BarChart3, 
                  text: "Current price = collective probability estimate",
                  color: "var(--pp-text)"
                },
              ].map((item, idx) => (
                <div key={idx} className="flex gap-3 items-start">
                  <item.icon className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: item.color }} />
                  <span className="text-sm">{item.text}</span>
                </div>
              ))}
            </div>
          </div>

          <div 
            className="p-4 rounded-lg"
            style={{ background: "rgba(245, 158, 11, 0.1)", border: "1px solid var(--pp-warning)" }}
          >
            <p className="font-semibold mb-2 flex items-center gap-2" style={{ color: "var(--pp-warning)" }}>
              <Info className="w-5 h-5" />
              Real Example
            </p>
            <p className="text-sm">
              If "Will it rain tomorrow?" trades at 65¢ for Yes, the market collectively estimates a 65% probability 
              of rain. As weather forecasts change, traders buy/sell shares and the price updates in real-time.
            </p>
          </div>
        </div>
      )
    },
    {
      id: "profit-strategies",
      question: "What are the best strategies to make profit?",
      category: "trading",
      icon: Target,
      tags: ["profit", "strategy", "trading", "tips"],
      answer: (
        <div className="space-y-4" style={{ color: "var(--pp-text-secondary)" }}>
          <p className="text-base">There are multiple proven strategies to maximize profits:</p>
          
          <div className="grid gap-4">
            <div 
              className="p-5 rounded-xl"
              style={{ background: "var(--pp-primary-glow)", border: "2px solid var(--pp-primary)" }}
            >
              <div className="flex items-start gap-3 mb-3">
                <TrendingUp className="w-6 h-6 flex-shrink-0" style={{ color: "var(--pp-primary)" }} />
                <div>
                  <p className="font-semibold text-lg mb-2" style={{ color: "var(--pp-text)" }}>
                    1. Active Trading (Day Trading)
                  </p>
                  <p className="text-sm mb-3">
                    Buy shares when you think they're undervalued and sell when they rise. Perfect for news-driven markets.
                  </p>
                  <div className="space-y-2">
                    <p className="text-sm font-medium">Best for:</p>
                    <div className="flex flex-wrap gap-2">
                      {["Volatile markets", "News events", "Short-term plays"].map(tag => (
                        <Badge key={tag} variant="outline" className="text-xs">{tag}</Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div 
              className="p-5 rounded-xl"
              style={{ background: "var(--pp-positive-glow)", border: "2px solid var(--pp-positive)" }}
            >
              <div className="flex items-start gap-3 mb-3">
                <Award className="w-6 h-6 flex-shrink-0" style={{ color: "var(--pp-positive)" }} />
                <div>
                  <p className="font-semibold text-lg mb-2" style={{ color: "var(--pp-text)" }}>
                    2. Hold to Resolution
                  </p>
                  <p className="text-sm mb-3">
                    Buy and hold until the market resolves. Higher risk, but winning shares pay $1 each.
                  </p>
                  <div className="space-y-2">
                    <p className="text-sm font-medium">Best for:</p>
                    <div className="flex flex-wrap gap-2">
                      {["High conviction", "Long-term events", "Deep research"].map(tag => (
                        <Badge key={tag} variant="outline" className="text-xs">{tag}</Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div 
              className="p-5 rounded-xl"
              style={{ background: "rgba(139, 92, 246, 0.1)", border: "2px solid hsl(262, 83%, 58%)" }}
            >
              <div className="flex items-start gap-3 mb-3">
                <Target className="w-6 h-6 flex-shrink-0" style={{ color: "hsl(262, 83%, 58%)" }} />
                <div>
                  <p className="font-semibold text-lg mb-2" style={{ color: "var(--pp-text)" }}>
                    3. Arbitrage & Market Making
                  </p>
                  <p className="text-sm mb-3">
                    Find price discrepancies between similar markets or provide liquidity for small profit margins.
                  </p>
                  <div className="space-y-2">
                    <p className="text-sm font-medium">Best for:</p>
                    <div className="flex flex-wrap gap-2">
                      {["Experienced traders", "Quick execution", "Lower risk"].map(tag => (
                        <Badge key={tag} variant="outline" className="text-xs">{tag}</Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div 
            className="p-4 rounded-lg"
            style={{ background: "var(--pp-chip)", border: "1px solid var(--pp-line)" }}
          >
            <p className="font-semibold mb-2" style={{ color: "var(--pp-text)" }}>
              💎 Pro Tips:
            </p>
            <ul className="space-y-1 text-sm">
              {[
                "Diversify across multiple markets to spread risk",
                "Set stop-losses to protect your downside",
                "Use the Portfolio tracker to monitor your P&L",
                "Follow top traders on the Leaderboard to learn",
                "Start small and scale up as you gain experience"
              ].map((tip, idx) => (
                <li key={idx} className="flex gap-2">
                  <span style={{ color: "var(--pp-primary)" }}>•</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )
    },
    {
      id: "order-book",
      question: "What is the Order Book and how do I use it?",
      category: "trading",
      icon: BookOpen,
      tags: ["order book", "trades", "volume", "analysis"],
      answer: (
        <div className="space-y-4" style={{ color: "var(--pp-text-secondary)" }}>
          <p className="text-base leading-relaxed">
            The Order Book is your window into market activity - it shows every trade happening in real-time, 
            giving you insights into market sentiment and helping you make better trading decisions.
          </p>

          <div className="space-y-3">
            <p className="font-medium" style={{ color: "var(--pp-text)" }}>What you'll see:</p>
            
            <div className="grid gap-3">
              {[
                {
                  icon: Users,
                  title: "Recent Trades",
                  desc: "Who bought/sold, how many shares, and at what price"
                },
                {
                  icon: Clock,
                  title: "Real-time Updates",
                  desc: "Every new trade appears instantly with animations"
                },
                {
                  icon: BarChart3,
                  title: "Volume Analysis",
                  desc: "See total trading volume and price trends"
                },
                {
                  icon: Target,
                  title: "Market Depth",
                  desc: "Understand buying/selling pressure at different prices"
                }
              ].map((item, idx) => (
                <div 
                  key={idx}
                  className="flex gap-3 p-4 rounded-lg"
                  style={{ background: "var(--pp-chip)", border: "1px solid var(--pp-line)" }}
                >
                  <item.icon className="w-5 h-5 flex-shrink-0" style={{ color: "var(--pp-primary)" }} />
                  <div>
                    <p className="font-semibold text-sm mb-1" style={{ color: "var(--pp-text)" }}>
                      {item.title}
                    </p>
                    <p className="text-xs">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div 
            className="p-4 rounded-lg"
            style={{ background: "var(--pp-primary-glow)", border: "1px solid var(--pp-primary-ink)" }}
          >
            <p className="font-semibold mb-2 flex items-center gap-2" style={{ color: "var(--pp-primary)" }}>
              <Sparkles className="w-5 h-5" />
              Advanced Usage
            </p>
            <p className="text-sm">
              Experienced traders use the Order Book to identify support/resistance levels, spot accumulation patterns, 
              and time their entries/exits for maximum profit. Watch for large trades - they often signal informed bets!
            </p>
          </div>
        </div>
      )
    },
    {
      id: "security",
      question: "How secure is my money and personal data?",
      category: "security",
      icon: Shield,
      tags: ["security", "safety", "protection", "encryption"],
      answer: (
        <div className="space-y-4" style={{ color: "var(--pp-text-secondary)" }}>
          <div 
            className="p-5 rounded-xl"
            style={{ background: "var(--pp-positive-light)", border: "2px solid var(--pp-positive)" }}
          >
            <p className="font-semibold text-lg mb-2" style={{ color: "var(--pp-positive-hover)" }}>
              🔒 Military-Grade Security
            </p>
            <p className="text-sm">
              Your security is our top priority. We implement multiple layers of protection using industry-leading 
              technologies and best practices.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-3">
            {[
              {
                icon: Lock,
                title: "Wallet Authentication",
                desc: "Every action requires cryptographic signature - no passwords to steal"
              },
              {
                icon: Shield,
                title: "Row-Level Security",
                desc: "Database-level isolation ensures you only see your own data"
              },
              {
                icon: CheckCircle2,
                title: "Blockchain Verified",
                desc: "All transactions recorded on Solana - immutable and transparent"
              },
              {
                icon: Lock,
                title: "Non-Custodial",
                desc: "We never hold your private keys - you're always in control"
              },
              {
                icon: Shield,
                title: "SSL/TLS Encryption",
                desc: "All data in transit is encrypted with 256-bit encryption"
              },
              {
                icon: CheckCircle2,
                title: "Regular Audits",
                desc: "Third-party security audits and continuous monitoring"
              }
            ].map((item, idx) => (
              <div 
                key={idx}
                className="p-4 rounded-lg"
                style={{ background: "var(--pp-surface)", border: "1px solid var(--pp-line)" }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <item.icon className="w-5 h-5" style={{ color: "var(--pp-positive)" }} />
                  <span className="font-semibold text-sm" style={{ color: "var(--pp-text)" }}>
                    {item.title}
                  </span>
                </div>
                <p className="text-xs">{item.desc}</p>
              </div>
            ))}
          </div>

          <div 
            className="p-4 rounded-lg"
            style={{ background: "var(--pp-chip)", border: "1px solid var(--pp-line)" }}
          >
            <p className="font-semibold mb-2" style={{ color: "var(--pp-text)" }}>
              Your Wallet = Your Vault
            </p>
            <p className="text-sm">
              Since we use wallet-based authentication, your funds are always under your control. We simply provide 
              the platform - you hold the keys. This is the same security model used by major DeFi platforms.
            </p>
          </div>
        </div>
      )
    },
    {
      id: "fees",
      question: "What are the fees and minimum trade amounts?",
      category: "financial",
      icon: DollarSign,
      tags: ["fees", "costs", "minimum", "pricing"],
      answer: (
        <div className="space-y-4" style={{ color: "var(--pp-text-secondary)" }}>
          <div 
            className="p-6 rounded-xl text-center"
            style={{ 
              background: "linear-gradient(135deg, var(--pp-primary), var(--pp-primary-hover))",
              color: "white"
            }}
          >
            <div className="text-5xl font-bold mb-2">0%</div>
            <p className="text-xl font-semibold mb-2">Trading Fees</p>
            <p className="text-sm opacity-90">
              We don't charge any commission on buying or selling shares. 100% of your profits are yours.
            </p>
          </div>

          <div className="space-y-3">
            <p className="font-medium" style={{ color: "var(--pp-text)" }}>Complete Fee Breakdown:</p>
            
            <div className="space-y-2">
              {[
                {
                  label: "Buy/Sell Trades",
                  fee: "0% commission",
                  icon: CheckCircle2,
                  color: "var(--pp-positive)",
                  desc: "Trade as much as you want - no platform fees ever"
                },
                {
                  label: "Deposits (Crypto)",
                  fee: "Network fees only",
                  icon: Info,
                  color: "var(--pp-primary)",
                  desc: "Typical Solana fees: ~$0.00001 per transaction"
                },
                {
                  label: "Deposits (Card/Bank)",
                  fee: "Payment processor fees",
                  icon: Info,
                  color: "var(--pp-primary)",
                  desc: "Usually 2-3% depending on provider"
                },
                {
                  label: "Withdrawals",
                  fee: "Network fees only",
                  icon: Info,
                  color: "var(--pp-primary)",
                  desc: "Solana gas fees: typically $0.00001-0.0001"
                }
              ].map((item, idx) => (
                <div 
                  key={idx}
                  className="p-4 rounded-lg"
                  style={{ background: "var(--pp-chip)", border: "1px solid var(--pp-line)" }}
                >
                  <div className="flex items-start gap-3 mb-2">
                    <item.icon className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: item.color }} />
                    <div className="flex-1">
                      <div className="flex justify-between items-start mb-1">
                        <span className="font-semibold text-sm" style={{ color: "var(--pp-text)" }}>
                          {item.label}
                        </span>
                        <span className="font-bold text-sm" style={{ color: item.color }}>
                          {item.fee}
                        </span>
                      </div>
                      <p className="text-xs">{item.desc}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div 
            className="p-5 rounded-xl"
            style={{ background: "var(--pp-surface)", border: "2px solid var(--pp-line)" }}
          >
            <p className="font-semibold text-lg mb-3" style={{ color: "var(--pp-text)" }}>
              💰 Minimums & Limits:
            </p>
            <div className="space-y-2 text-sm">
              {[
                { label: "Minimum Trade", value: "1 share (~$0.01-0.99)", icon: CheckCircle2 },
                { label: "Maximum Trade", value: "Unlimited", icon: CheckCircle2 },
                { label: "Minimum Deposit", value: "$10", icon: Info },
                { label: "Minimum Withdrawal", value: "$5", icon: Info }
              ].map((item, idx) => (
                <div key={idx} className="flex justify-between items-center">
                  <span className="flex items-center gap-2">
                    <item.icon className="w-4 h-4" style={{ color: "var(--pp-primary)" }} />
                    {item.label}
                  </span>
                  <span className="font-semibold" style={{ color: "var(--pp-text)" }}>
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )
    },
    {
      id: "market-resolution",
      question: "How does market resolution work?",
      category: "trading",
      icon: Clock,
      tags: ["resolution", "settlement", "payout", "closing"],
      answer: (
        <div className="space-y-4" style={{ color: "var(--pp-text-secondary)" }}>
          <p className="text-base leading-relaxed">
            Market resolution is when we determine the official outcome of an event and settle all positions. 
            This process is carefully managed to ensure accuracy and fairness.
          </p>

          <div className="space-y-3">
            <p className="font-medium" style={{ color: "var(--pp-text)" }}>The Resolution Timeline:</p>
            
            {[
              {
                step: "1",
                title: "Market Closes",
                desc: "Trading stops when the event occurs or the deadline is reached",
                icon: Clock,
                time: "Event End",
                color: "var(--pp-primary)"
              },
              {
                step: "2",
                title: "Verification Period",
                desc: "Our team checks multiple reliable sources to confirm the outcome",
                icon: Search,
                time: "1-24 hours",
                color: "var(--pp-warning)"
              },
              {
                step: "3",
                title: "Resolution Announced",
                desc: "The official outcome is published and winning shares are marked",
                icon: CheckCircle2,
                time: "24-48 hours",
                color: "var(--pp-positive)"
              },
              {
                step: "4",
                title: "Automatic Payout",
                desc: "Winning shares convert to $1 each and credit to your balance",
                icon: DollarSign,
                time: "Instant",
                color: "var(--pp-positive)"
              }
            ].map((item, idx) => (
              <div 
                key={idx}
                className="flex gap-4 p-4 rounded-lg hover-scale transition-all"
                style={{ background: "var(--pp-chip)", border: "1px solid var(--pp-line)" }}
              >
                <div 
                  className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 font-bold text-white"
                  style={{ background: item.color }}
                >
                  <item.icon className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-start mb-1">
                    <p className="font-semibold" style={{ color: "var(--pp-text)" }}>
                      {item.title}
                    </p>
                    <Badge variant="outline" className="text-xs">
                      {item.time}
                    </Badge>
                  </div>
                  <p className="text-sm">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div 
            className="p-4 rounded-lg"
            style={{ background: "var(--pp-positive-light)", border: "1px solid var(--pp-positive)" }}
          >
            <p className="font-semibold mb-2 flex items-center gap-2" style={{ color: "var(--pp-positive-hover)" }}>
              <Star className="w-5 h-5" />
              Our Resolution Standards
            </p>
            <ul className="space-y-1 text-sm">
              {[
                "We use multiple trusted sources for every decision",
                "Controversial outcomes get extra review time",
                "Community disputes are carefully investigated",
                "All resolutions are final and transparent",
                "Resolution history is publicly viewable"
              ].map((item, idx) => (
                <li key={idx} className="flex gap-2">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: "var(--pp-positive)" }} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )
    },
    {
      id: "portfolio-tracking",
      question: "How do I track my portfolio and profits?",
      category: "trading",
      icon: BarChart3,
      tags: ["portfolio", "tracking", "profits", "pnl"],
      answer: (
        <div className="space-y-4" style={{ color: "var(--pp-text-secondary)" }}>
          <p className="text-base leading-relaxed">
            Your Portfolio page is mission control for all your trading activity. It provides comprehensive tracking 
            of your positions, profits, and performance metrics in real-time.
          </p>

          <div className="grid md:grid-cols-2 gap-4">
            {[
              {
                icon: TrendingUp,
                title: "Open Positions",
                desc: "See all your current holdings with live profit/loss calculations"
              },
              {
                icon: BarChart3,
                title: "Performance Charts",
                desc: "Visual graphs showing your portfolio value over time"
              },
              {
                icon: BookOpen,
                title: "Trade History",
                desc: "Complete record of every buy and sell you've made"
              },
              {
                icon: Target,
                title: "Win Rate Stats",
                desc: "Track your success percentage and identify winning strategies"
              },
              {
                icon: DollarSign,
                title: "P&L Breakdown",
                desc: "Realized vs unrealized gains, per market and overall"
              },
              {
                icon: Clock,
                title: "Resolved Markets",
                desc: "See final outcomes and profits from closed positions"
              }
            ].map((item, idx) => (
              <div 
                key={idx}
                className="p-4 rounded-lg hover-scale transition-all"
                style={{ background: "var(--pp-chip)", border: "1px solid var(--pp-line)" }}
              >
                <div className="flex items-center gap-3 mb-2">
                  <div 
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ background: "var(--pp-primary-glow)" }}
                  >
                    <item.icon className="w-5 h-5" style={{ color: "var(--pp-primary)" }} />
                  </div>
                  <span className="font-semibold" style={{ color: "var(--pp-text)" }}>
                    {item.title}
                  </span>
                </div>
                <p className="text-sm">{item.desc}</p>
              </div>
            ))}
          </div>

          <div 
            className="p-5 rounded-xl"
            style={{ background: "var(--pp-primary-glow)", border: "2px solid var(--pp-primary)" }}
          >
            <p className="font-semibold text-lg mb-3" style={{ color: "var(--pp-text)" }}>
              📊 Key Metrics Explained:
            </p>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between py-2 border-b" style={{ borderColor: "var(--pp-line)" }}>
                <span className="font-medium">Unrealized P&L</span>
                <span>Profit/loss on open positions at current prices</span>
              </div>
              <div className="flex justify-between py-2 border-b" style={{ borderColor: "var(--pp-line)" }}>
                <span className="font-medium">Realized P&L</span>
                <span>Actual profit/loss from sold or resolved positions</span>
              </div>
              <div className="flex justify-between py-2 border-b" style={{ borderColor: "var(--pp-line)" }}>
                <span className="font-medium">Total Value</span>
                <span>Current worth of all holdings + cash balance</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="font-medium">ROI</span>
                <span>Return on investment as a percentage</span>
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      id: "risks",
      question: "What are the risks of trading on prediction markets?",
      category: "financial",
      icon: AlertCircle,
      tags: ["risks", "warning", "losses", "safety"],
      answer: (
        <div className="space-y-4" style={{ color: "var(--pp-text-secondary)" }}>
          <div 
            className="p-5 rounded-xl"
            style={{ background: "var(--pp-negative-light)", border: "2px solid var(--pp-negative)" }}
          >
            <p className="font-semibold text-lg mb-2 flex items-center gap-2" style={{ color: "var(--pp-negative-hover)" }}>
              <AlertCircle className="w-6 h-6" />
              Critical Warning
            </p>
            <p className="text-sm">
              Prediction market trading involves substantial risk of loss. You may lose part or all of your invested capital. 
              <strong className="block mt-2">Never invest money you cannot afford to lose.</strong>
            </p>
          </div>

          <div className="space-y-3">
            <p className="font-medium" style={{ color: "var(--pp-text)" }}>Main Risk Factors:</p>
            
            <div className="space-y-2">
              {[
                {
                  title: "Market Risk",
                  desc: "If your prediction is wrong, your shares become worthless. This is the primary risk.",
                  severity: "High",
                  color: "var(--pp-negative)"
                },
                {
                  title: "Price Volatility",
                  desc: "Prices can swing dramatically based on news and sentiment. What looks profitable can turn quickly.",
                  severity: "High",
                  color: "var(--pp-negative)"
                },
                {
                  title: "Liquidity Risk",
                  desc: "In smaller markets, you might not be able to sell at your desired price or quantity.",
                  severity: "Medium",
                  color: "var(--pp-warning)"
                },
                {
                  title: "Information Risk",
                  desc: "Other traders may have better information or analysis than you.",
                  severity: "Medium",
                  color: "var(--pp-warning)"
                },
                {
                  title: "Technology Risk",
                  desc: "While rare, blockchain issues or smart contract bugs could affect transactions.",
                  severity: "Low",
                  color: "hsl(153, 47%, 49%)"
                }
              ].map((risk, idx) => (
                <div 
                  key={idx}
                  className="p-4 rounded-lg"
                  style={{ background: "var(--pp-chip)", border: `2px solid ${risk.color}` }}
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-semibold" style={{ color: "var(--pp-text)" }}>
                      {risk.title}
                    </span>
                    <Badge 
                      variant="outline" 
                      className="text-xs"
                      style={{ borderColor: risk.color, color: risk.color }}
                    >
                      {risk.severity} Risk
                    </Badge>
                  </div>
                  <p className="text-sm">{risk.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div 
            className="p-5 rounded-xl"
            style={{ background: "var(--pp-positive-light)", border: "2px solid var(--pp-positive)" }}
          >
            <p className="font-semibold mb-3" style={{ color: "var(--pp-text)" }}>
              🛡️ Risk Management Best Practices:
            </p>
            <ul className="space-y-2 text-sm">
              {[
                "Start with small amounts ($10-50) to learn the platform",
                "Never invest more than 1-5% of your capital in a single market",
                "Diversify across multiple markets and categories",
                "Set stop-loss orders to limit potential losses",
                "Do thorough research before every trade",
                "Keep emotions in check - don't chase losses",
                "Take profits when targets are hit",
                "Review your performance regularly and learn from mistakes"
              ].map((tip, idx) => (
                <li key={idx} className="flex gap-2">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: "var(--pp-positive)" }} />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>

          <div 
            className="p-4 rounded-lg text-center"
            style={{ background: "var(--pp-chip)", border: "1px solid var(--pp-line)" }}
          >
            <p className="text-sm font-medium">
              <strong>Remember:</strong> Prediction markets are for entertainment and speculation. Treat them like 
              any speculative investment - with caution and proper risk management.
            </p>
          </div>
        </div>
      )
    }
  ];

  const categories = [
    { id: "all", label: "All Topics", icon: HelpCircle, count: faqs.length },
    { id: "getting-started", label: "Getting Started", icon: Zap, count: faqs.filter(f => f.category === "getting-started").length },
    { id: "trading", label: "Trading & Markets", icon: TrendingUp, count: faqs.filter(f => f.category === "trading").length },
    { id: "financial", label: "Fees & Payments", icon: DollarSign, count: faqs.filter(f => f.category === "financial").length },
    { id: "security", label: "Security & Safety", icon: Shield, count: faqs.filter(f => f.category === "security").length },
  ];

  const filteredFaqs = useMemo(() => {
    let filtered = faqs;
    
    if (activeCategory !== "all") {
      filtered = filtered.filter(faq => faq.category === activeCategory);
    }
    
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(faq => 
        faq.question.toLowerCase().includes(query) ||
        faq.tags.some(tag => tag.toLowerCase().includes(query))
      );
    }
    
    return filtered;
  }, [activeCategory, searchQuery, faqs]);

  return (
    <div className="min-h-screen relative overflow-hidden" style={{ background: "var(--pp-bg)" }}>
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div 
          className="absolute -top-40 -right-40 w-80 h-80 rounded-full opacity-10 animate-pulse"
          style={{ background: "var(--pp-primary)" }}
        />
        <div 
          className="absolute top-1/2 -left-40 w-96 h-96 rounded-full opacity-5 animate-pulse"
          style={{ background: "var(--pp-positive)", animationDelay: "1s" }}
        />
        <div 
          className="absolute bottom-20 right-1/3 w-64 h-64 rounded-full opacity-5 animate-pulse"
          style={{ background: "var(--pp-primary)", animationDelay: "2s" }}
        />
      </div>

      <div className="container mx-auto px-4 py-8 md:py-16 relative z-10">
        {/* Hero Section */}
        <div className="text-center mb-16 animate-fade-in">
          <div className="inline-flex items-center gap-3 mb-6">
            <div 
              className="p-4 rounded-2xl"
              style={{ 
                background: "var(--pp-primary-glow)",
                border: "2px solid var(--pp-primary-ink)"
              }}
            >
              <HelpCircle className="w-12 h-12" style={{ color: "var(--pp-primary)" }} />
            </div>
          </div>
          
          <h1 
            className="text-5xl md:text-7xl font-bold mb-6 tracking-tight"
            style={{ 
              fontFamily: "Inter Tight",
              background: `linear-gradient(135deg, var(--pp-text) 0%, var(--pp-primary) 100%)`,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text"
            }}
          >
            Help Center
          </h1>
          
          <p 
            className="text-xl md:text-2xl max-w-3xl mx-auto leading-relaxed mb-4"
            style={{ color: "var(--pp-text-secondary)" }}
          >
            Everything you need to know about PredictPlus
          </p>

          <p 
            className="text-base max-w-2xl mx-auto"
            style={{ color: "var(--pp-muted)" }}
          >
            Get instant answers to common questions about trading, security, fees, and more
          </p>
        </div>

        {/* Search Bar */}
        <div className="max-w-2xl mx-auto mb-12 animate-fade-in" style={{ animationDelay: "100ms" }}>
          <div className="relative">
            <Search 
              className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5" 
              style={{ color: "var(--pp-muted)" }} 
            />
            <Input
              type="text"
              placeholder="Search for answers... (e.g., 'how to buy shares', 'fees', 'security')"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 pr-4 h-14 text-base"
              style={{
                background: "var(--pp-surface)",
                border: "2px solid var(--pp-line)",
                borderRadius: "var(--pp-radius-lg)"
              }}
            />
          </div>
          {searchQuery && (
            <p className="mt-2 text-sm" style={{ color: "var(--pp-text-secondary)" }}>
              Found {filteredFaqs.length} result{filteredFaqs.length !== 1 ? 's' : ''}
            </p>
          )}
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap justify-center gap-3 mb-12">
          {categories.map((cat, idx) => (
            <Button
              key={cat.id}
              variant={activeCategory === cat.id ? "default" : "outline"}
              onClick={() => setActiveCategory(cat.id)}
              className="gap-2 hover-scale transition-all duration-300 animate-fade-in"
              style={{
                animationDelay: `${idx * 50}ms`,
                ...(activeCategory === cat.id ? {
                  background: "var(--pp-primary)",
                  color: "white",
                  borderColor: "var(--pp-primary)",
                  boxShadow: "0 4px 12px var(--pp-primary-glow)"
                } : {
                  background: "var(--pp-surface)",
                  color: "var(--pp-text)",
                  borderColor: "var(--pp-line)"
                })
              }}
            >
              <cat.icon className="w-4 h-4" />
              {cat.label}
              <Badge 
                variant="outline" 
                className="ml-1"
                style={{
                  background: activeCategory === cat.id ? "rgba(255,255,255,0.2)" : "var(--pp-chip)",
                  borderColor: activeCategory === cat.id ? "rgba(255,255,255,0.3)" : "var(--pp-line)",
                  color: activeCategory === cat.id ? "white" : "var(--pp-text)"
                }}
              >
                {cat.count}
              </Badge>
            </Button>
          ))}
        </div>

        {/* FAQ Accordion */}
        {filteredFaqs.length > 0 ? (
          <Card 
            className="mb-12 border-0 animate-fade-in"
            style={{ 
              background: "var(--pp-surface)",
              boxShadow: "var(--pp-shadow-lg)",
              animationDelay: "200ms"
            }}
          >
            <CardContent className="p-6 md:p-8">
              <Accordion type="single" collapsible className="w-full space-y-4">
                {filteredFaqs.map((faq, idx) => (
                  <AccordionItem 
                    key={faq.id} 
                    value={faq.id}
                    className="border-0 rounded-xl overflow-hidden animate-fade-in"
                    style={{ 
                      background: "var(--pp-chip)",
                      animationDelay: `${idx * 50}ms`
                    }}
                  >
                    <AccordionTrigger className="hover:no-underline group px-6 py-5">
                      <div className="flex items-center gap-4 text-left w-full">
                        <div 
                          className="p-3 rounded-xl group-hover:scale-110 transition-transform flex-shrink-0"
                          style={{ background: "var(--pp-primary-glow)" }}
                        >
                          <faq.icon className="w-6 h-6" style={{ color: "var(--pp-primary)" }} />
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-lg leading-tight" style={{ color: "var(--pp-text)" }}>
                            {faq.question}
                          </p>
                          <div className="flex flex-wrap gap-2 mt-2">
                            {faq.tags.slice(0, 3).map(tag => (
                              <Badge key={tag} variant="outline" className="text-xs">
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="px-6 pb-6">
                      <div className="pl-16">
                        {faq.answer}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
          </Card>
        ) : (
          <Card className="text-center p-12 border-0" style={{ background: "var(--pp-surface)" }}>
            <Search className="w-16 h-16 mx-auto mb-4 opacity-30" style={{ color: "var(--pp-muted)" }} />
            <h3 className="text-xl font-semibold mb-2" style={{ color: "var(--pp-text)" }}>
              No results found
            </h3>
            <p style={{ color: "var(--pp-text-secondary)" }}>
              Try different keywords or browse all categories
            </p>
            <Button 
              onClick={() => { setSearchQuery(""); setActiveCategory("all"); }}
              className="mt-4"
              style={{ background: "var(--pp-primary)" }}
            >
              Clear Search
            </Button>
          </Card>
        )}

        {/* Contact CTA */}
        <Card 
          className="text-center border-0 overflow-hidden relative animate-fade-in"
          style={{ 
            background: "linear-gradient(135deg, var(--pp-primary), var(--pp-primary-hover))",
            boxShadow: "0 20px 60px rgba(36, 99, 235, 0.3)",
            animationDelay: "300ms"
          }}
        >
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-white rounded-full translate-y-1/2 -translate-x-1/2" />
          </div>
          <CardContent className="pt-12 pb-12 relative z-10">
            <MessageCircle className="w-16 h-16 mx-auto mb-4 text-white" />
            <h3 className="text-3xl md:text-4xl font-bold mb-4 text-white" style={{ fontFamily: "Inter Tight" }}>
              Still Have Questions?
            </h3>
            <p className="text-white/90 text-lg mb-8 max-w-2xl mx-auto">
              Our support team is available 24/7 to help you with anything you need
            </p>
            <div className="flex gap-4 justify-center flex-wrap">
              <Button 
                size="lg"
                className="gap-2 hover-scale text-base px-8"
                style={{ 
                  background: "white", 
                  color: "var(--pp-primary)",
                  border: "none",
                  height: "48px"
                }}
              >
                <Users className="w-5 h-5" />
                Join Discord Community
              </Button>
              <Button 
                size="lg"
                variant="outline"
                className="gap-2 hover-scale text-base px-8"
                style={{ 
                  background: "transparent", 
                  color: "white",
                  borderColor: "white",
                  height: "48px"
                }}
              >
                <MessageCircle className="w-5 h-5" />
                Live Chat Support
              </Button>
            </div>
            <div className="flex gap-8 justify-center flex-wrap mt-10 text-white/80">
              {[
                { icon: "📧", label: "support@predictplus.com" },
                { icon: "⚡", label: "Average response: < 1 hour" },
                { icon: "🌍", label: "24/7 Global Support" },
              ].map((item, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="text-2xl">{item.icon}</span>
                  <span className="text-sm font-medium">{item.label}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
