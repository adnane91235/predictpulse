import React from "react";
import {useParams} from "react-router-dom";
import PriceChart from "../components/PriceChart";
import OrderBook from "../components/OrderBook";
import TradeTicket from "../components/TradeTicket";
import StatChip from "../components/StatChip";
import Comments from "../components/Comments";
import {fetchMarketDetail} from "../lib/apiClient";
import { useAuth } from "@/contexts/AuthContext";
import MarketDetailSkeleton from "../components/MarketDetailSkeleton";

export default function MarketDetail(){
  const {id}=useParams();
  const [m,setM]=React.useState<any>();
  const { user } = useAuth();
  
  React.useEffect(()=>{ if(id) fetchMarketDetail(id).then(setM); },[id]);
  
  if(!m) return <MarketDetailSkeleton />;
  
  return (
    <div className="container" style={{paddingTop:24,paddingBottom:48}}>
      <div style={{display:"flex",flexDirection:"column",gap:4,marginBottom:20}}>
        <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:4}}>
          <span style={{
            background:"var(--pp-chip)",
            padding:"4px 10px",
            borderRadius:"6px",
            fontSize:"13px",
            fontWeight:500,
            color:"var(--pp-text-secondary)"
          }}>{m.category}</span>
        </div>
        <h1 style={{
          margin:0,
          fontSize:"clamp(20px, 5vw, 28px)",
          fontWeight:600,
          lineHeight:"1.3",
          color:"var(--pp-text)"
        }}>{m.title}</h1>
        <div style={{display:"flex",gap:16,alignItems:"center",marginTop:8,flexWrap:"wrap"}}>
          <div style={{fontSize:"13px",color:"var(--pp-text-secondary)",display:"flex",alignItems:"center",gap:4}}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{opacity:0.5}}>
              <path d="M8 14A6 6 0 1 0 8 2a6 6 0 0 0 0 12z" stroke="currentColor" strokeWidth="1.5"/>
            </svg>
            ${m.volume.toLocaleString()} Vol.
          </div>
          <div style={{fontSize:"13px",color:"var(--pp-text-secondary)"}}>
            {new Date(m.endsAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
          </div>
        </div>
      </div>
      
      <div className="market-detail-grid" style={{display:"grid",gridTemplateColumns:"1fr 380px",gap:20}}>
        <div style={{display:"flex",flexDirection:"column",gap:20}}>
          <PriceChart/>
          <OrderBook bids={m.bids} asks={m.asks}/>
          <div className="card" style={{padding:20}}>
            <h3 style={{margin:"0 0 12px 0",fontSize:"16px",fontWeight:600,color:"var(--pp-text)"}}>About this market</h3>
            <p style={{margin:0,fontSize:"14px",lineHeight:"1.6",color:"var(--pp-text-secondary)"}}>{m.description}</p>
          </div>
          <Comments marketId={m.id} />
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:16}}>
          <TradeTicket marketId={m.id} currentPrice={m.yes} />
          <div className="card" style={{padding:16}}>
            <h4 style={{margin:"0 0 12px 0",fontSize:"14px",fontWeight:600,color:"var(--pp-text)"}}>Your position</h4>
            {user ? (
              <p style={{margin:0,fontSize:"13px",color:"var(--pp-text-secondary)",lineHeight:"1.5"}}>No position yet. Place a trade to get started!</p>
            ) : (
              <p style={{margin:0,fontSize:"13px",color:"var(--pp-text-secondary)",lineHeight:"1.5"}}>Connect wallet to view your exposure and PnL.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
