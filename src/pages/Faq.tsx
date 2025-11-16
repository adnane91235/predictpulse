import { 
  Accordion, 
  AccordionContent, 
  AccordionItem, 
  AccordionTrigger 
} from "@/components/ui/accordion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
  Info
} from "lucide-react";
import { useState } from "react";

export default function Faq() {
  const [activeCategory, setActiveCategory] = useState("all");

  const categories = [
    { id: "all", label: "All Topics", icon: HelpCircle },
    { id: "getting-started", label: "Getting Started", icon: Zap },
    { id: "trading", label: "Trading & Markets", icon: TrendingUp },
    { id: "financial", label: "Financial", icon: DollarSign },
    { id: "security", label: "Security", icon: Shield },
  ];

  return (
    <div className="min-h-screen relative overflow-hidden" style={{ background: "var(--pp-bg)" }}>
      {/* Animated Background Elements */}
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
              className="p-3 rounded-xl"
              style={{ 
                background: "var(--pp-primary-glow)",
                border: "1px solid var(--pp-primary-ink)"
              }}
            >
              <HelpCircle className="w-10 h-10" style={{ color: "var(--pp-primary)" }} />
            </div>
          </div>
          
          <h1 
            className="text-5xl md:text-6xl font-bold mb-6 tracking-tight"
            style={{ 
              fontFamily: "Inter Tight",
              color: "var(--pp-text)",
              background: `linear-gradient(135deg, var(--pp-text) 0%, var(--pp-primary) 100%)`,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text"
            }}
          >
            Frequently Asked Questions
          </h1>
          
          <p 
            className="text-xl md:text-2xl max-w-3xl mx-auto leading-relaxed"
            style={{ color: "var(--pp-text-secondary)" }}
          >
            Everything you need to know about <span className="font-semibold" style={{ color: "var(--pp-primary)" }}>PredictPlus</span> - 
            the advanced prediction market platform
          </p>

          {/* Stats Bar */}
          <div className="flex flex-wrap justify-center gap-6 mt-10">
            {[
              { label: "Active Markets", value: "500+", icon: TrendingUp },
              { label: "Total Volume", value: "$10M+", icon: BarChart3 },
              { label: "Traders", value: "50K+", icon: Users },
            ].map((stat, idx) => (
              <div 
                key={idx}
                className="flex items-center gap-3 px-6 py-3 rounded-xl hover-scale"
                style={{ 
                  background: "var(--pp-surface)",
                  border: "1px solid var(--pp-line)",
                  boxShadow: "var(--pp-shadow-sm)"
                }}
              >
                <stat.icon className="w-5 h-5" style={{ color: "var(--pp-primary)" }} />
                <div className="text-left">
                  <div className="text-2xl font-bold" style={{ color: "var(--pp-text)" }}>
                    {stat.value}
                  </div>
                  <div className="text-xs" style={{ color: "var(--pp-text-secondary)" }}>
                    {stat.label}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Start Guide */}
        <div className="grid md:grid-cols-3 gap-6 mb-16">
          {[
            {
              icon: Target,
              title: "Make Predictions",
              description: "Buy 'Yes' or 'No' shares based on your prediction. Odds shift in real-time as other traders participate.",
              gradient: "linear-gradient(135deg, var(--pp-primary), var(--pp-primary-hover))"
            },
            {
              icon: Wallet,
              title: "Fund Your Account",
              description: "Add funds with crypto, credit card, or bank transfer. No bet limits, zero platform fees.",
              gradient: "linear-gradient(135deg, var(--pp-positive), var(--pp-positive-hover))"
            },
            {
              icon: Award,
              title: "Earn Rewards",
              description: "Sell shares anytime or hold until market resolution. Winning shares redeem at $1 each.",
              gradient: "linear-gradient(135deg, var(--pp-warning), #D97706)"
            }
          ].map((item, idx) => (
            <Card 
              key={idx}
              className="group hover-scale cursor-pointer transition-all duration-300 animate-fade-in border-0"
              style={{ 
                animationDelay: `${idx * 100}ms`,
                background: "var(--pp-surface)",
                boxShadow: "var(--pp-shadow-md)"
              }}
            >
              <CardHeader>
                <div 
                  className="w-14 h-14 rounded-xl flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-110"
                  style={{ background: item.gradient }}
                >
                  <item.icon className="w-7 h-7 text-white" />
                </div>
                <CardTitle className="text-xl" style={{ color: "var(--pp-text)" }}>
                  {item.title}
                </CardTitle>
                <CardDescription className="text-base leading-relaxed">
                  {item.description}
                </CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap justify-center gap-3 mb-12">
          {categories.map((cat) => (
            <Button
              key={cat.id}
              variant={activeCategory === cat.id ? "default" : "outline"}
              onClick={() => setActiveCategory(cat.id)}
              className="gap-2 transition-all duration-300"
              style={activeCategory === cat.id ? {
                background: "var(--pp-primary)",
                color: "white",
                borderColor: "var(--pp-primary)"
              } : {
                background: "var(--pp-surface)",
                color: "var(--pp-text)",
                borderColor: "var(--pp-line)"
              }}
            >
              <cat.icon className="w-4 h-4" />
              {cat.label}
            </Button>
          ))}
        </div>

        {/* FAQ Accordion */}
        <Card 
          className="mb-12 border-0"
          style={{ 
            background: "var(--pp-surface)",
            boxShadow: "var(--pp-shadow-lg)"
          }}
        >
          <CardHeader>
            <CardTitle className="text-3xl" style={{ fontFamily: "Inter Tight", color: "var(--pp-text)" }}>
              Detailed Answers
            </CardTitle>
            <CardDescription className="text-base">
              Click on any question to expand and read the full answer
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Accordion type="single" collapsible className="w-full">
              
              {/* Getting Started */}
              <AccordionItem value="item-1" style={{ borderColor: "var(--pp-line)" }}>
                <AccordionTrigger className="hover:no-underline group">
                  <div className="flex items-center gap-3 text-left">
                    <div 
                      className="p-2 rounded-lg group-hover:scale-110 transition-transform"
                      style={{ background: "var(--pp-primary-glow)" }}
                    >
                      <Users className="w-5 h-5" style={{ color: "var(--pp-primary)" }} />
                    </div>
                    <span className="font-semibold text-lg" style={{ color: "var(--pp-text)" }}>
                      What is PredictPlus and how does it work?
                    </span>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="pl-14 space-y-4" style={{ color: "var(--pp-text-secondary)" }}>
                    <p className="text-base leading-relaxed">
                      PredictPlus is a <strong>prediction market platform</strong> where you can trade on the outcomes of real-world events. 
                      Built on blockchain technology, we use an advanced <strong>LMSR (Logarithmic Market Scoring Rule)</strong> algorithm 
                      for dynamic pricing.
                    </p>
                    <p className="text-base leading-relaxed">
                      When you buy "Yes" or "No" shares, you're investing in your belief about a specific outcome. As more people 
                      agree with you, the price increases. When the event concludes and the outcome is known, winning shareholders 
                      receive $1 per share.
                    </p>
                    <div className="flex flex-wrap gap-2 mt-4">
                      <Badge variant="outline" className="text-sm py-1.5">
                        <CheckCircle2 className="w-3 h-3 mr-1" />
                        Advanced Technology
                      </Badge>
                      <Badge variant="outline" className="text-sm py-1.5">
                        <CheckCircle2 className="w-3 h-3 mr-1" />
                        Real-time Pricing
                      </Badge>
                      <Badge variant="outline" className="text-sm py-1.5">
                        <CheckCircle2 className="w-3 h-3 mr-1" />
                        Blockchain-Based
                      </Badge>
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-2" style={{ borderColor: "var(--pp-line)" }}>
                <AccordionTrigger className="hover:no-underline group">
                  <div className="flex items-center gap-3 text-left">
                    <div 
                      className="p-2 rounded-lg group-hover:scale-110 transition-transform"
                      style={{ background: "var(--pp-positive-glow)" }}
                    >
                      <Zap className="w-5 h-5" style={{ color: "var(--pp-positive)" }} />
                    </div>
                    <span className="font-semibold text-lg" style={{ color: "var(--pp-text)" }}>
                      How do I get started and create an account?
                    </span>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="pl-14 space-y-4" style={{ color: "var(--pp-text-secondary)" }}>
                    <p className="font-medium text-base" style={{ color: "var(--pp-text)" }}>
                      Getting started is incredibly simple:
                    </p>
                    <ol className="space-y-3">
                      {[
                        "Connect your Solana wallet (Phantom, Solflare, Coinbase Wallet, or Backpack)",
                        "Your wallet automatically creates an account in our system",
                        "Fund your account (crypto, credit card, or bank transfer)",
                        "Start trading on markets that interest you"
                      ].map((step, idx) => (
                        <li key={idx} className="flex gap-3">
                          <div 
                            className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 font-bold"
                            style={{ background: "var(--pp-primary)", color: "white" }}
                          >
                            {idx + 1}
                          </div>
                          <span className="pt-1 text-base">{step}</span>
                        </li>
                      ))}
                    </ol>
                    <div 
                      className="p-4 rounded-lg mt-4"
                      style={{ background: "var(--pp-positive-light)", border: "1px solid var(--pp-positive)" }}
                    >
                      <p className="font-semibold flex items-center gap-2" style={{ color: "var(--pp-positive-hover)" }}>
                        <CheckCircle2 className="w-5 h-5" />
                        Quick Setup
                      </p>
                      <p style={{ color: "var(--pp-text-secondary)" }}>
                        The entire process takes less than 5 minutes, and you can start trading immediately after funding.
                      </p>
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-3" style={{ borderColor: "var(--pp-line)" }}>
                <AccordionTrigger className="hover:no-underline group">
                  <div className="flex items-center gap-3 text-left">
                    <div 
                      className="p-2 rounded-lg group-hover:scale-110 transition-transform"
                      style={{ background: "rgba(245, 158, 11, 0.1)" }}
                    >
                      <BarChart3 className="w-5 h-5" style={{ color: "var(--pp-warning)" }} />
                    </div>
                    <span className="font-semibold text-lg" style={{ color: "var(--pp-text)" }}>
                      How does the pricing work? Why do prices change?
                    </span>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="pl-14 space-y-4" style={{ color: "var(--pp-text-secondary)" }}>
                    <p className="text-base leading-relaxed">
                      We use the <strong>LMSR (Logarithmic Market Scoring Rule)</strong> algorithm - an automated pricing 
                      mechanism that ensures constant liquidity and fair prices.
                    </p>
                    <div className="space-y-3">
                      <p className="font-medium text-base" style={{ color: "var(--pp-text)" }}>
                        How it works:
                      </p>
                      <ul className="space-y-2">
                        <li className="flex gap-2 text-base">
                          <ArrowRight className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: "var(--pp-primary)" }} />
                          <span>When you buy "Yes" shares, their price increases and "No" price decreases</span>
                        </li>
                        <li className="flex gap-2 text-base">
                          <ArrowRight className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: "var(--pp-primary)" }} />
                          <span>Prices always sum to 100% (if "Yes" is 70¢, "No" will be 30¢)</span>
                        </li>
                        <li className="flex gap-2 text-base">
                          <ArrowRight className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: "var(--pp-primary)" }} />
                          <span>More trading volume means each trade has less price impact</span>
                        </li>
                        <li className="flex gap-2 text-base">
                          <ArrowRight className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: "var(--pp-primary)" }} />
                          <span>Price reflects the collective probability the market assigns to each outcome</span>
                        </li>
                      </ul>
                    </div>
                    <div 
                      className="p-4 rounded-lg"
                      style={{ background: "var(--pp-chip)", border: "1px solid var(--pp-line)" }}
                    >
                      <p className="font-semibold mb-2" style={{ color: "var(--pp-text)" }}>
                        💡 Example:
                      </p>
                      <p className="text-base">
                        If "Yes" shares are trading at 65¢, it means the market estimates a 65% probability that the event will occur.
                      </p>
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-4" style={{ borderColor: "var(--pp-line)" }}>
                <AccordionTrigger className="hover:no-underline group">
                  <div className="flex items-center gap-3 text-left">
                    <div 
                      className="p-2 rounded-lg group-hover:scale-110 transition-transform"
                      style={{ background: "var(--pp-positive-glow)" }}
                    >
                      <DollarSign className="w-5 h-5" style={{ color: "var(--pp-positive)" }} />
                    </div>
                    <span className="font-semibold text-lg" style={{ color: "var(--pp-text)" }}>
                      How do I make profit from trading?
                    </span>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="pl-14 space-y-4" style={{ color: "var(--pp-text-secondary)" }}>
                    <p className="font-medium text-base" style={{ color: "var(--pp-text)" }}>
                      There are two main ways to profit:
                    </p>
                    
                    <div 
                      className="p-5 rounded-xl"
                      style={{ background: "var(--pp-primary-glow)", border: "1px solid var(--pp-primary-ink)" }}
                    >
                      <div className="flex items-start gap-3 mb-2">
                        <TrendingUp className="w-6 h-6 flex-shrink-0" style={{ color: "var(--pp-primary)" }} />
                        <div>
                          <p className="font-semibold text-lg mb-2" style={{ color: "var(--pp-text)" }}>
                            1. Active Trading
                          </p>
                          <p className="text-base">
                            Buy shares at a low price and sell at a higher price, just like stocks. If you bought "Yes" at 40¢ 
                            and the price rises to 60¢, you can sell and profit 20¢ per share.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div 
                      className="p-5 rounded-xl"
                      style={{ background: "var(--pp-positive-glow)", border: "1px solid var(--pp-positive-light)" }}
                    >
                      <div className="flex items-start gap-3 mb-2">
                        <Award className="w-6 h-6 flex-shrink-0" style={{ color: "var(--pp-positive)" }} />
                        <div>
                          <p className="font-semibold text-lg mb-2" style={{ color: "var(--pp-text)" }}>
                            2. Hold to Resolution
                          </p>
                          <p className="text-base">
                            Hold shares until the market closes. If you predicted correctly, each share is worth $1. 
                            If you bought at 60¢ and predicted right, your profit is 40¢ per share (67% return!).
                          </p>
                        </div>
                      </div>
                    </div>

                    <div 
                      className="p-4 rounded-lg"
                      style={{ background: "rgba(245, 158, 11, 0.1)", border: "1px solid var(--pp-warning)" }}
                    >
                      <p className="font-semibold flex items-center gap-2" style={{ color: "var(--pp-warning)" }}>
                        <Info className="w-5 h-5" />
                        Pro Tip
                      </p>
                      <p className="text-base">
                        You can combine both strategies - sell some shares when the price rises and hold others until resolution.
                      </p>
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-5" style={{ borderColor: "var(--pp-line)" }}>
                <AccordionTrigger className="hover:no-underline group">
                  <div className="flex items-center gap-3 text-left">
                    <div 
                      className="p-2 rounded-lg group-hover:scale-110 transition-transform"
                      style={{ background: "var(--pp-positive-glow)" }}
                    >
                      <Shield className="w-5 h-5" style={{ color: "var(--pp-positive)" }} />
                    </div>
                    <span className="font-semibold text-lg" style={{ color: "var(--pp-text)" }}>
                      Is my money safe? What about security?
                    </span>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="pl-14 space-y-4" style={{ color: "var(--pp-text-secondary)" }}>
                    <p className="text-base leading-relaxed">
                      Security is our top priority. We implement multiple layers of protection:
                    </p>
                    
                    <div className="grid md:grid-cols-2 gap-4">
                      {[
                        { 
                          icon: Lock, 
                          title: "Wallet Authentication", 
                          desc: "Every login requires cryptographic signature from your wallet" 
                        },
                        { 
                          icon: Shield, 
                          title: "Row-Level Security", 
                          desc: "Each user only sees and accesses their own data" 
                        },
                        { 
                          icon: CheckCircle2, 
                          title: "Blockchain Verified", 
                          desc: "All trades confirmed and recorded on Solana network" 
                        },
                        { 
                          icon: Lock, 
                          title: "No Wallet Access", 
                          desc: "We never hold or access your private keys" 
                        },
                      ].map((item, idx) => (
                        <div 
                          key={idx}
                          className="p-4 rounded-lg"
                          style={{ background: "var(--pp-chip)", border: "1px solid var(--pp-line)" }}
                        >
                          <div className="flex items-center gap-3 mb-2">
                            <item.icon className="w-5 h-5" style={{ color: "var(--pp-positive)" }} />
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
                      style={{ background: "var(--pp-positive-light)", border: "2px solid var(--pp-positive)" }}
                    >
                      <p className="font-semibold text-lg flex items-center gap-2 mb-2" style={{ color: "var(--pp-positive-hover)" }}>
                        <Lock className="w-6 h-6" />
                        You're Always in Control
                      </p>
                      <p className="text-base" style={{ color: "var(--pp-text-secondary)" }}>
                        Your wallet, your keys, your money. We only provide the platform for secure trading.
                      </p>
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-6" style={{ borderColor: "var(--pp-line)" }}>
                <AccordionTrigger className="hover:no-underline group">
                  <div className="flex items-center gap-3 text-left">
                    <div 
                      className="p-2 rounded-lg group-hover:scale-110 transition-transform"
                      style={{ background: "rgba(245, 158, 11, 0.1)" }}
                    >
                      <DollarSign className="w-5 h-5" style={{ color: "var(--pp-warning)" }} />
                    </div>
                    <span className="font-semibold text-lg" style={{ color: "var(--pp-text)" }}>
                      Are there any fees? What's the minimum to trade?
                    </span>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="pl-14 space-y-4" style={{ color: "var(--pp-text-secondary)" }}>
                    <div 
                      className="p-6 rounded-xl text-center"
                      style={{ background: "var(--pp-primary-glow)", border: "2px solid var(--pp-primary)" }}
                    >
                      <p className="text-3xl font-bold mb-2" style={{ color: "var(--pp-primary)" }}>
                        0% Trading Fees
                      </p>
                      <p className="text-lg" style={{ color: "var(--pp-text)" }}>
                        We don't charge any fees on buying or selling shares. All profits are yours.
                      </p>
                    </div>

                    <div className="space-y-3 mt-6">
                      <p className="font-medium text-base" style={{ color: "var(--pp-text)" }}>
                        Fee Structure:
                      </p>
                      <div className="space-y-2">
                        {[
                          { label: "Trading", value: "0% commission on all trades", icon: CheckCircle2, color: "var(--pp-positive)" },
                          { label: "Withdrawals", value: "Network fees only (~$0.00001-0.0001)", icon: Info, color: "var(--pp-primary)" },
                          { label: "Deposits", value: "Depends on payment method", icon: Info, color: "var(--pp-primary)" },
                        ].map((item, idx) => (
                          <div key={idx} className="flex items-center gap-3 p-3 rounded-lg" style={{ background: "var(--pp-chip)" }}>
                            <item.icon className="w-5 h-5" style={{ color: item.color }} />
                            <span className="font-medium" style={{ color: "var(--pp-text)" }}>{item.label}:</span>
                            <span>{item.value}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-3 mt-6">
                      <p className="font-medium text-base" style={{ color: "var(--pp-text)" }}>
                        Minimums:
                      </p>
                      <ul className="space-y-2">
                        <li className="flex gap-2 text-base">
                          <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: "var(--pp-positive)" }} />
                          <span>No minimum trade - buy even a single share</span>
                        </li>
                        <li className="flex gap-2 text-base">
                          <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: "var(--pp-positive)" }} />
                          <span>No maximum limit - trade as much as you want</span>
                        </li>
                        <li className="flex gap-2 text-base">
                          <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: "var(--pp-positive)" }} />
                          <span>Minimum deposit: $10 (varies by payment method)</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-7" style={{ borderColor: "var(--pp-line)" }}>
                <AccordionTrigger className="hover:no-underline group">
                  <div className="flex items-center gap-3 text-left">
                    <div 
                      className="p-2 rounded-lg group-hover:scale-110 transition-transform"
                      style={{ background: "var(--pp-primary-glow)" }}
                    >
                      <Clock className="w-5 h-5" style={{ color: "var(--pp-primary)" }} />
                    </div>
                    <span className="font-semibold text-lg" style={{ color: "var(--pp-text)" }}>
                      How does market closure and resolution work?
                    </span>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="pl-14 space-y-4" style={{ color: "var(--pp-text-secondary)" }}>
                    <p className="text-base leading-relaxed">
                      Every market has a clear closing date. When that date arrives or the event concludes, 
                      the market closes for new trading.
                    </p>

                    <div className="space-y-3">
                      <p className="font-medium text-base" style={{ color: "var(--pp-text)" }}>
                        Resolution Process:
                      </p>
                      {[
                        { step: "Market Closes", desc: "No new trades can be placed", icon: Clock },
                        { step: "Outcome Determined", desc: "Admins verify the official result from trusted sources", icon: CheckCircle2 },
                        { step: "Result Published", desc: "Outcome is announced and winning shares are marked", icon: Award },
                        { step: "Auto Redemption", desc: "Each winning share equals $1, automatically added to your balance", icon: DollarSign },
                      ].map((item, idx) => (
                        <div 
                          key={idx}
                          className="flex gap-4 p-4 rounded-lg"
                          style={{ background: "var(--pp-chip)", border: "1px solid var(--pp-line)" }}
                        >
                          <div 
                            className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                            style={{ background: "var(--pp-primary)", color: "white" }}
                          >
                            <item.icon className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="font-semibold mb-1" style={{ color: "var(--pp-text)" }}>
                              {item.step}
                            </p>
                            <p className="text-sm">{item.desc}</p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div 
                      className="p-4 rounded-lg"
                      style={{ background: "rgba(245, 158, 11, 0.1)", border: "1px solid var(--pp-warning)" }}
                    >
                      <p className="font-semibold flex items-center gap-2 mb-2" style={{ color: "var(--pp-warning)" }}>
                        <Clock className="w-5 h-5" />
                        Processing Time
                      </p>
                      <p className="text-base">
                        Market resolution typically takes 24-48 hours after the event concludes to ensure maximum accuracy.
                      </p>
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-8" style={{ borderColor: "var(--pp-line)" }}>
                <AccordionTrigger className="hover:no-underline group">
                  <div className="flex items-center gap-3 text-left">
                    <div 
                      className="p-2 rounded-lg group-hover:scale-110 transition-transform"
                      style={{ background: "rgba(239, 68, 68, 0.1)" }}
                    >
                      <AlertCircle className="w-5 h-5" style={{ color: "var(--pp-negative)" }} />
                    </div>
                    <span className="font-semibold text-lg" style={{ color: "var(--pp-text)" }}>
                      What are the risks? What if I lose money?
                    </span>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="pl-14 space-y-4" style={{ color: "var(--pp-text-secondary)" }}>
                    <div 
                      className="p-5 rounded-xl"
                      style={{ background: "var(--pp-negative-light)", border: "2px solid var(--pp-negative)" }}
                    >
                      <p className="font-semibold text-lg flex items-center gap-2 mb-2" style={{ color: "var(--pp-negative-hover)" }}>
                        <AlertCircle className="w-6 h-6" />
                        Important to Understand
                      </p>
                      <p className="text-base" style={{ color: "var(--pp-text)" }}>
                        Trading in prediction markets involves risk. You may lose part or all of your invested money. 
                        Never invest money you can't afford to lose.
                      </p>
                    </div>

                    <div className="space-y-3 mt-6">
                      <p className="font-medium text-base" style={{ color: "var(--pp-text)" }}>
                        Main Risks:
                      </p>
                      <div className="space-y-2">
                        {[
                          { title: "Market Risk", desc: "If you predicted incorrectly, your shares become worthless" },
                          { title: "Volatility", desc: "Prices can move sharply in short timeframes" },
                          { title: "Liquidity Risk", desc: "Sometimes hard to sell shares at desired price (in small markets)" },
                          { title: "Technology Risk", desc: "Technical issues or blockchain problems (very rare)" },
                        ].map((risk, idx) => (
                          <div 
                            key={idx}
                            className="p-3 rounded-lg flex gap-3"
                            style={{ background: "var(--pp-chip)", border: "1px solid var(--pp-line)" }}
                          >
                            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: "var(--pp-negative)" }} />
                            <div>
                              <p className="font-semibold" style={{ color: "var(--pp-text)" }}>{risk.title}</p>
                              <p className="text-sm">{risk.desc}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-3 mt-6">
                      <p className="font-medium text-base" style={{ color: "var(--pp-text)" }}>
                        How to Minimize Risks:
                      </p>
                      <ul className="space-y-2">
                        {[
                          "Start with small amounts until you understand the system",
                          "Diversify - don't put all your money on one market",
                          "Do research - check data and sources before you bet",
                          "Set limits for yourself and exit when you're losing",
                          "Use Stop-Loss orders (automatic sell at specific price)",
                        ].map((tip, idx) => (
                          <li key={idx} className="flex gap-2 text-base">
                            <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: "var(--pp-positive)" }} />
                            <span>{tip}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>

            </Accordion>
          </CardContent>
        </Card>

        {/* CTA Section */}
        <Card 
          className="text-center border-0 overflow-hidden relative"
          style={{ 
            background: "linear-gradient(135deg, var(--pp-primary), var(--pp-primary-hover))",
            boxShadow: "var(--pp-shadow-lg)"
          }}
        >
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-white rounded-full translate-y-1/2 -translate-x-1/2" />
          </div>
          <CardContent className="pt-12 pb-12 relative z-10">
            <h3 className="text-3xl font-bold mb-3 text-white" style={{ fontFamily: "Inter Tight" }}>
              Still Have Questions?
            </h3>
            <p className="text-white/90 text-lg mb-8 max-w-2xl mx-auto">
              Our support team is here to help you 24/7. Reach out anytime!
            </p>
            <div className="flex gap-4 justify-center flex-wrap">
              <Button 
                size="lg"
                className="gap-2 hover-scale"
                style={{ 
                  background: "white", 
                  color: "var(--pp-primary)",
                  border: "none"
                }}
              >
                <Users className="w-5 h-5" />
                Join Discord Community
              </Button>
              <Button 
                size="lg"
                variant="outline"
                className="gap-2 hover-scale"
                style={{ 
                  background: "transparent", 
                  color: "white",
                  borderColor: "white"
                }}
              >
                📧 Email Support
              </Button>
            </div>
            <div className="flex gap-6 justify-center flex-wrap mt-8">
              {[
                { label: "support@predictplus.com", icon: "📧" },
                { label: "Live Chat Available", icon: "💬" },
                { label: "Response Time: < 1 hour", icon: "⚡" },
              ].map((item, idx) => (
                <div key={idx} className="flex items-center gap-2 text-white/90">
                  <span className="text-xl">{item.icon}</span>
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
