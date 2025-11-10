import React from "react";

const rows = Array.from({length:20}).map((_,i)=>({
  rank:i+1, handle:`trader${i+1}`, pnl:(Math.random()-0.4)*5000, win: 45+Math.floor(Math.random()*30), volume: 10000+Math.floor(Math.random()*50000)
}));

export default function Leaderboard(){
  return (
    <div className="container section" style={{display:"grid",gap:16}}>
      <h2 style={{margin:0}}>Leaderboard</h2>
      <div className="card" style={{padding:16,overflowX:"auto"}}>
        <table style={{width:"100%",borderCollapse:"collapse"}}>
          <thead style={{opacity:.8}}>
            <tr>
              <th align="left">Rank</th>
              <th align="left">Handle</th>
              <th align="right">PnL</th>
              <th align="right">Win %</th>
              <th align="right">Volume</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(r=> (
              <tr key={r.rank}>
                <td>{r.rank}</td>
                <td>@{r.handle}</td>
                <td align="right" style={{color:r.pnl>=0?"var(--pp-positive)":"var(--pp-negative)"}}>{r.pnl>=0?"+":""}${r.pnl.toFixed(2)}</td>
                <td align="right">{r.win}%</td>
                <td align="right">${r.volume.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
