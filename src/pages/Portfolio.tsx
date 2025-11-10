import React from "react";
import {fetchPortfolio} from "../lib/api";
import {usd} from "../lib/format";

export default function Portfolio(){
  const [pos,setPos]=React.useState<any[]>([]);
  React.useEffect(()=>{ fetchPortfolio().then(setPos); },[]);
  const totalValue = 12430; const pnl = 640; const winRate = 58;
  return (
    <div className="container section" style={{display:"grid",gap:16}}>
      <h2 style={{margin:0}}>Your Portfolio</h2>
      <div className="card" style={{padding:16,display:"grid",gap:12}}>
        <div style={{display:"flex",gap:16,flexWrap:"wrap"}}>
          <div>Total Value: <strong>{usd(totalValue)}</strong></div>
          <div>Unrealized PnL: <strong>+{usd(pnl)}</strong></div>
          <div>Win Rate: <strong>{winRate}%</strong></div>
        </div>
      </div>
      <div className="card" style={{padding:16}}>
        <h4 style={{marginTop:0}}>Open Positions</h4>
        <table style={{width:"100%",borderCollapse:"collapse"}}>
          <thead style={{opacity:.8}}>
            <tr><th align="left">Market</th><th align="left">Side</th><th align="right">Avg Price</th><th align="right">Shares</th><th align="right">PnL</th></tr>
          </thead>
          <tbody>
            {pos.map((p,i)=> (
              <tr key={i}>
                <td>#{p.marketId}</td>
                <td>{p.side}</td>
                <td align="right">{(p.avgPrice*100).toFixed(1)}%</td>
                <td align="right">{p.shares}</td>
                <td align="right" style={{color:p.pnl>=0?"var(--pp-positive)":"var(--pp-negative)"}}>{p.pnl>=0?"+":""}${p.pnl.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="card" style={{padding:16}}>
        <h4 style={{marginTop:0}}>Closed Positions</h4>
        <div style={{opacity:.8}}>History…</div>
      </div>
    </div>
  );
}
