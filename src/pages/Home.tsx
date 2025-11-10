import React from "react";
import FiltersBar from "../components/FiltersBar";
import MarketGrid from "../components/MarketGrid";
import {fetchMarkets} from "../lib/api";

export default function Home(){
  const [items,setItems]=React.useState([] as any[]);
  React.useEffect(()=>{ fetchMarkets().then(setItems); },[]);
  return (
    <>
      <section className="section container" style={{display:"grid",gap:16,paddingTop:40,paddingBottom:20}}>
        <h1 style={{margin:0,fontFamily:"Inter Tight",fontSize:"48px",fontWeight:800,letterSpacing:"-0.03em",background:"linear-gradient(135deg, var(--pp-text) 0%, var(--pp-text-secondary) 100%)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",backgroundClip:"text"}}>Markets</h1>
        <p style={{color:"var(--pp-text-secondary)",fontSize:"18px",maxWidth:600}}>Discover what the world thinks will happen next. Trade on outcomes you believe in.</p>
      </section>
      <FiltersBar/>
      <MarketGrid items={items}/>
    </>
  );
}
