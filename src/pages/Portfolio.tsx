import React from "react";
import {fetchPortfolio} from "../lib/apiClient";
import {usd} from "../lib/format";
import { useAuth } from "@/contexts/AuthContext";
import WalletConnect from "@/components/WalletConnect";

export default function Portfolio(){
  const { user } = useAuth();
  const [pos,setPos]=React.useState<any[]>([]);
  const [demoTrades, setDemoTrades] = React.useState<any[]>([]);
  const [demoPositions, setDemoPositions] = React.useState<any[]>([]);
  
  React.useEffect(()=>{ 
    if (user) {
      if (user.isDemoMode) {
        // Load demo data from localStorage
        const trades = JSON.parse(localStorage.getItem('predictplus_demo_trades') || '[]');
        const positions = JSON.parse(localStorage.getItem('predictplus_demo_positions') || '[]');
        setDemoTrades(trades);
        setDemoPositions(positions);
      } else {
        fetchPortfolio(user.id).then(setPos);
      }
    }
  },[user]);
  
  if (!user) {
    return <WalletConnect />;
  }
  
  const totalValue = Number(user.balanceUsd); 
  const totalSpent = demoTrades.reduce((sum, t) => sum + t.costUsd, 0);
  const pnl = user.isDemoMode ? totalValue + totalSpent - 1000 : 0;
  const winRate = 0; // TODO: Calculate from closed positions
  
  const displayPositions = user.isDemoMode ? demoPositions : pos;
  
  return (
    <div className="container section" style={{display:"grid",gap:16}}>
      <h2 style={{margin:0}}>Your Portfolio {user.isDemoMode && <span style={{fontSize:14,opacity:0.7}}>(Demo Mode)</span>}</h2>
      <div className="card" style={{padding:16,display:"grid",gap:12}}>
        <div style={{display:"flex",gap:16,flexWrap:"wrap"}}>
          <div>Available Balance: <strong>{usd(totalValue)}</strong></div>
          <div>Total Spent: <strong>{usd(totalSpent)}</strong></div>
          <div>Unrealized PnL: <strong style={{color: pnl >= 0 ? '#10b981' : '#ef4444'}}>{pnl >= 0 ? '+' : ''}{usd(pnl)}</strong></div>
          <div>Win Rate: <strong>{winRate}%</strong></div>
        </div>
      </div>
      
      {user.isDemoMode && (
        <div className="card" style={{padding:16}}>
          <h4 style={{marginTop:0}}>Demo Trade History</h4>
          {demoTrades.length === 0 ? (
            <div style={{padding: 40, textAlign: 'center', opacity: 0.6}}>
              <p>No demo trades yet</p>
              <p style={{fontSize: 14, marginTop: 8}}>Start trading to see your history!</p>
            </div>
          ) : (
            <div style={{overflowX: 'auto'}}>
              <table style={{width:"100%",borderCollapse:"collapse",fontSize:14}}>
                <thead style={{opacity:.8,borderBottom:'1px solid rgba(255,255,255,0.1)'}}>
                  <tr>
                    <th align="left" style={{padding:'8px 4px'}}>Time</th>
                    <th align="left" style={{padding:'8px 4px'}}>Market</th>
                    <th align="center" style={{padding:'8px 4px'}}>Side</th>
                    <th align="right" style={{padding:'8px 4px'}}>Shares</th>
                    <th align="right" style={{padding:'8px 4px'}}>Price</th>
                    <th align="right" style={{padding:'8px 4px'}}>Cost</th>
                  </tr>
                </thead>
                <tbody>
                  {[...demoTrades].reverse().map((trade, i) => (
                    <tr key={i} style={{borderBottom:'1px solid rgba(255,255,255,0.05)'}}>
                      <td style={{padding:'8px 4px',opacity:0.7}}>
                        {new Date(trade.createdAt).toLocaleString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </td>
                      <td style={{padding:'8px 4px',maxWidth:200,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>
                        {trade.marketTitle}
                      </td>
                      <td align="center" style={{padding:'8px 4px'}}>
                        <span style={{
                          padding:'2px 8px',
                          borderRadius:4,
                          fontSize:12,
                          fontWeight:600,
                          background: trade.side === 'yes' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                          color: trade.side === 'yes' ? '#10b981' : '#ef4444'
                        }}>
                          {trade.side.toUpperCase()}
                        </span>
                      </td>
                      <td align="right" style={{padding:'8px 4px'}}>{trade.shares}</td>
                      <td align="right" style={{padding:'8px 4px'}}>${trade.price.toFixed(4)}</td>
                      <td align="right" style={{padding:'8px 4px',fontWeight:600}}>${trade.costUsd.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
      
      <div className="card" style={{padding:16}}>
        <h4 style={{marginTop:0}}>Open Positions</h4>
        {displayPositions.length === 0 ? (
          <div style={{padding: 40, textAlign: 'center', opacity: 0.6}}>
            <p>No open positions yet</p>
            <p style={{fontSize: 14, marginTop: 8}}>Start trading to build your portfolio!</p>
          </div>
        ) : (
          <table style={{width:"100%",borderCollapse:"collapse"}}>
            <thead style={{opacity:.8}}>
              <tr>
                <th align="left">Market</th>
                <th align="left">Side</th>
                <th align="right">Shares</th>
                {!user.isDemoMode && <th align="right">Value</th>}
              </tr>
            </thead>
            <tbody>
              {displayPositions.map((p,i)=> (
                <tr key={i}>
                  <td>{user.isDemoMode ? p.marketTitle : `Market #${p.marketId.slice(0,8)}`}</td>
                  <td>{p.yesShares > 0 ? 'YES' : 'NO'}</td>
                  <td align="right">{p.yesShares > 0 ? p.yesShares : p.noShares}</td>
                  {!user.isDemoMode && <td align="right">${p.mtmUsd.toFixed(2)}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      
      {!user.isDemoMode && (
        <div className="card" style={{padding:16}}>
          <h4 style={{marginTop:0}}>Closed Positions</h4>
          <div style={{opacity:.8}}>History…</div>
        </div>
      )}
    </div>
  );
}
