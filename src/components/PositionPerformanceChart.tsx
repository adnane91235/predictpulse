import { Card } from "@/components/ui/card";
import { BarChart3 } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, Brush } from "recharts";
import DateRangeFilter, { DateRange } from "./DateRangeFilter";
import PositionChartTooltip from "./PositionChartTooltip";
import { useState } from "react";

interface Position {
  marketId: string;
  unrealizedPnlUsd: number;
  yesShares: number;
  noShares: number;
  mtmUsd: number;
  market: {
    title: string;
  };
}

interface PositionPerformanceChartProps {
  positions: Position[];
}

export default function PositionPerformanceChart({ positions }: PositionPerformanceChartProps) {
  const [dateRange, setDateRange] = useState<DateRange>("30d");

  const getTopPositionsCount = () => {
    const countMap = { "7d": 5, "30d": 8, "90d": 10, "all": 12 } as const;
    return countMap[dateRange];
  };

  // Get top positions by absolute P&L value (count varies by date range)
  const chartData = positions
    .sort((a, b) => Math.abs(b.unrealizedPnlUsd) - Math.abs(a.unrealizedPnlUsd))
    .slice(0, getTopPositionsCount())
    .map(p => {
      const shares = p.yesShares > 0 ? p.yesShares : p.noShares;
      return {
        market: p.market?.title?.slice(0, 30) + (p.market?.title?.length > 30 ? '...' : '') || `Market #${p.marketId.slice(0, 8)}`,
        pnl: p.unrealizedPnlUsd,
        fullMarketTitle: p.market?.title || `Market #${p.marketId.slice(0, 8)}`,
        shares,
        mtmValue: p.mtmUsd,
      };
    });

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
          <BarChart3 size={20} />
          Top Positions by Performance
        </h2>
        <DateRangeFilter selected={dateRange} onChange={setDateRange} />
      </div>
      
      <ResponsiveContainer width="100%" height={350}>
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
          <Tooltip content={<PositionChartTooltip />} />
          <Bar dataKey="pnl" radius={[0, 4, 4, 0]}>
            {chartData.map((entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={entry.pnl >= 0 ? "var(--pp-positive)" : "var(--pp-negative)"} 
              />
            ))}
          </Bar>
          <Brush 
            dataKey="market"
            height={30}
            stroke="var(--pp-primary)"
            fill="var(--pp-surface-elevated)"
            travellerWidth={10}
            startIndex={0}
            endIndex={Math.min(chartData.length - 1, 5)}
          />
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
}
