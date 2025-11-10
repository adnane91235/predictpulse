import React from "react";
import FiltersBar from "../components/FiltersBar";
import MarketGrid from "../components/MarketGrid";
import {fetchMarkets} from "../lib/api";

export default function Home(){
  const [items,setItems]=React.useState([] as any[]);
  React.useEffect(()=>{ fetchMarkets().then(setItems); },[]);
  return (
    <>
      <section className="section container" style={{display:"grid",gap:12}}>
        <h1 style={{margin:0,fontFamily:"Inter Tight"}}>Markets</h1>
        <p style={{opacity:.8}}>Discover what the world thinks will happen next.</p>
      </section>
      <FiltersBar/>
      <MarketGrid items={items}/>
    </>
  );
}
