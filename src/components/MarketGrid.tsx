import React from "react";
import MarketCard from "./MarketCard/MarketCard";
import {Market} from "../types/models";

export default function MarketGrid({items}:{items:Market[]}){
  return (
    <div className="container section" style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:16}}>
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
