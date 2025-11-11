import React from "react";
import {useParams} from "react-router-dom";
import PriceChart from "../components/PriceChart";
import OrderBook from "../components/OrderBook";
import TradeTicket from "../components/TradeTicket";
import StatChip from "../components/StatChip";
import Comments from "../components/Comments";
import {fetchMarketDetail} from "../lib/apiClient";
import { useAuth } from "@/contexts/AuthContext";

export default function MarketDetail(){
  const {id}=useParams();
  const [m,setM]=React.useState<any>();
  const { user } = useAuth();
  
  React.useEffect(()=>{ if(id) fetchMarketDetail(id).then(setM); },[id]);
  if(!m) return <div className="container section">Loading…</div>
  return (
    <div className="container section" style={{display:"grid",gap:16}}>
      <div style={{display:"flex",gap:12,alignItems:"center",flexWrap:"wrap"}}>
        <span style={{background:"var(--pp-chip)",padding:"6px 10px",borderRadius:"999px"}}>{m.category}</span>
        <h2 style={{margin:"0 8px 0 0"}}>{m.title}</h2>
        <StatChip label="Volume" value={"$"+m.volume.toLocaleString()}/>
        <StatChip label="Open Interest" value={"$"+m.oi.toLocaleString()}/>
        <StatChip label="Ends" value={new Date(m.endsAt).toLocaleDateString()}/>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"2fr 1fr",gap:16}}>
        <div style={{display:"grid",gap:16}}>
          <PriceChart/>
          <OrderBook bids={m.bids} asks={m.asks}/>
          <div className="card" style={{padding:16}}>
            <h4 style={{marginTop:0}}>About this market</h4>
            <p style={{opacity:.85}}>{m.description}</p>
          </div>
          <Comments marketId={m.id} />
        </div>
        <div style={{display:"grid",gap:16}}>
          <TradeTicket marketId={m.id} currentPrice={m.yes} />
          <div className="card" style={{padding:16}}>
            <h4 style={{marginTop:0}}>Your position</h4>
            {user ? (
              <p style={{opacity:.75}}>No position yet. Place a trade to get started!</p>
            ) : (
              <p style={{opacity:.75}}>Connect wallet to view your exposure and PnL.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
