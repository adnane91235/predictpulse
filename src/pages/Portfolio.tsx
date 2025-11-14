import React from "react";
import {fetchPortfolio} from "../lib/apiClient";
import {usd} from "../lib/format";
import { useAuth } from "@/contexts/AuthContext";
import WalletConnect from "@/components/WalletConnect";

export default function Portfolio(){
  const { user, accessToken } = useAuth();
  const [pos,setPos]=React.useState<any[]>([]);
  
  React.useEffect(()=>{ 
    if (user && accessToken) {
      fetchPortfolio(user.id, accessToken).then(setPos);
    }
  },[user, accessToken]);
  
  if (!user) {
    return <WalletConnect />;
  }
  
  const totalValue = Number(user.balanceUsd); 
  const totalSpent = 0; // TODO: Calculate from trade history
  const pnl = 0; // TODO: Calculate from positions
  const winRate = 0; // TODO: Calculate from closed positions
  
  return (
    <div className="container section" style={{display:"grid",gap:16}}>
      <h2 style={{margin:0}}>Your Portfolio</h2>
      <div className="card" style={{padding:16,display:"grid",gap:12}}>
        <div style={{display:"flex",gap:16,flexWrap:"wrap"}}>
          <div>Available Balance: <strong>{usd(totalValue)}</strong></div>
          <div>Total Spent: <strong>{usd(totalSpent)}</strong></div>
          <div>Unrealized PnL: <strong style={{color: pnl >= 0 ? '#10b981' : '#ef4444'}}>{pnl >= 0 ? '+' : ''}{usd(pnl)}</strong></div>
          <div>Win Rate: <strong>{winRate}%</strong></div>
        </div>
      </div>
      
      <div className="card" style={{padding:16}}>
        <h4 style={{marginTop:0}}>Open Positions</h4>
        {pos.length === 0 ? (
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
                <th align="right">Value</th>
              </tr>
            </thead>
            <tbody>
              {pos.map((p,i)=> (
                <tr key={i}>
                  <td>Market #{p.marketId.slice(0,8)}</td>
                  <td>{p.yesShares > 0 ? 'YES' : 'NO'}</td>
                  <td align="right">{p.yesShares > 0 ? p.yesShares : p.noShares}</td>
                  <td align="right">${p.mtmUsd.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      
      <div className="card" style={{padding:16}}>
        <h4 style={{marginTop:0}}>Closed Positions</h4>
        <div style={{opacity:.8}}>History…</div>
      </div>
    </div>
  );
}
