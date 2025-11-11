import React from "react";
import MarketCard from "./MarketCard/MarketCard";
import MarketCardSkeleton from "./MarketCard/MarketCardSkeleton";
import {Market} from "../types/models";

interface MarketGridProps {
  items: Market[];
  loading?: boolean;
  loadingMore?: boolean;
  hasMore?: boolean;
  loadMoreRef?: (node: HTMLDivElement | null) => void;
}

export default function MarketGrid({
  items, 
  loading, 
  loadingMore, 
  hasMore, 
  loadMoreRef
}: MarketGridProps){
  if (loading) {
    return (
      <div className="container section market-grid" style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:16}}>
        {Array.from({ length: 8 }).map((_, index) => (
          <div 
            key={index}
            style={{
              animation: "fadeIn 0.4s ease-out",
              animationDelay: `${index * 0.05}s`
            }}
          >
            <MarketCardSkeleton />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="container section animate-fade-in">
      <div className="market-grid" style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:16}}>
        {items.map((m, index)=> (
          <div 
            key={`${m.id}-${index}`}
            className="animate-fade-in"
            style={{
              animationDelay: `${Math.min(index, 20) * 0.03}s`
            }}
          >
            <MarketCard {...m}/>
          </div>
        ))}
      </div>
      
      {/* Infinite scroll trigger */}
      {hasMore && (
        <div ref={loadMoreRef} style={{padding: "40px 0", textAlign: "center"}}>
          {loadingMore ? (
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:16}}>
              {Array.from({ length: 4 }).map((_, index) => (
                <MarketCardSkeleton key={index} />
              ))}
            </div>
          ) : (
            <div style={{color: "var(--pp-text-secondary)", fontSize: "14px"}}>
              Loading more markets...
            </div>
          )}
        </div>
      )}
      
      {!hasMore && items.length > 0 && (
        <div style={{padding: "40px 0", textAlign: "center", color: "var(--pp-text-secondary)", fontSize: "14px"}}>
          No more markets to load
        </div>
      )}
    </div>
  );
}
