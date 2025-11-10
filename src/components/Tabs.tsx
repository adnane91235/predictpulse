import React from "react";
export function Tabs({items}:{items:{key:string;label:string;content:React.ReactNode}[]}){
  const [k,setK]=React.useState(items[0]?.key);
  return (
    <div>
      <div role="tablist" style={{display:"flex",gap:8,marginBottom:12}}>
        {items.map(it=>
          <button key={it.key} role="tab" aria-selected={k===it.key} className="input" style={{borderRadius:"var(--pp-radius-pill)",background:k===it.key?"var(--pp-primary-ink)":"var(--pp-surface)",color:k===it.key?"var(--pp-primary)":"var(--pp-text)"}} onClick={()=>setK(it.key)}>{it.label}</button>
        )}
      </div>
      <div className="card" style={{padding:16}}>
        {items.find(it=>it.key===k)?.content}
      </div>
    </div>
  );
}
