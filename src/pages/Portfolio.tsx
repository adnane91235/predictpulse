import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchPortfolio } from "../lib/apiClient";
import { usd } from "../lib/format";
import { useAuth } from "@/contexts/AuthContext";
import WalletConnect from "@/components/WalletConnect";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowUpRight, ArrowDownRight, TrendingUp, DollarSign, Percent, Activity } from "lucide-react";
import PortfolioPnLChart from "@/components/PortfolioPnLChart";
import PositionPerformanceChart from "@/components/PositionPerformanceChart";

interface EnrichedPosition {
  marketId: string;
  outcomeKey: string;
  shares: number;
  mtmUsd: number;
  unrealizedPnlUsd: number;
  market: {
    title: string;
    category: string;
    ends_at: string;
    status: string;
  };
}

interface Trade {
  id: string;
  created_at: string;
  market_id: string;
  side: string;
  shares: number;
  price: number;
  cost_usd: number;
}

export default function Portfolio() {
  const { user, accessToken } = useAuth();
  const [positions, setPositions] = useState<EnrichedPosition[]>([]);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user && accessToken) {
      setLoading(true);
      Promise.all([
        fetchPortfolio(user.id, accessToken),
        fetch(`${import.meta.env.VITE_SUPABASE_URL}/rest/v1/trades?user_id=eq.${user.id}&order=created_at.desc&limit=20`, {
          headers: {
            'apikey': import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
            'Authorization': `Bearer ${accessToken}`,
          }
        }).then(r => r.json())
      ]).then(([posData, tradesData]) => {
        setPositions(posData.map(p => ({
          ...p,
          market: p.market || { title: '', category: '', ends_at: '', status: '' }
        })));
        setTrades(tradesData);
      }).finally(() => setLoading(false));
    }
  }, [user, accessToken]);

  if (!user) {
    return <WalletConnect />;
  }

  const totalValue = Number(user.balanceUsd);
  const totalPositionValue = positions.reduce((sum, p) => sum + p.mtmUsd, 0);
  const totalUnrealizedPnl = positions.reduce((sum, p) => sum + p.unrealizedPnlUsd, 0);
  const totalSpent = trades.reduce((sum, t) => sum + Number(t.cost_usd), 0);
  const winningPositions = positions.filter(p => p.unrealizedPnlUsd > 0).length;
  const totalPositions = positions.length;
  const winRate = totalPositions > 0 ? ((winningPositions / totalPositions) * 100).toFixed(1) : "0.0";

  return (
    <div className="container section" style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div>
        <h1 style={{ 
          margin: 0, 
          fontSize: 32, 
          fontFamily: "Inter Tight", 
          fontWeight: 800,
          color: "var(--pp-text)"
        }}>
          Portfolio
        </h1>
        <p style={{ margin: "8px 0 0 0", color: "var(--pp-text-secondary)" }}>
          Track your positions, performance, and trading history
        </p>
      </div>

      {/* Stats Grid */}
      <div style={{ 
        display: "grid", 
        gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", 
        gap: 16 
      }}>
        <Card style={{ padding: 20, background: "var(--pp-card)", border: "1px solid var(--pp-line)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
            <div style={{ 
              width: 40, 
              height: 40, 
              borderRadius: 8, 
              background: "var(--pp-primary-ink)", 
              display: "flex", 
              alignItems: "center", 
              justifyContent: "center" 
            }}>
              <DollarSign size={20} style={{ color: "var(--pp-primary)" }} />
            </div>
            <span style={{ fontSize: 14, color: "var(--pp-text-secondary)" }}>Available Balance</span>
          </div>
          <div style={{ fontSize: 28, fontWeight: 700, color: "var(--pp-text)" }}>
            {usd(totalValue)}
          </div>
        </Card>

        <Card style={{ padding: 20, background: "var(--pp-card)", border: "1px solid var(--pp-line)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
            <div style={{ 
              width: 40, 
              height: 40, 
              borderRadius: 8, 
              background: "var(--pp-positive-light)", 
              display: "flex", 
              alignItems: "center", 
              justifyContent: "center" 
            }}>
              <TrendingUp size={20} style={{ color: "var(--pp-positive)" }} />
            </div>
            <span style={{ fontSize: 14, color: "var(--pp-text-secondary)" }}>Position Value</span>
          </div>
          <div style={{ fontSize: 28, fontWeight: 700, color: "var(--pp-text)" }}>
            {usd(totalPositionValue)}
          </div>
        </Card>

        <Card style={{ padding: 20, background: "var(--pp-card)", border: "1px solid var(--pp-line)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
            <div style={{ 
              width: 40, 
              height: 40, 
              borderRadius: 8, 
              background: totalUnrealizedPnl >= 0 ? "var(--pp-positive-light)" : "var(--pp-negative-light)",
              display: "flex", 
              alignItems: "center", 
              justifyContent: "center" 
            }}>
              {totalUnrealizedPnl >= 0 ? (
                <ArrowUpRight size={20} style={{ color: "var(--pp-positive)" }} />
              ) : (
                <ArrowDownRight size={20} style={{ color: "var(--pp-negative)" }} />
              )}
            </div>
            <span style={{ fontSize: 14, color: "var(--pp-text-secondary)" }}>Unrealized P&L</span>
          </div>
          <div style={{ 
            fontSize: 28, 
            fontWeight: 700, 
            color: totalUnrealizedPnl >= 0 ? "var(--pp-positive)" : "var(--pp-negative)"
          }}>
            {totalUnrealizedPnl >= 0 ? "+" : ""}{usd(totalUnrealizedPnl)}
          </div>
        </Card>

        <Card style={{ padding: 20, background: "var(--pp-card)", border: "1px solid var(--pp-line)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
            <div style={{ 
              width: 40, 
              height: 40, 
              borderRadius: 8, 
              background: "var(--pp-chip)", 
              display: "flex", 
              alignItems: "center", 
              justifyContent: "center" 
            }}>
              <Percent size={20} style={{ color: "var(--pp-primary)" }} />
            </div>
            <span style={{ fontSize: 14, color: "var(--pp-text-secondary)" }}>Win Rate</span>
          </div>
          <div style={{ fontSize: 28, fontWeight: 700, color: "var(--pp-text)" }}>
            {winRate}%
          </div>
          <div style={{ fontSize: 12, color: "var(--pp-muted)", marginTop: 4 }}>
            {winningPositions} of {totalPositions} positions
          </div>
        </Card>
      </div>

      {/* Charts */}
      {!loading && (trades.length > 0 || positions.length > 0) && (
        <div style={{ 
          display: "grid", 
          gridTemplateColumns: "repeat(auto-fit, minmax(500px, 1fr))", 
          gap: 16 
        }}>
          {trades.length > 0 && <PortfolioPnLChart trades={trades} />}
          {positions.length > 0 && <PositionPerformanceChart positions={positions} />}
        </div>
      )}

      {/* Open Positions */}
      <Card style={{ padding: 24, background: "var(--pp-card)", border: "1px solid var(--pp-line)" }}>
        <h2 style={{ 
          margin: "0 0 16px 0", 
          fontSize: 20, 
          fontWeight: 700,
          color: "var(--pp-text)",
          display: "flex",
          alignItems: "center",
          gap: 8
        }}>
          <Activity size={20} />
          Open Positions
        </h2>
        
        {loading ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {[1, 2, 3].map(i => (
              <Skeleton key={i} style={{ height: 60, width: "100%", borderRadius: 8 }} />
            ))}
          </div>
        ) : positions.length === 0 ? (
          <div style={{ 
            padding: 60, 
            textAlign: "center",
            borderRadius: 8,
            background: "var(--pp-surface-elevated)"
          }}>
            <Activity size={48} style={{ color: "var(--pp-muted)", margin: "0 auto 16px" }} />
            <p style={{ color: "var(--pp-text-secondary)", margin: 0, fontSize: 16 }}>
              No open positions yet
            </p>
            <p style={{ color: "var(--pp-muted)", fontSize: 14, marginTop: 8 }}>
              Start trading to build your portfolio!
            </p>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Market</TableHead>
                  <TableHead>Side</TableHead>
                  <TableHead className="text-right">Shares</TableHead>
                  <TableHead className="text-right">Value</TableHead>
                  <TableHead className="text-right">P&L</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {positions.map((p, i) => {
                  const outcomeDisplay = p.outcomeKey || "UNKNOWN";
                  const shares = p.shares || 0;
                  const pnlPercent = ((p.unrealizedPnlUsd / (p.mtmUsd - p.unrealizedPnlUsd)) * 100).toFixed(1);
                  
                  return (
                    <TableRow key={i}>
                      <TableCell>
                        <Link 
                          to={`/market/${p.marketId}`}
                          style={{ 
                            color: "var(--pp-primary)", 
                            fontWeight: 500,
                            textDecoration: "none"
                          }}
                        >
                          {p.market?.title || `Market #${p.marketId.slice(0, 8)}`}
                        </Link>
                      </TableCell>
                      <TableCell>
                        <span style={{
                          padding: "4px 10px",
                          borderRadius: 6,
                          fontSize: 12,
                          fontWeight: 600,
                          background: outcomeDisplay === "YES" ? "var(--pp-positive-light)" : "var(--pp-negative-light)",
                          color: outcomeDisplay === "YES" ? "var(--pp-positive)" : "var(--pp-negative)"
                        }}>
                          {outcomeDisplay}
                        </span>
                      </TableCell>
                      <TableCell className="text-right" style={{ fontWeight: 500 }}>
                        {Number(shares).toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right" style={{ fontWeight: 500 }}>
                        {usd(p.mtmUsd)}
                      </TableCell>
                      <TableCell className="text-right">
                        <div style={{ 
                          color: p.unrealizedPnlUsd >= 0 ? "var(--pp-positive)" : "var(--pp-negative)",
                          fontWeight: 600
                        }}>
                          {p.unrealizedPnlUsd >= 0 ? "+" : ""}{usd(p.unrealizedPnlUsd)}
                        </div>
                        <div style={{ fontSize: 12, color: "var(--pp-muted)" }}>
                          {pnlPercent}%
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>

      {/* Trade History */}
      <Card style={{ padding: 24, background: "var(--pp-card)", border: "1px solid var(--pp-line)" }}>
        <h2 style={{ 
          margin: "0 0 16px 0", 
          fontSize: 20, 
          fontWeight: 700,
          color: "var(--pp-text)"
        }}>
          Recent Trades
        </h2>
        
        {loading ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {[1, 2, 3, 4].map(i => (
              <Skeleton key={i} style={{ height: 50, width: "100%", borderRadius: 8 }} />
            ))}
          </div>
        ) : trades.length === 0 ? (
          <div style={{ 
            padding: 60, 
            textAlign: "center",
            borderRadius: 8,
            background: "var(--pp-surface-elevated)"
          }}>
            <p style={{ color: "var(--pp-text-secondary)", margin: 0 }}>No trades yet</p>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Market</TableHead>
                  <TableHead>Side</TableHead>
                  <TableHead className="text-right">Shares</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                  <TableHead className="text-right">Cost</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {trades.map((trade) => {
                  const date = new Date(trade.created_at);
                  const formattedDate = date.toLocaleDateString('en-US', { 
                    month: 'short', 
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  });
                  
                  return (
                    <TableRow key={trade.id}>
                      <TableCell style={{ color: "var(--pp-muted)", fontSize: 13 }}>
                        {formattedDate}
                      </TableCell>
                      <TableCell>
                        <Link 
                          to={`/market/${trade.market_id}`}
                          style={{ 
                            color: "var(--pp-primary)",
                            textDecoration: "none"
                          }}
                        >
                          Market #{trade.market_id.slice(0, 8)}
                        </Link>
                      </TableCell>
                      <TableCell>
                        <span style={{
                          padding: "4px 10px",
                          borderRadius: 6,
                          fontSize: 12,
                          fontWeight: 600,
                          background: trade.side.includes("YES") ? "var(--pp-positive-light)" : "var(--pp-negative-light)",
                          color: trade.side.includes("YES") ? "var(--pp-positive)" : "var(--pp-negative)"
                        }}>
                          {trade.side}
                        </span>
                      </TableCell>
                      <TableCell className="text-right" style={{ fontWeight: 500 }}>
                        {Number(trade.shares).toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right" style={{ color: "var(--pp-text-secondary)" }}>
                        {(Number(trade.price) * 100).toFixed(1)}¢
                      </TableCell>
                      <TableCell className="text-right" style={{ fontWeight: 500 }}>
                        {usd(Number(trade.cost_usd))}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>
    </div>
  );
}
