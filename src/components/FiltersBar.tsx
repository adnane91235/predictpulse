import React from "react";
export default function FiltersBar(){
  const cats = ["All","Politics","Crypto","Sports","Culture","Tech","Weather"];
  return (
    <div className="container" style={{display:"flex",gap:8,flexWrap:"wrap",alignItems:"center"}}>
      {cats.map(x=>
        <button key={x} className="input" style={{borderRadius:"var(--pp-radius-pill)"}} aria-pressed={false}>{x}</button>
      )}
      <div style={{flex:1}}/>
      <label>
        <span className="visually-hidden">Sort</span>
        <select className="input" aria-label="Sort markets">
          <option>Trending</option><option>Ending soon</option><option>Highest OI</option><option>Most volume</option>
        </select>
      </label>
    </div>
  );
}
