import { Card } from "@/components/ui/card";
import { BarChart3 } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";

interface Position {
  marketId: string;
  unrealizedPnlUsd: number;
  market: {
    title: string;
  };
}

interface PositionPerformanceChartProps {
  positions: Position[];
}

export default function PositionPerformanceChart({ positions }: PositionPerformanceChartProps) {
  // Get top 8 positions by absolute P&L value
  const chartData = positions
    .sort((a, b) => Math.abs(b.unrealizedPnlUsd) - Math.abs(a.unrealizedPnlUsd))
    .slice(0, 8)
    .map(p => ({
      market: p.market?.title?.slice(0, 30) + (p.market?.title?.length > 30 ? '...' : '') || `Market #${p.marketId.slice(0, 8)}`,
      pnl: p.unrealizedPnlUsd,
    }));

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
        <BarChart3 size={20} />
        Top Positions by Performance
      </h2>
      
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData} layout="horizontal">
          <CartesianGrid strokeDasharray="3 3" stroke="var(--pp-line)" />
          <XAxis 
            type="number"
            stroke="var(--pp-text-secondary)"
            style={{ fontSize: 12 }}
            tickFormatter={(value) => `$${value.toFixed(0)}`}
          />
          <YAxis 
            type="category"
            dataKey="market" 
            stroke="var(--pp-text-secondary)"
            style={{ fontSize: 11 }}
            width={120}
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
          <Bar dataKey="pnl" radius={[0, 4, 4, 0]}>
            {chartData.map((entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={entry.pnl >= 0 ? "var(--pp-positive)" : "var(--pp-negative)"} 
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
}
