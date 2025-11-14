import { format } from "date-fns";

interface PnLChartTooltipProps {
  active?: boolean;
  payload?: Array<{
    value: number;
    payload: {
      date: string;
      pnl: number;
      timestamp: string;
      tradeCount: number;
    };
  }>;
}

export default function PnLChartTooltip({ active, payload }: PnLChartTooltipProps) {
  if (!active || !payload || !payload.length) return null;

  const data = payload[0].payload;
  const pnlValue = data.pnl;
  const isPositive = pnlValue >= 0;

  return (
    <div style={{
      background: "var(--pp-card)",
      border: "1px solid var(--pp-line)",
      borderRadius: 12,
      padding: "12px 16px",
      boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
      minWidth: 180,
    }}>
      <div style={{
        fontSize: 13,
        fontWeight: 600,
        color: "var(--pp-text)",
        marginBottom: 8,
        borderBottom: "1px solid var(--pp-line)",
        paddingBottom: 6,
      }}>
        {data.timestamp ? format(new Date(data.timestamp), "MMM d, yyyy 'at' h:mm a") : data.date}
      </div>
      
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
          <span style={{ fontSize: 12, color: "var(--pp-text-secondary)" }}>
            Cumulative P&L
          </span>
          <span style={{
            fontSize: 14,
            fontWeight: 700,
            color: isPositive ? "var(--pp-positive)" : "var(--pp-negative)",
          }}>
            {isPositive ? "+" : ""}${pnlValue.toFixed(2)}
          </span>
        </div>

        {data.tradeCount > 0 && (
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
            <span style={{ fontSize: 12, color: "var(--pp-text-secondary)" }}>
              Trades
            </span>
            <span style={{ fontSize: 12, fontWeight: 600, color: "var(--pp-text)" }}>
              {data.tradeCount}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
