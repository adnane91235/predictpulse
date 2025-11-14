import { Card } from "@/components/ui/card";
import { TrendingUp } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Brush } from "recharts";
import { subDays, isAfter } from "date-fns";
import DateRangeFilter, { DateRange } from "./DateRangeFilter";
import PnLChartTooltip from "./PnLChartTooltip";
import { useState } from "react";

interface Trade {
  created_at: string;
  cost_usd: number;
  side: string;
}

interface PortfolioPnLChartProps {
  trades: Trade[];
}

export default function PortfolioPnLChart({ trades }: PortfolioPnLChartProps) {
  const [dateRange, setDateRange] = useState<DateRange>("30d");

  const getFilteredTrades = () => {
    if (dateRange === "all") return trades;
    
    const daysMap = { "7d": 7, "30d": 30, "90d": 90 } as const;
    const cutoffDate = subDays(new Date(), daysMap[dateRange]);
    
    return trades.filter(trade => isAfter(new Date(trade.created_at), cutoffDate));
  };

  const filteredTrades = getFilteredTrades();

  // Aggregate trades by date to show cumulative P&L with detailed info
  const chartData = filteredTrades
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
    .reduce((acc, trade) => {
      const timestamp = trade.created_at;
      const date = new Date(timestamp).toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric' 
      });
      
      const lastPnL = acc.length > 0 ? acc[acc.length - 1].pnl : 0;
      const tradeCost = trade.side.includes("SELL") ? Number(trade.cost_usd) : -Number(trade.cost_usd);
      
      // Check if we already have an entry for this date
      const existingEntry = acc.find(entry => entry.date === date);
      if (existingEntry) {
        existingEntry.pnl += tradeCost;
        existingEntry.tradeCount += 1;
        existingEntry.timestamp = timestamp; // Update to latest trade timestamp
      } else {
        acc.push({
          date,
          pnl: lastPnL + tradeCost,
          timestamp,
          tradeCount: 1,
        });
      }
      
      return acc;
    }, [] as { date: string; pnl: number; timestamp: string; tradeCount: number }[]);

  if (chartData.length === 0) {
    return null;
  }

  return (
    <Card style={{ padding: 24, background: "var(--pp-card)", border: "1px solid var(--pp-line)" }}>
      <div style={{ 
        display: "flex", 
        justifyContent: "space-between", 
        alignItems: "center", 
        marginBottom: 20,
        flexWrap: "wrap",
        gap: 12
      }}>
        <h2 style={{ 
          margin: 0, 
          fontSize: 20, 
          fontWeight: 700,
          color: "var(--pp-text)",
          display: "flex",
          alignItems: "center",
          gap: 8
        }}>
          <TrendingUp size={20} />
          P&L Over Time
        </h2>
        <DateRangeFilter selected={dateRange} onChange={setDateRange} />
      </div>
      
      <ResponsiveContainer width="100%" height={350}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--pp-line)" />
          <XAxis 
            dataKey="date" 
            stroke="var(--pp-text-secondary)"
            style={{ fontSize: 12 }}
          />
          <YAxis 
            stroke="var(--pp-text-secondary)"
            style={{ fontSize: 12 }}
            tickFormatter={(value) => `$${value.toFixed(0)}`}
          />
          <Tooltip content={<PnLChartTooltip />} />
          <Line 
            type="monotone" 
            dataKey="pnl" 
            stroke="var(--pp-primary)" 
            strokeWidth={2}
            dot={{ fill: "var(--pp-primary)", r: 4 }}
          />
          <Brush 
            dataKey="date"
            height={30}
            stroke="var(--pp-primary)"
            fill="var(--pp-surface-elevated)"
            travellerWidth={10}
            style={{ fontSize: 10 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </Card>
  );
}
