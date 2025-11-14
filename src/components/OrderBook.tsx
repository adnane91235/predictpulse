import React from "react";
import { OrderRow, Outcome } from "../types/models";

export default function OrderBook({bids, asks, selectedOutcome}:{bids:OrderRow[]; asks:OrderRow[]; selectedOutcome?: Outcome | null}){
  const fmt=(n:number)=> (n*100).toFixed(1)+"%";
  
  // Safety check for undefined data
  const safeBids = bids || [];
  const safeAsks = asks || [];
  
  return (
    <div className="card" style={{padding:20,display:"flex",flexDirection:"column",gap:16}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <h3 style={{margin:0,fontSize:"16px",fontWeight:600,color:"var(--pp-text)"}}>Order Book</h3>
        {selectedOutcome && (
          <span style={{fontSize:"13px",color:"var(--pp-text-secondary)",fontWeight:500}}>
            {selectedOutcome.label}
          </span>
        )}
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20}}>
        <div style={{display:"flex",flexDirection:"column",gap:8}}>
          <div style={{fontSize:"12px",fontWeight:500,color:"var(--pp-text-secondary)",textTransform:"uppercase",letterSpacing:"0.5px"}}>Bids</div>
          <div style={{display:"flex",flexDirection:"column",gap:6}}>
            {safeBids.length === 0 ? (
              <div style={{fontSize:"13px",color:"var(--pp-muted)",padding:"8px 0"}}>No bids</div>
            ) : (
              safeBids.map((r,i)=> (
                <div key={i} style={{display:"flex",justifyContent:"space-between",fontSize:"13px",padding:"4px 0"}}>
                  <span style={{color:"var(--pp-positive)",fontWeight:500}}>{fmt(r.price)}</span>
                  <span style={{color:"var(--pp-text-secondary)"}}>{r.size.toLocaleString()}</span>
                </div>
              ))
            )}
          </div>
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:8}}>
          <div style={{fontSize:"12px",fontWeight:500,color:"var(--pp-text-secondary)",textTransform:"uppercase",letterSpacing:"0.5px"}}>Asks</div>
          <div style={{display:"flex",flexDirection:"column",gap:6}}>
            {safeAsks.length === 0 ? (
              <div style={{fontSize:"13px",color:"var(--pp-muted)",padding:"8px 0"}}>No asks</div>
            ) : (
              safeAsks.map((r,i)=> (
                <div key={i} style={{display:"flex",justifyContent:"space-between",fontSize:"13px",padding:"4px 0"}}>
                  <span style={{color:"var(--pp-negative)",fontWeight:500}}>{fmt(r.price)}</span>
                  <span style={{color:"var(--pp-text-secondary)"}}>{r.size.toLocaleString()}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
