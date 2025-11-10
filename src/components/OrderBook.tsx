import React from "react";
import { OrderRow } from "../types/models";

export default function OrderBook({bids,asks}:{bids:OrderRow[];asks:OrderRow[]}){
  const fmt=(n:number)=> (n*100).toFixed(1)+"%";
  
  // Safety check for undefined data
  const safeBids = bids || [];
  const safeAsks = asks || [];
  
  return (
    <div className="card" style={{padding:16,display:"grid",gap:12}}>
      <h4 style={{margin:0}}>Order Book</h4>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
        <div>
          <div style={{opacity:.7,marginBottom:6}}>Bids (Yes)</div>
          <div style={{display:"grid",gap:6}}>
            {safeBids.map((r,i)=> (
              <div key={i} style={{display:"flex",justifyContent:"space-between"}}>
                <span>{fmt(r.price)}</span><span>{r.size.toLocaleString()} shares</span>
              </div>
            ))}
          </div>
        </div>
        <div>
          <div style={{opacity:.7,marginBottom:6}}>Asks (Yes)</div>
          <div style={{display:"grid",gap:6}}>
            {safeAsks.map((r,i)=> (
              <div key={i} style={{display:"flex",justifyContent:"space-between"}}>
                <span>{fmt(r.price)}</span><span>{r.size.toLocaleString()} shares</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
