import React from "react";
import { Link } from "react-router-dom";
import { Market } from "../../types/models";
import { getMarketImageMeta } from "@/lib/marketImages";

export default function MarketCard(p: Market & { slug?: string; thumbnailUrl?: string }){
  const yesPct = Math.round((p.yes || 0) * 100);
  const noPct = Math.max(0, 100 - yesPct);
  const image = p.thumbnailUrl || (p.slug ? getMarketImageMeta(p.slug, p.title) : p.image);

  return (
    <Link 
      to={`/market/${p.id}`} 
      aria-label={p.title}
      style={{
        display:"block",
        background:"var(--pp-surface)",
        border:"1px solid var(--pp-line)",
        borderRadius:"12px",
        padding:"16px",
        transition:"all 0.2s ease",
        cursor:"pointer",
        textDecoration:"none"
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-2px)";
        e.currentTarget.style.boxShadow = "0 8px 16px rgba(0,0,0,0.08)";
        e.currentTarget.style.borderColor = "var(--pp-primary)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "none";
        e.currentTarget.style.borderColor = "var(--pp-line)";
      }}
    >
      {/* Header with image and category */}
      <div style={{display:"flex",gap:"12px",marginBottom:"12px"}}>
        {image && (
          <img 
            src={image} 
            alt={`${p.title} thumbnail`} 
            style={{
              width:"48px",
              height:"48px",
              borderRadius:"8px",
              objectFit:"cover",
              flexShrink:0
            }} 
          />
        )}
        <div style={{flex:1,minWidth:0}}>
          <span style={{
            display:"inline-block",
            fontSize:"11px",
            fontWeight:600,
            color:"var(--pp-text-secondary)",
            background:"var(--pp-chip)",
            padding:"4px 8px",
            borderRadius:"6px",
            textTransform:"uppercase",
            letterSpacing:"0.3px"
          }}>
            {p.category}
          </span>
        </div>
      </div>

      {/* Title */}
      <h3 style={{
        margin:"0 0 16px 0",
        fontSize:"15px",
        fontWeight:600,
        lineHeight:"1.4",
        color:"var(--pp-text)",
        overflow:"hidden",
        textOverflow:"ellipsis",
        display:"-webkit-box",
        WebkitLineClamp:2,
        WebkitBoxOrient:"vertical",
        minHeight:"42px"
      }}>
        {p.title}
      </h3>

      {/* Outcomes section */}
      <div style={{display:"flex",gap:"8px",marginBottom:"12px"}}>
        <div style={{
          flex:1,
          background:"var(--pp-positive-light)",
          border:"1px solid var(--pp-positive-glow)",
          borderRadius:"8px",
          padding:"8px 12px",
          display:"flex",
          flexDirection:"column",
          gap:"4px"
        }}>
          <span style={{
            fontSize:"11px",
            fontWeight:600,
            color:"var(--pp-positive)",
            textTransform:"uppercase",
            letterSpacing:"0.3px"
          }}>
            Yes
          </span>
          <span style={{
            fontSize:"20px",
            fontWeight:700,
            color:"var(--pp-positive)",
            lineHeight:"1"
          }}>
            {yesPct}%
          </span>
        </div>
        <div style={{
          flex:1,
          background:"var(--pp-negative-light)",
          border:"1px solid var(--pp-negative-glow)",
          borderRadius:"8px",
          padding:"8px 12px",
          display:"flex",
          flexDirection:"column",
          gap:"4px"
        }}>
          <span style={{
            fontSize:"11px",
            fontWeight:600,
            color:"var(--pp-negative)",
            textTransform:"uppercase",
            letterSpacing:"0.3px"
          }}>
            No
          </span>
          <span style={{
            fontSize:"20px",
            fontWeight:700,
            color:"var(--pp-negative)",
            lineHeight:"1"
          }}>
            {noPct}%
          </span>
        </div>
      </div>

      {/* Meta info */}
      <div style={{
        display:"flex",
        justifyContent:"space-between",
        alignItems:"center",
        fontSize:"12px",
        color:"var(--pp-text-secondary)",
        paddingTop:"12px",
        borderTop:"1px solid var(--pp-line)"
      }}>
        <span>${p.volume.toLocaleString()} Vol.</span>
        <span>{new Date(p.endsAt).toLocaleDateString('en-US', {month:'short',day:'numeric'})}</span>
      </div>
    </Link>
  );
}
