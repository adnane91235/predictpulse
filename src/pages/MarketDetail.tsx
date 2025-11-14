import React from "react";
import {useParams} from "react-router-dom";
import PriceChart from "../components/PriceChart";
import OrderBook from "../components/OrderBook";
import TradeTicket from "../components/TradeTicket";
import StatChip from "../components/StatChip";
import Comments from "../components/Comments";
import OutcomeSelector from "../components/OutcomeSelector";
import {fetchMarketDetail} from "../lib/apiClient";
import { useAuth } from "@/contexts/AuthContext";
import MarketDetailSkeleton from "../components/MarketDetailSkeleton";
import { getOptimizedThumbnailLarge, getResponsiveThumbnailLargeSrcSet } from "@/lib/imageOptimization";
import { getMarketImageMeta } from "@/lib/marketImages";
import { Outcome } from "@/types/models";

export default function MarketDetail(){
  const {id}=useParams();
  const [m,setM]=React.useState<any>();
  const { user } = useAuth();
  const [imageError, setImageError] = React.useState(false);
  const [selectedOutcomeKey, setSelectedOutcomeKey] = React.useState<string>("");
  
  React.useEffect(()=>{ if(id) fetchMarketDetail(id).then(setM); },[id]);
  
  // Set default selected outcome when market loads
  React.useEffect(() => {
    if (m && m.outcomes && m.outcomes.length > 0 && !selectedOutcomeKey) {
      setSelectedOutcomeKey(m.outcomes[0].key);
    }
  }, [m, selectedOutcomeKey]);
  
  if(!m) return <MarketDetailSkeleton />;
  
  // Find the selected outcome object
  const selectedOutcome = m.outcomes?.find((o: any) => o.key === selectedOutcomeKey);
  
  return (
    <div className="container" style={{paddingTop:24,paddingBottom:48}}>
      <div style={{display:"flex",gap:16,marginBottom:20,alignItems:"flex-start",flexWrap:"wrap"}}>
        <div style={{flex:"1 1 200px",minWidth:0}}>
          <div style={{display:"flex",flexDirection:"column",gap:4}}>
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
        </div>
        {(() => {
          const fallbackImage = m.slug ? getMarketImageMeta(m.slug, m.title) : null;
          const displayImage = (!imageError && m.thumbnailUrl) 
            ? getOptimizedThumbnailLarge(m.thumbnailUrl) 
            : fallbackImage;
          const srcSet = (!imageError && m.thumbnailUrl) 
            ? getResponsiveThumbnailLargeSrcSet(m.thumbnailUrl) 
            : '';
          
          return displayImage && (
            <div style={{width:120,flexShrink:0}}>
              <img 
                src={displayImage}
                srcSet={srcSet || undefined}
                sizes="120px"
                alt={`${m.title} thumbnail`}
                loading="eager"
                decoding="async"
                onError={() => setImageError(true)}
                style={{
                  width:"100%",
                  height:"auto",
                  borderRadius:"8px",
                  objectFit:"cover"
                }}
              />
            </div>
          );
        })()}
      </div>
      
      {m.dimensionKey && m.outcomes && m.outcomes.length > 0 && (
        <div style={{marginTop:20}}>
          <OutcomeSelector
            outcomes={m.outcomes}
            dimensionKey={m.dimensionKey}
            selectedOutcome={selectedOutcomeKey}
            onSelectOutcome={setSelectedOutcomeKey}
          />
        </div>
      )}
      
      <div className="market-detail-grid" style={{display:"grid",gridTemplateColumns:"1fr 380px",gap:20,marginTop:20}}>
        <div style={{display:"flex",flexDirection:"column",gap:20}}>
          <div className="card" style={{padding:20}}>
            <PriceChart outcomeKey={selectedOutcomeKey} marketId={m.id} />
          </div>
          <div className="card" style={{padding:20}}>
            <h3 style={{margin:"0 0 12px 0",fontSize:"16px",fontWeight:600,color:"var(--pp-text)"}}>About this market</h3>
            <p style={{margin:0,fontSize:"14px",lineHeight:"1.6",color:"var(--pp-text-secondary)"}}>{m.description}</p>
          </div>
          <OrderBook bids={m.bids} asks={m.asks} selectedOutcome={selectedOutcome}/>
          <Comments marketId={m.id} />
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:16}}>
          <TradeTicket market={m} selectedOutcome={selectedOutcome} />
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
