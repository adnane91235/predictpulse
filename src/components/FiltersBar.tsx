import React from "react";
export default function FiltersBar(){
  const [active, setActive] = React.useState("All");
  const cats = ["All","Gov Shutdown","Trump","Venezuela","Gaza","Chile Election","Mamdani","Gemini 3","China"];
  return (
    <div style={{background:"var(--pp-surface-elevated)",borderBottom:"1px solid var(--pp-line)"}}>
      <div className="container" style={{display:"flex",gap:8,paddingTop:16,paddingBottom:16,overflowX:"auto"}}>
        {cats.map(x=>
          <button 
            key={x} 
            onClick={()=>setActive(x)}
            style={{
              padding:"6px 14px",
              borderRadius:8,
              fontSize:"13px",
              fontWeight:500,
              border:"1px solid var(--pp-line)",
              background: active===x ? "var(--pp-primary)" : "var(--pp-surface)",
              color: active===x ? "#fff" : "var(--pp-text-secondary)",
              transition:"all 0.2s ease",
              whiteSpace:"nowrap"
            }} 
            aria-pressed={active===x}
          >{x}</button>
        )}
      </div>
    </div>
  );
}
