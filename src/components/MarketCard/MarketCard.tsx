import React from "react";
import { Link } from "react-router-dom";
import { Market } from "../../types/models";
import { getMarketImageMeta } from "@/lib/marketImages";
import { useFadeInOnScroll } from "@/hooks/useFadeInOnScroll";
import { getOptimizedThumbnail, getResponsiveThumbnailSrcSet } from "@/lib/imageOptimization";

export default function MarketCard(p: Market & { slug?: string; thumbnailUrl?: string; index?: number }){
  const { elementRef, isVisible } = useFadeInOnScroll();
  const delay = (p.index || 0) * 0.05;
  const yesPct = Math.round((p.yes || 0) * 100);
  const noPct = Math.max(0, 100 - yesPct);
  const fallbackImage = p.slug ? getMarketImageMeta(p.slug, p.title) : p.image;
  const image = p.thumbnailUrl ? getOptimizedThumbnail(p.thumbnailUrl) : fallbackImage;
  const srcSet = p.thumbnailUrl ? getResponsiveThumbnailSrcSet(p.thumbnailUrl) : '';
  const [imgSrc, setImgSrc] = React.useState(image);
  const [imgSrcSet, setImgSrcSet] = React.useState(srcSet);

  const handleImageError = () => {
    setImgSrc(fallbackImage);
    setImgSrcSet('');
  };

  return (
    <Link 
      ref={elementRef as any}
      to={`/market/${p.id}`} 
      aria-label={p.title}
      className="market-card"
      style={{
        display:"block",
        background:"var(--pp-surface)",
        border:"1px solid var(--pp-line)",
        borderRadius:"12px",
        padding:"16px",
        transition:`all 0.25s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.5s ease ${delay}s, transform 0.5s ease ${delay}s`,
        cursor:"pointer",
        textDecoration:"none",
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? "translateY(0)" : "translateY(20px)",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-3px)";
        e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,0,0,0.1)";
        e.currentTarget.style.borderColor = "var(--pp-line-hover)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "none";
        e.currentTarget.style.borderColor = "var(--pp-line)";
      }}
    >
      {/* Header with thumbnail and title */}
      <div className="market-card-header" style={{display:"flex",gap:"12px",marginBottom:"14px",alignItems:"flex-start"}}>
        {imgSrc && (
          <img 
            src={imgSrc} 
            srcSet={imgSrcSet || undefined}
            sizes="(max-width: 768px) 56px, 48px"
            alt={`${p.title} thumbnail`}
            loading="lazy"
            decoding="async"
            onError={handleImageError}
            className="market-card-thumbnail"
            style={{
              width:"56px",
              height:"56px",
              borderRadius:"8px",
              objectFit:"cover",
              flexShrink:0
            }} 
          />
        )}
        <div style={{flex:1,minWidth:0,display:"flex",flexDirection:"column",gap:"8px"}}>
          <span style={{
            display:"inline-block",
            fontSize:"10px",
            fontWeight:700,
            color:"var(--pp-text-secondary)",
            background:"var(--pp-chip)",
            padding:"4px 10px",
            borderRadius:"6px",
            textTransform:"uppercase",
            letterSpacing:"0.5px",
            alignSelf:"flex-start"
          }}>
            {p.category}
          </span>
          <h3 className="market-card-title" style={{
            margin:0,
            fontSize:"15px",
            fontWeight:600,
            lineHeight:"1.4",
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

      {/* Stats section */}
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-end",paddingTop:"8px",borderTop:"1px solid var(--pp-line)"}}>
        <div style={{display:"flex",flexDirection:"column",gap:"4px"}}>
          <span style={{
            fontSize:"11px",
            fontWeight:600,
            color:"var(--pp-text-secondary)",
            textTransform:"uppercase",
            letterSpacing:"0.4px"
          }}>
            Chance
          </span>
          <span style={{
            fontSize:"32px",
            fontWeight:700,
            color:"var(--pp-text)",
            lineHeight:"1",
            letterSpacing:"-0.03em"
          }}>
            {yesPct}%
          </span>
        </div>
        <div style={{textAlign:"right",display:"flex",flexDirection:"column",gap:"4px"}}>
          <div style={{
            fontSize:"11px",
            fontWeight:600,
            color:"var(--pp-text-secondary)",
            textTransform:"uppercase",
            letterSpacing:"0.4px"
          }}>
            {p.volume ? `$${(p.volume / 1000000).toFixed(2)}M` : '$0'}
          </div>
          <div style={{
            fontSize:"11px",
            fontWeight:500,
            color:"var(--pp-muted)"
          }}>
            {p.endsAt ? new Date(p.endsAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'No end date'}
          </div>
        </div>
      </div>
    </Link>
  );
}
