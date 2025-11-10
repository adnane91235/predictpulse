import React from "react";
import FiltersBar from "../components/FiltersBar";
import MarketGrid from "../components/MarketGrid";
import {fetchMarkets} from "../lib/api";

export default function Home(){
  const [items,setItems]=React.useState([] as any[]);
  React.useEffect(()=>{ fetchMarkets().then(setItems); },[]);
  return (
    <>
      <FiltersBar/>
      <MarketGrid items={items}/>
    </>
  );
}
