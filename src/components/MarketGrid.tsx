import React from "react";
import MarketCard from "./MarketCard/MarketCard";
import {Market} from "../types/models";

export default function MarketGrid({items}:{items:Market[]}){
  return (
    <div className="container section" style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(300px,1fr))",gap:12}}>
      {items.map(m=> <MarketCard key={m.id} {...m}/>)}
    </div>
  );
}
