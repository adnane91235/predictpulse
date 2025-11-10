import React from "react";
export default function FiltersBar(){
  const [active, setActive] = React.useState("All");
  const cats = ["All","Politics","Crypto","Sports","Culture","Tech","Weather"];
  return (
    <div className="container" style={{display:"flex",gap:10,flexWrap:"wrap",alignItems:"center",paddingTop:20,paddingBottom:20}}>
      {cats.map(x=>
        <button 
          key={x} 
          onClick={()=>setActive(x)}
          style={{
            padding:"8px 18px",
            borderRadius:"var(--pp-radius-pill)",
            fontSize:"14px",
            fontWeight:600,
            border:"1px solid var(--pp-line)",
            background: active===x ? "var(--pp-primary-ink)" : "var(--pp-surface)",
            color: active===x ? "var(--pp-primary)" : "var(--pp-text-secondary)",
            transition:"all 0.2s ease"
          }} 
          aria-pressed={active===x}
          onMouseEnter={e=>{if(active!==x) e.currentTarget.style.borderColor="var(--pp-line-hover)"}}
          onMouseLeave={e=>{if(active!==x) e.currentTarget.style.borderColor="var(--pp-line)"}}
        >{x}</button>
      )}
      <div style={{flex:1}}/>
      <label>
        <span className="visually-hidden">Sort</span>
        <select className="input" aria-label="Sort markets" style={{fontWeight:500,fontSize:"14px"}}>
          <option>📈 Trending</option>
          <option>⏰ Ending soon</option>
          <option>💰 Highest OI</option>
          <option>📊 Most volume</option>
        </select>
      </label>
    </div>
  );
}
