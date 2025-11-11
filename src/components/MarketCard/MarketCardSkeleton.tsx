import React from "react";

export default function MarketCardSkeleton() {
  return (
    <div style={{
      display:"block",
      background:"var(--pp-surface)",
      border:"1px solid var(--pp-line)",
      borderRadius:"12px",
      padding:"16px"
    }}>
      {/* Header skeleton */}
      <div style={{display:"flex",gap:"12px",marginBottom:"12px"}}>
        <div style={{
          width:"48px",
          height:"48px",
          borderRadius:"8px",
          background:"linear-gradient(90deg, var(--pp-chip) 0%, var(--pp-chip-hover) 50%, var(--pp-chip) 100%)",
          backgroundSize:"200% 100%",
          animation:"shimmer 1.5s infinite"
        }} />
        <div style={{flex:1}}>
          <div style={{
            width:"80px",
            height:"22px",
            borderRadius:"6px",
            background:"linear-gradient(90deg, var(--pp-chip) 0%, var(--pp-chip-hover) 50%, var(--pp-chip) 100%)",
            backgroundSize:"200% 100%",
            animation:"shimmer 1.5s infinite"
          }} />
        </div>
      </div>

      {/* Title skeleton */}
      <div style={{marginBottom:"16px",display:"flex",flexDirection:"column",gap:"8px"}}>
        <div style={{
          width:"100%",
          height:"16px",
          borderRadius:"4px",
          background:"linear-gradient(90deg, var(--pp-chip) 0%, var(--pp-chip-hover) 50%, var(--pp-chip) 100%)",
          backgroundSize:"200% 100%",
          animation:"shimmer 1.5s infinite"
        }} />
        <div style={{
          width:"70%",
          height:"16px",
          borderRadius:"4px",
          background:"linear-gradient(90deg, var(--pp-chip) 0%, var(--pp-chip-hover) 50%, var(--pp-chip) 100%)",
          backgroundSize:"200% 100%",
          animation:"shimmer 1.5s infinite",
          animationDelay:"0.1s"
        }} />
      </div>

      {/* Outcomes skeleton */}
      <div style={{display:"flex",gap:"8px",marginBottom:"12px"}}>
        <div style={{
          flex:1,
          height:"60px",
          borderRadius:"8px",
          background:"linear-gradient(90deg, var(--pp-chip) 0%, var(--pp-chip-hover) 50%, var(--pp-chip) 100%)",
          backgroundSize:"200% 100%",
          animation:"shimmer 1.5s infinite",
          animationDelay:"0.2s"
        }} />
        <div style={{
          flex:1,
          height:"60px",
          borderRadius:"8px",
          background:"linear-gradient(90deg, var(--pp-chip) 0%, var(--pp-chip-hover) 50%, var(--pp-chip) 100%)",
          backgroundSize:"200% 100%",
          animation:"shimmer 1.5s infinite",
          animationDelay:"0.3s"
        }} />
      </div>

      {/* Meta skeleton */}
      <div style={{
        display:"flex",
        justifyContent:"space-between",
        paddingTop:"12px",
        borderTop:"1px solid var(--pp-line)"
      }}>
        <div style={{
          width:"80px",
          height:"14px",
          borderRadius:"4px",
          background:"linear-gradient(90deg, var(--pp-chip) 0%, var(--pp-chip-hover) 50%, var(--pp-chip) 100%)",
          backgroundSize:"200% 100%",
          animation:"shimmer 1.5s infinite",
          animationDelay:"0.4s"
        }} />
        <div style={{
          width:"60px",
          height:"14px",
          borderRadius:"4px",
          background:"linear-gradient(90deg, var(--pp-chip) 0%, var(--pp-chip-hover) 50%, var(--pp-chip) 100%)",
          backgroundSize:"200% 100%",
          animation:"shimmer 1.5s infinite",
          animationDelay:"0.5s"
        }} />
      </div>
    </div>
  );
}
