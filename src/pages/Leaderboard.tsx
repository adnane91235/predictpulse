import React, { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

interface LeaderboardRow {
  rank: number;
  user_id: string;
  username: string;
  avatar_url?: string;
  total_pnl: number;
  total_volume: number;
  trades_count: number;
  wins_count: number;
}

export default function Leaderboard(){
  const [rows, setRows] = useState<LeaderboardRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    setLoading(true);
    
    // Get all users with their trading stats
    const { data: usersData, error: usersError } = await supabase
      .from('users')
      .select('id, username, avatar_url, balance_usd');
    
    if (usersError) {
      console.error('Error fetching users:', usersError);
      setLoading(false);
      return;
    }

    // Get trading stats for each user
    const leaderboardData = await Promise.all(
      (usersData || []).map(async (user) => {
        const { data: trades } = await supabase
          .from('trades')
          .select('cost_usd, side, price, shares')
          .eq('user_id', user.id);

        let totalPnl = 0;
        let totalVolume = 0;
        let winsCount = 0;

        if (trades) {
          trades.forEach((trade) => {
            totalVolume += Math.abs(trade.cost_usd);
            // Simple PnL calculation (this would need to be more sophisticated in production)
            if (trade.side.includes('BUY')) {
              totalPnl -= trade.cost_usd;
            } else {
              totalPnl += trade.cost_usd;
            }
            if (trade.cost_usd > 0) winsCount++;
          });
        }

        return {
          user_id: user.id,
          username: user.username,
          avatar_url: user.avatar_url,
          total_pnl: totalPnl,
          total_volume: totalVolume,
          trades_count: trades?.length || 0,
          wins_count: winsCount,
        };
      })
    );

    // Sort by total PnL and add rank
    const sortedData = leaderboardData
      .sort((a, b) => b.total_pnl - a.total_pnl)
      .map((row, index) => ({
        ...row,
        rank: index + 1
      }))
      .slice(0, 50); // Top 50

    setRows(sortedData);
    setLoading(false);
  };

  const getWinRate = (wins: number, total: number) => {
    if (total === 0) return 0;
    return Math.round((wins / total) * 100);
  };

  return (
    <div className="container section" style={{display:"grid",gap:16}}>
      <h2 style={{margin:0,fontSize:"24px",fontWeight:700}}>Leaderboard</h2>
      <p style={{margin:0,color:"var(--pp-text-secondary)",fontSize:"14px"}}>
        Top traders ranked by profit & loss
      </p>
      
      <div className="card" style={{padding:16,overflowX:"auto"}}>
        {loading ? (
          <div style={{padding:40,textAlign:"center",color:"var(--pp-text-secondary)"}}>
            Loading leaderboard...
          </div>
        ) : rows.length === 0 ? (
          <div style={{padding:40,textAlign:"center",color:"var(--pp-muted)"}}>
            No trading data yet. Be the first to trade!
          </div>
        ) : (
          <table style={{width:"100%",borderCollapse:"collapse"}}>
            <thead style={{borderBottom:"2px solid var(--pp-line)"}}>
              <tr>
                <th align="left" style={{padding:"12px 8px",fontSize:"12px",fontWeight:600,color:"var(--pp-text-secondary)",textTransform:"uppercase",letterSpacing:"0.5px"}}>Rank</th>
                <th align="left" style={{padding:"12px 8px",fontSize:"12px",fontWeight:600,color:"var(--pp-text-secondary)",textTransform:"uppercase",letterSpacing:"0.5px"}}>Trader</th>
                <th align="right" style={{padding:"12px 8px",fontSize:"12px",fontWeight:600,color:"var(--pp-text-secondary)",textTransform:"uppercase",letterSpacing:"0.5px"}}>PnL</th>
                <th align="right" style={{padding:"12px 8px",fontSize:"12px",fontWeight:600,color:"var(--pp-text-secondary)",textTransform:"uppercase",letterSpacing:"0.5px"}}>Win Rate</th>
                <th align="right" style={{padding:"12px 8px",fontSize:"12px",fontWeight:600,color:"var(--pp-text-secondary)",textTransform:"uppercase",letterSpacing:"0.5px"}}>Volume</th>
                <th align="right" style={{padding:"12px 8px",fontSize:"12px",fontWeight:600,color:"var(--pp-text-secondary)",textTransform:"uppercase",letterSpacing:"0.5px"}}>Trades</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(r=> (
                <tr key={r.rank} style={{borderBottom:"1px solid var(--pp-line)",transition:"background 0.2s"}} onMouseEnter={(e) => e.currentTarget.style.background = "var(--pp-chip)"} onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}>
                  <td style={{padding:"12px 8px"}}>
                    <span style={{
                      display:"inline-flex",
                      alignItems:"center",
                      justifyContent:"center",
                      width:"28px",
                      height:"28px",
                      borderRadius:"50%",
                      background: r.rank <= 3 ? "var(--pp-primary-ink)" : "var(--pp-chip)",
                      color: r.rank <= 3 ? "var(--pp-primary)" : "var(--pp-text)",
                      fontSize:"13px",
                      fontWeight:700
                    }}>
                      {r.rank}
                    </span>
                  </td>
                  <td style={{padding:"12px 8px"}}>
                    <div style={{display:"flex",alignItems:"center",gap:"10px"}}>
                      <div style={{
                        width:"36px",
                        height:"36px",
                        borderRadius:"50%",
                        border:"2px solid var(--pp-line)",
                        background: r.avatar_url ? "transparent" : "var(--pp-chip)",
                        overflow:"hidden",
                        flexShrink:0,
                        display:"flex",
                        alignItems:"center",
                        justifyContent:"center"
                      }}>
                        {r.avatar_url ? (
                          <img 
                            src={r.avatar_url} 
                            alt={`${r.username} avatar`}
                            style={{width:"100%",height:"100%",objectFit:"cover"}}
                          />
                        ) : (
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{color:"var(--pp-text-secondary)"}}>
                            <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path>
                            <circle cx="12" cy="7" r="4"></circle>
                          </svg>
                        )}
                      </div>
                      <span style={{fontWeight:600,fontSize:"14px"}}>@{r.username}</span>
                    </div>
                  </td>
                  <td align="right" style={{padding:"12px 8px",color:r.total_pnl>=0?"var(--pp-positive)":"var(--pp-negative)",fontWeight:600,fontSize:"14px"}}>
                    {r.total_pnl>=0?"+":""}${r.total_pnl.toFixed(2)}
                  </td>
                  <td align="right" style={{padding:"12px 8px",fontSize:"14px",fontWeight:500}}>
                    {getWinRate(r.wins_count, r.trades_count)}%
                  </td>
                  <td align="right" style={{padding:"12px 8px",fontSize:"14px",fontWeight:500}}>
                    ${r.total_volume.toLocaleString(undefined, {maximumFractionDigits:0})}
                  </td>
                  <td align="right" style={{padding:"12px 8px",fontSize:"14px",fontWeight:500,color:"var(--pp-text-secondary)"}}>
                    {r.trades_count}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
