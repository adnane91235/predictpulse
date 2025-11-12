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
      <div className="container" style={{paddingTop:"24px",paddingBottom:"24px"}}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {Array.from({ length: 12 }).map((_, i) => (
            <MarketCardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{paddingTop:"24px",paddingBottom:"24px"}}>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        {items.map((m) => (
          <MarketCard key={m.id} {...m} />
        ))}
      </div>
      
      {/* Loading more section */}
      {loadingMore && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 mt-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <MarketCardSkeleton key={`loading-${i}`} />
          ))}
        </div>
      )}
      
      {/* Infinite scroll trigger */}
      <div ref={loadMoreRef} style={{ height: 20, margin: "40px 0" }}>
        {!hasMore && items.length > 0 && (
          <div style={{ textAlign: "center", color: "var(--pp-muted)", fontSize:"14px" }}>
            No more markets to load
          </div>
        )}
      </div>
    </div>
  );
}
