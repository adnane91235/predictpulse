import React from "react";
import {Link, useNavigate} from "react-router-dom";

export default function NavbarFooter({children}:{children:React.ReactNode}){
  const nav = useNavigate();
  const [q,setQ]=React.useState("");
  return (
    <div>
      <nav className="container" aria-label="Primary" style={{display:"flex",gap:16,alignItems:"center",height:64}}>
        <Link to="/" aria-label="PredictPlus Home" style={{fontFamily:"Inter Tight",fontWeight:700,letterSpacing:0.3}}>
          <span style={{padding:"6px 10px",borderRadius:8,background:"var(--pp-primary-ink)",color:"var(--pp-primary)"}}>Predict</span>Plus
        </Link>
        <form onSubmit={e=>{e.preventDefault(); nav(`/search?q=${encodeURIComponent(q)}`)}} role="search" aria-label="Search markets" style={{flex:1,display:"flex",justifyContent:"center"}}>
          <input className="input" placeholder="Search markets…" value={q} onChange={e=>setQ(e.target.value)} aria-label="Search" />
        </form>
        <div style={{display:"flex",gap:12}}>
          <Link to="/portfolio">Portfolio</Link>
          <Link to="/leaderboard">Leaderboard</Link>
        </div>
      </nav>
      {children}
      <footer className="container section" style={{opacity:.8,display:"grid",gap:8}}>
        <div>© {new Date().getFullYear()} PredictPlus.io</div>
        <div style={{display:"flex",gap:12}}>
          <Link to="/about">About</Link><Link to="/faq">FAQ</Link>
          <Link to="/legal/terms">Terms</Link><Link to="/legal/privacy">Privacy</Link>
        </div>
      </footer>
    </div>
  );
}
