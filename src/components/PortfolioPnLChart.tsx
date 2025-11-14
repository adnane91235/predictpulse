import { Card } from "@/components/ui/card";
import { TrendingUp } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

interface Trade {
  created_at: string;
  cost_usd: number;
  side: string;
}

interface PortfolioPnLChartProps {
  trades: Trade[];
}

export default function PortfolioPnLChart({ trades }: PortfolioPnLChartProps) {
  // Aggregate trades by date to show cumulative P&L
  const chartData = trades
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
    .reduce((acc, trade) => {
      const date = new Date(trade.created_at).toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric' 
      });
      
      const lastPnL = acc.length > 0 ? acc[acc.length - 1].pnl : 0;
      const tradeCost = trade.side.includes("SELL") ? Number(trade.cost_usd) : -Number(trade.cost_usd);
      
      acc.push({
        date,
        pnl: lastPnL + tradeCost,
      });
      
      return acc;
    }, [] as { date: string; pnl: number }[]);

  if (chartData.length === 0) {
    return null;
  }

  return (
    <Card style={{ padding: 24, background: "var(--pp-card)", border: "1px solid var(--pp-line)" }}>
      <h2 style={{ 
        margin: "0 0 20px 0", 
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
      
      <ResponsiveContainer width="100%" height={300}>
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
          <Tooltip
            contentStyle={{
              background: "var(--pp-card)",
              border: "1px solid var(--pp-line)",
              borderRadius: 8,
              color: "var(--pp-text)"
            }}
            formatter={(value: number) => [`$${value.toFixed(2)}`, "P&L"]}
          />
          <Line 
            type="monotone" 
            dataKey="pnl" 
            stroke="var(--pp-primary)" 
            strokeWidth={2}
            dot={{ fill: "var(--pp-primary)", r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </Card>
  );
}
