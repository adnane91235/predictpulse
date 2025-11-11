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
        <div style={{
          display:"grid",
          gridTemplateColumns:"repeat(auto-fill, minmax(320px, 1fr))",
          gap:"16px"
        }}>
          {Array.from({ length: 12 }).map((_, i) => (
            <MarketCardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{paddingTop:"24px",paddingBottom:"24px"}}>
      <div style={{
        display:"grid",
        gridTemplateColumns:"repeat(auto-fill, minmax(320px, 1fr))",
        gap:"16px"
      }}>
        {items.map((m) => (
          <MarketCard key={m.id} {...m} />
        ))}
      </div>
      
      {/* Loading more section */}
      {loadingMore && (
        <div style={{
          display:"grid",
          gridTemplateColumns:"repeat(auto-fill, minmax(320px, 1fr))",
          gap:"16px",
          marginTop:"16px"
        }}>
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
