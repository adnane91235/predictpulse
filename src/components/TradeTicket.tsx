import React from "react";
export default function TradeTicket(){
  const [side,setSide]=React.useState<"YES"|"NO">("YES");
  const [price,setPrice]=React.useState(0.62);
  const [size,setSize]=React.useState(100);
  const cost = +(price*size).toFixed(2);
  return (
    <div className="card" style={{padding:16,display:"grid",gap:12}}>
      <div role="tablist" aria-label="Choose side" style={{display:"flex",gap:8}}>
        {(["YES","NO"] as const).map(s=>
          <button key={s} role="tab" aria-selected={side===s} onClick={()=>setSide(s)} className="input" style={{borderRadius:"var(--pp-radius-pill)",background: side===s?"var(--pp-primary-ink)":"var(--pp-surface)", color: side===s?"var(--pp-primary)":"var(--pp-text)"}}>{s}</button>
        )}
      </div>
      <label>Price (probability)
        <input className="input" type="number" min={0.01} max={0.99} step={0.01} value={price} onChange={e=>setPrice(parseFloat(e.target.value))} />
      </label>
      <label>Size (shares)
        <input className="input" type="number" min={1} step={1} value={size} onChange={e=>setSize(parseInt(e.target.value))} />
      </label>
      <div style={{display:"flex",justifyContent:"space-between",opacity:.8}}>
        <span>Est. cost</span><strong>${cost.toLocaleString()}</strong>
      </div>
      <button className="input" style={{background:"var(--pp-primary)",color:"#0B142B"}} aria-label="Place order">Place order</button>
      <div style={{fontSize:12,opacity:.7}}>PredictPlus may apply network/processor fees.</div>
    </div>
  );
}
