import React from "react";
import {useSearchParams} from "react-router-dom";
import FiltersBar from "../components/FiltersBar";
import MarketGrid from "../components/MarketGrid";
import {fetchMarkets} from "../lib/api";

export default function Home(){
  const [items,setItems]=React.useState([] as any[]);
  const [searchParams, setSearchParams] = useSearchParams();
  const filter = searchParams.get("filter") || "All";
  
  React.useEffect(()=>{ fetchMarkets().then(setItems); },[]);
  
  const handleFilterChange = (newFilter: string) => {
    if (newFilter === "All") {
      setSearchParams({});
    } else {
      setSearchParams({filter: newFilter});
    }
  };
  
  const filtered = filter === "All" 
    ? items 
    : items.filter(m => m.category === filter);
  
  return (
    <>
      <FiltersBar active={filter} onFilterChange={handleFilterChange}/>
      <MarketGrid items={filtered}/>
    </>
  );
}
