import React from "react";
import FiltersBar from "../components/FiltersBar";
import MarketGrid from "../components/MarketGrid";
import {fetchMarkets} from "../lib/api";

export default function Home(){
  const [items,setItems]=React.useState([] as any[]);
  const [filter,setFilter]=React.useState("All");
  
  React.useEffect(()=>{ fetchMarkets().then(setItems); },[]);
  
  const filtered = filter === "All" 
    ? items 
    : items.filter(m => m.category === filter);
  
  return (
    <>
      <FiltersBar active={filter} onFilterChange={setFilter}/>
      <MarketGrid items={filtered}/>
    </>
  );
}
