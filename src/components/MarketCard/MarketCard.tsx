import React from "react";
import { Link } from "react-router-dom";
import { Market } from "../../types/models";
import { getMarketImageMeta } from "@/lib/marketImages";
import { useFadeInOnScroll } from "@/hooks/useFadeInOnScroll";
import { getOptimizedThumbnail, getResponsiveThumbnailSrcSet } from "@/lib/imageOptimization";

export default function MarketCard(p: Market & { slug?: string; thumbnailUrl?: string; index?: number }){
  const { elementRef, isVisible } = useFadeInOnScroll();
  const delay = (p.index || 0) * 0.05; // 50ms delay between each card
  const yesPct = Math.round((p.yes || 0) * 100);
  const noPct = Math.max(0, 100 - yesPct);
  const fallbackImage = p.slug ? getMarketImageMeta(p.slug, p.title) : p.image;
  const image = p.thumbnailUrl ? getOptimizedThumbnail(p.thumbnailUrl) : fallbackImage;
  const srcSet = p.thumbnailUrl ? getResponsiveThumbnailSrcSet(p.thumbnailUrl) : '';
  const [imgSrc, setImgSrc] = React.useState(image);
  const [imgSrcSet, setImgSrcSet] = React.useState(srcSet);

  const handleImageError = () => {
    // Fall back to static image if thumbnail fails to load
    setImgSrc(fallbackImage);
    setImgSrcSet('');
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
        borderRadius:"12px",
        padding:"12px",
        transition:`all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.6s cubic-bezier(0.4, 0, 0.2, 1) ${delay}s, transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) ${delay}s`,
        cursor:"pointer",
        textDecoration:"none",
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? "translateY(0) scale(1)" : "translateY(30px) scale(0.95)",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-4px) scale(1.02)";
        e.currentTarget.style.boxShadow = "0 12px 28px rgba(0,0,0,0.12)";
        e.currentTarget.style.borderColor = "var(--pp-primary)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0) scale(1)";
        e.currentTarget.style.boxShadow = "none";
        e.currentTarget.style.borderColor = "var(--pp-line)";
      }}
    >
      {/* Header with image and category */}
      <div style={{display:"flex",gap:"12px",marginBottom:"12px"}}>
        {imgSrc && (
          <img 
            src={imgSrc} 
            srcSet={imgSrcSet || undefined}
            sizes="(max-width: 640px) 48px, (max-width: 1024px) 48px, 48px"
            alt={`${p.title} thumbnail`}
            loading="lazy"
            decoding="async"
            onError={handleImageError}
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
        margin:"0 0 12px 0",
        fontSize:"14px",
        fontWeight:600,
        lineHeight:"1.3",
        color:"var(--pp-text)",
        overflow:"hidden",
        textOverflow:"ellipsis",
        display:"-webkit-box",
        WebkitLineClamp:1,
        WebkitBoxOrient:"vertical",
        minHeight:"18px"
      }}>
        {p.title}
      </h3>

      {/* Outcomes section */}
      <div style={{display:"flex",gap:"8px",marginBottom:"8px",alignItems:"center",justifyContent:"center"}}>
        <span style={{
          display:"inline-flex",
          alignItems:"center",
          justifyContent:"center",
          gap:"6px",
          padding:"10px 16px",
          fontSize:"14px",
          fontWeight:700,
          color:"#fff",
          background:"var(--pp-positive)",
          border:"2px solid var(--pp-positive)",
          borderRadius:6,
          whiteSpace:"nowrap",
          transition:"all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)",
          boxShadow:"0 2px 8px var(--pp-positive-glow)"
        }}>
          {yesPct}% Yes
        </span>
        <span style={{
          display:"inline-flex",
          alignItems:"center",
          justifyContent:"center",
          gap:"6px",
          padding:"10px 16px",
          fontSize:"14px",
          fontWeight:700,
          color:"#fff",
          background:"var(--pp-negative)",
          border:"2px solid var(--pp-negative)",
          borderRadius:6,
          whiteSpace:"nowrap",
          transition:"all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)",
          boxShadow:"0 2px 8px var(--pp-negative-glow)"
        }}>
          {noPct}% No
        </span>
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
