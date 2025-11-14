import React from "react";
import { Link } from "react-router-dom";
import { Market } from "../../types/models";
import { getMarketImageMeta } from "@/lib/marketImages";
import { useFadeInOnScroll } from "@/hooks/useFadeInOnScroll";
import { getOptimizedThumbnail, getResponsiveThumbnailSrcSet } from "@/lib/imageOptimization";

export default function MarketCard(p: Market & { slug?: string; thumbnailUrl?: string; index?: number }){
  const { elementRef, isVisible } = useFadeInOnScroll();
  const delay = (p.index || 0) * 0.05; // 50ms delay between each card
  
  // Get primary outcome price (YES or first outcome)
  const primaryOutcome = p.outcomes?.find(o => o.key === 'YES') || p.outcomes?.[0];
  const yesPct = primaryOutcome ? Math.round(primaryOutcome.price * 100) : 50;
  const noPct = Math.max(0, 100 - yesPct);
  const fallbackImage = p.slug ? getMarketImageMeta(p.slug, p.title) : p.image;
  const image = p.thumbnailUrl ? getOptimizedThumbnail(p.thumbnailUrl) : fallbackImage;
  const srcSet = p.thumbnailUrl ? getResponsiveThumbnailSrcSet(p.thumbnailUrl) : '';
  const [imgSrc, setImgSrc] = React.useState(image);
  const [imgSrcSet, setImgSrcSet] = React.useState(srcSet);

  // Determine momentum badge
  const getMomentumBadge = () => {
    const volChange = p.volumeChange24h || 0;
    const trending = p.trendingScore || 0;
    
    // High momentum: strong trending score + positive volume
    if (trending > 1000 && volChange > 20) {
      return { label: 'Hot', color: '#f59e0b', icon: '🔥' };
    }
    // Surging: big volume increase
    if (volChange > 50) {
      return { label: 'Surging', color: '#10b981', icon: '📈' };
    }
    // Cooling: volume decrease
    if (volChange < -20) {
      return { label: 'Cooling', color: '#6366f1', icon: '❄️' };
    }
    return null;
  };
  
  const momentumBadge = getMomentumBadge();

  const handleImageError = () => {
    // Fall back to static image if thumbnail fails to load
    setImgSrc(fallbackImage);
    setImgSrcSet('');
  };

  // Calculate days until expiration
  const daysUntilEnd = Math.ceil((new Date(p.endsAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  const isEndingSoon = daysUntilEnd <= 7;
  
  // Format volume
  const formatVolume = (vol: number) => {
    if (vol >= 1000000) return `$${(vol / 1000000).toFixed(1)}M`;
    if (vol >= 1000) return `$${(vol / 1000).toFixed(1)}K`;
    return `$${vol.toFixed(0)}`;
  };

  return (
    <Link 
      ref={elementRef as any}
      to={`/market/${p.id}`} 
      aria-label={p.title}
      style={{
        display:"block",
        background:"var(--pp-surface)",
        border:"1px solid var(--pp-line)",
        borderRadius:"10px",
        padding:"10px",
        transition:`all 0.25s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.6s cubic-bezier(0.4, 0, 0.2, 1) ${delay}s, transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) ${delay}s`,
        cursor:"pointer",
        textDecoration:"none",
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? "translateY(0) scale(1)" : "translateY(20px) scale(0.98)",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-2px)";
        e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.08)";
        e.currentTarget.style.borderColor = "var(--pp-primary)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "none";
        e.currentTarget.style.borderColor = "var(--pp-line)";
      }}
    >
      {/* Header row: thumbnail + title */}
      <div style={{display:"flex",gap:"10px",marginBottom:"8px"}}>
        {imgSrc && (
          <img 
            src={imgSrc} 
            srcSet={imgSrcSet || undefined}
            sizes="(max-width: 640px) 40px, 48px"
            alt={`${p.title} thumbnail`}
            loading="lazy"
            decoding="async"
            onError={handleImageError}
            style={{
              width:"40px",
              height:"40px",
              borderRadius:"6px",
              objectFit:"cover",
              flexShrink:0
            }} 
          />
        )}
        <div style={{flex:1,minWidth:0,display:"flex",flexDirection:"column",gap:"4px"}}>
          <div style={{display:"flex",gap:"4px",alignItems:"center",flexWrap:"wrap"}}>
            <span style={{
              display:"inline-block",
              fontSize:"9px",
              fontWeight:700,
              color:"var(--pp-text-secondary)",
              background:"var(--pp-chip)",
              padding:"2px 6px",
              borderRadius:"4px",
              textTransform:"uppercase",
              letterSpacing:"0.5px",
              width:"fit-content"
            }}>
              {p.category}
            </span>
            {momentumBadge && (
              <span style={{
                display:"inline-flex",
                alignItems:"center",
                gap:"2px",
                fontSize:"9px",
                fontWeight:700,
                color:"#fff",
                background:momentumBadge.color,
                padding:"2px 6px",
                borderRadius:"4px",
                textTransform:"uppercase",
                letterSpacing:"0.5px",
                boxShadow:`0 0 8px ${momentumBadge.color}40`
              }}>
                <span style={{fontSize:"8px"}}>{momentumBadge.icon}</span>
                {momentumBadge.label}
              </span>
            )}
          </div>
          <h3 style={{
            margin:0,
            fontSize:"13px",
            fontWeight:600,
            lineHeight:"1.3",
            color:"var(--pp-text)",
            overflow:"hidden",
            textOverflow:"ellipsis",
            display:"-webkit-box",
            WebkitLineClamp:2,
            WebkitBoxOrient:"vertical"
          }}>
            {p.title}
          </h3>
        </div>
      </div>

      {/* Compact outcomes row */}
      <div style={{display:"flex",gap:"6px",marginBottom:"8px",alignItems:"center"}}>
        <div style={{
          flex:1,
          display:"flex",
          alignItems:"center",
          justifyContent:"center",
          padding:"6px 8px",
          fontSize:"12px",
          fontWeight:700,
          color:"#fff",
          background:"var(--pp-positive)",
          borderRadius:4,
          transition:"all 0.2s ease"
        }}>
          {yesPct}%
        </div>
        <div style={{
          flex:1,
          display:"flex",
          alignItems:"center",
          justifyContent:"center",
          padding:"6px 8px",
          fontSize:"12px",
          fontWeight:700,
          color:"#fff",
          background:"var(--pp-negative)",
          borderRadius:4,
          transition:"all 0.2s ease"
        }}>
          {noPct}%
        </div>
      </div>

      {/* Meta info grid */}
      <div style={{
        display:"grid",
        gridTemplateColumns:"repeat(2, 1fr)",
        gap:"4px",
        fontSize:"10px",
        color:"var(--pp-text-secondary)"
      }}>
        <div style={{
          background:"var(--pp-chip)",
          padding:"4px 6px",
          borderRadius:"4px",
          fontWeight:500,
          display:"flex",
          alignItems:"center",
          gap:"3px",
          justifyContent:"space-between"
        }}>
          <div style={{display:"flex",alignItems:"center",gap:"3px"}}>
            <span style={{fontSize:"8px"}}>📊</span>
            {formatVolume(p.volume)}
          </div>
          {p.volumeChange24h !== undefined && p.volumeChange24h !== 0 && (
            <span style={{
              fontSize:"9px",
              fontWeight:600,
              color: p.volumeChange24h > 0 ? "#10b981" : "#ef4444",
              display:"flex",
              alignItems:"center",
              gap:"1px"
            }}>
              {p.volumeChange24h > 0 ? "↑" : "↓"}
              {Math.abs(p.volumeChange24h).toFixed(0)}%
            </span>
          )}
        </div>
        <div style={{
          background: isEndingSoon ? "rgba(239, 68, 68, 0.1)" : "var(--pp-chip)",
          padding:"4px 6px",
          borderRadius:"4px",
          fontWeight:500,
          textAlign:"right",
          color: isEndingSoon ? "#ef4444" : "var(--pp-text-secondary)"
        }}>
          <span style={{fontSize:"8px"}}>⏱️</span> {daysUntilEnd}d left
        </div>
        <div style={{
          background:"var(--pp-chip)",
          padding:"4px 6px",
          borderRadius:"4px",
          fontWeight:500,
          gridColumn:"1 / -1",
          textAlign:"center"
        }}>
          Ends: {new Date(p.endsAt).toLocaleDateString('en-US', {month:'short',day:'numeric',year:'numeric'})}
        </div>
      </div>
    </Link>
  );
}
