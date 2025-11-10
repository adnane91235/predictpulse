import React from "react";
import {useSearchParams} from "react-router-dom";
import MarketGrid from "../components/MarketGrid";
import {fetchMarkets} from "../lib/api";

export default function Search(){
  const [params]=useSearchParams();
  const q = params.get("q") || "";
  const [items,setItems]=React.useState<any[]>([]);
  React.useEffect(()=>{ fetchMarkets().then(ms=> setItems(ms.filter(m=> m.title.toLowerCase().includes(q.toLowerCase())))); },[q]);
  return (
    <div className="container section" style={{display:"grid",gap:12}}>
      <h2 style={{margin:0}}>Search results for "{q}"</h2>
      <MarketGrid items={items}/>
    </div>
  );
}
