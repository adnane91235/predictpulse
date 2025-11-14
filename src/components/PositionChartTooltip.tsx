interface PositionChartTooltipProps {
  active?: boolean;
  payload?: Array<{
    value: number;
    payload: {
      market: string;
      pnl: number;
      fullMarketTitle?: string;
      shares?: number;
      mtmValue?: number;
    };
  }>;
}

export default function PositionChartTooltip({ active, payload }: PositionChartTooltipProps) {
  if (!active || !payload || !payload.length) return null;

  const data = payload[0].payload;
  const pnlValue = data.pnl;
  const isPositive = pnlValue >= 0;
  const pnlPercent = data.mtmValue ? ((pnlValue / (data.mtmValue - pnlValue)) * 100).toFixed(1) : null;

  return (
    <div style={{
      background: "var(--pp-card)",
      border: "1px solid var(--pp-line)",
      borderRadius: 12,
      padding: "12px 16px",
      boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
      minWidth: 220,
      maxWidth: 320,
    }}>
      <div style={{
        fontSize: 13,
        fontWeight: 600,
        color: "var(--pp-text)",
        marginBottom: 8,
        borderBottom: "1px solid var(--pp-line)",
        paddingBottom: 6,
        lineHeight: 1.3,
      }}>
        {data.fullMarketTitle || data.market}
      </div>
      
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
          <span style={{ fontSize: 12, color: "var(--pp-text-secondary)" }}>
            Unrealized P&L
          </span>
          <span style={{
            fontSize: 14,
            fontWeight: 700,
            color: isPositive ? "var(--pp-positive)" : "var(--pp-negative)",
          }}>
            {isPositive ? "+" : ""}${pnlValue.toFixed(2)}
          </span>
        </div>

        {pnlPercent && (
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
            <span style={{ fontSize: 12, color: "var(--pp-text-secondary)" }}>
              Return
            </span>
            <span style={{
              fontSize: 12,
              fontWeight: 600,
              color: isPositive ? "var(--pp-positive)" : "var(--pp-negative)",
            }}>
              {isPositive ? "+" : ""}{pnlPercent}%
            </span>
          </div>
        )}

        {data.mtmValue && (
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
            <span style={{ fontSize: 12, color: "var(--pp-text-secondary)" }}>
              Position Value
            </span>
            <span style={{ fontSize: 12, fontWeight: 600, color: "var(--pp-text)" }}>
              ${data.mtmValue.toFixed(2)}
            </span>
          </div>
        )}

        {data.shares && (
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
            <span style={{ fontSize: 12, color: "var(--pp-text-secondary)" }}>
              Shares
            </span>
            <span style={{ fontSize: 12, fontWeight: 600, color: "var(--pp-text)" }}>
              {data.shares.toFixed(2)}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
