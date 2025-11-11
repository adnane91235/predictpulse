import React from "react";
import MarketCard from "./MarketCard/MarketCard";
import MarketCardSkeleton from "./MarketCard/MarketCardSkeleton";
import {Market} from "../types/models";

export default function MarketGrid({items, loading}:{items:Market[], loading?:boolean}){
  if (loading) {
    return (
      <div className="container section market-grid" style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:16}}>
        {Array.from({ length: 8 }).map((_, index) => (
          <div 
            key={index}
            style={{
              animation: "fadeIn 0.4s ease-out",
              animationDelay: `${index * 0.05}s`,
              animationFillMode: "backwards"
            }}
          >
            <MarketCardSkeleton />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="container section market-grid" style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:16}}>
      {items.map((m, index)=> (
        <div 
          key={m.id}
          style={{
            animation: "fadeIn 0.4s ease-out",
            animationDelay: `${index * 0.05}s`,
            animationFillMode: "backwards"
          }}
        >
          <MarketCard {...m}/>
        </div>
      ))}
    </div>
  );
}
