import React from "react";
import { Link } from "react-router-dom";
import css from "./MarketCard.module.css";
import { Market } from "../../types/models";
import { getMarketImageMeta } from "@/lib/marketImages";
import { useIsMobile } from "@/hooks/use-mobile";

export default function MarketCard(p: Market & { slug?: string; thumbnailUrl?: string }){
  const isMobile = useIsMobile();
  const yesPct = Math.round((p.yes || 0) * 100);
  const noPct = Math.max(0, 100 - yesPct);
  // Prefer database thumbnail, then fallback to slug-based image
  const image = p.thumbnailUrl || (p.slug ? getMarketImageMeta(p.slug, p.title) : p.image);

  if (isMobile) {
    return (
      <Link to={`/market/${p.id}`} aria-label={p.title} className="card" 
        style={{
          display:"flex",gap:12,alignItems:"center",padding:16,
          background:"var(--pp-card)",border:"1px solid var(--pp-line)",borderRadius:"12px"
        }}
      >
        {image && (
          <img src={image} alt={`${p.title} thumbnail`} style={{width:44,height:44,borderRadius:8,objectFit:"cover"}} />
        )}
        <div style={{flex:1,minWidth:0,display:"flex",alignItems:"center",gap:12}}>
          <div style={{flex:1,minWidth:0}}>
            <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:4}}>
              <span style={{background:"var(--pp-chip)",padding:"2px 8px",borderRadius:6,fontSize:12,color:"var(--pp-text-secondary)"}}>{p.category}</span>
            </div>
            <h3 style={{margin:0,fontSize:15,fontWeight:600,lineHeight:1.4,color:"var(--pp-text)",overflow:"hidden",textOverflow:"ellipsis",display:"-webkit-box",WebkitLineClamp:2,WebkitBoxOrient:"vertical"}}>{p.title}</h3>
            <div style={{display:"flex",gap:8,marginTop:8,alignItems:"center",flexWrap:"wrap"}}>
              <span style={{fontSize:12,color:"var(--pp-text-secondary)"}}>Vol ${p.volume.toLocaleString()}</span>
              <span style={{fontSize:12,color:"var(--pp-text-secondary)"}}>Ends {new Date(p.endsAt).toLocaleDateString()}</span>
            </div>
          </div>
          <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:8,minWidth:86}}>
            <div style={{fontSize:18,fontWeight:700,color:"var(--pp-text)"}}>{yesPct}%</div>
            <div style={{display:"flex",gap:8}}>
              <span style={{background:"var(--pp-positive-light)",color:"var(--pp-positive)",padding:"6px 10px",borderRadius:8,fontWeight:600,border:"1px solid var(--pp-positive-glow)"}}>Yes</span>
              <span style={{background:"var(--pp-negative-light)",color:"var(--pp-negative)",padding:"6px 10px",borderRadius:8,fontWeight:600,border:"1px solid var(--pp-negative-glow)"}}>No</span>
            </div>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link to={`/market/${p.id}`} className={`${css.card} card`} aria-label={p.title}>
      {image && (
        <img src={image} alt={`${p.title} thumbnail`} className={css.thumbnail} />
      )}
      <div className={css.content}>
        <div className={css.header}>
          <span className={css.category}>{p.category}</span>
          {p.featured && <span className={css.badge}>Featured</span>}
        </div>
        <h3 className={css.title}>{p.title}</h3>
        <div className={css.row}>
          <div className={css.odds}><span className={css.big}>{yesPct}%</span><span>Yes</span></div>
          <div className={css.meta}>
            <span className={css.chip}>Vol ${p.volume.toLocaleString()}</span>
            <span className={css.chip}>OI ${p.oi.toLocaleString()}</span>
            <span className={css.chip}>Ends {new Date(p.endsAt).toLocaleDateString()}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
