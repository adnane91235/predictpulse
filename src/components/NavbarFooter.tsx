import React from "react";
import {Link, useNavigate} from "react-router-dom";

export default function NavbarFooter({children}:{children:React.ReactNode}){
  const nav = useNavigate();
  const [q,setQ]=React.useState("");
  return (
    <div>
      <nav className="container" aria-label="Primary" style={{display:"flex",gap:20,alignItems:"center",height:72,borderBottom:"1px solid var(--pp-line)"}}>
        <Link to="/" aria-label="PredictPlus Home" style={{fontFamily:"Inter Tight",fontWeight:800,fontSize:"18px",letterSpacing:"-0.02em",display:"flex",alignItems:"center",gap:0}}>
          <span style={{padding:"6px 12px",borderRadius:10,background:"linear-gradient(135deg, var(--pp-primary) 0%, #7BA0FF 100%)",color:"#fff",boxShadow:"0 2px 12px var(--pp-primary-glow)"}}>Predict</span><span style={{color:"var(--pp-text)"}}>Plus</span>
        </Link>
        <form onSubmit={e=>{e.preventDefault(); nav(`/search?q=${encodeURIComponent(q)}`)}} role="search" aria-label="Search markets" style={{flex:1,display:"flex",justifyContent:"center",maxWidth:500}}>
          <input className="input" placeholder="Search markets…" value={q} onChange={e=>setQ(e.target.value)} aria-label="Search" style={{width:"100%"}} />
        </form>
        <div style={{display:"flex",gap:8,alignItems:"center"}}>
          <Link to="/portfolio" style={{padding:"8px 16px",borderRadius:"var(--pp-radius-md)",fontSize:"14px",fontWeight:600,color:"var(--pp-text-secondary)",transition:"all 0.2s ease"}} onMouseEnter={e=>e.currentTarget.style.background="var(--pp-surface-elevated)"} onMouseLeave={e=>e.currentTarget.style.background="transparent"}>Portfolio</Link>
          <Link to="/leaderboard" style={{padding:"8px 16px",borderRadius:"var(--pp-radius-md)",fontSize:"14px",fontWeight:600,color:"var(--pp-text-secondary)",transition:"all 0.2s ease"}} onMouseEnter={e=>e.currentTarget.style.background="var(--pp-surface-elevated)"} onMouseLeave={e=>e.currentTarget.style.background="transparent"}>Leaderboard</Link>
        </div>
      </nav>
      {children}
      <footer className="container section" style={{borderTop:"1px solid var(--pp-line)",marginTop:"var(--pp-space-8)",paddingTop:"var(--pp-space-7)",paddingBottom:"var(--pp-space-7)"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:24}}>
          <div style={{color:"var(--pp-muted)",fontSize:"14px"}}>© {new Date().getFullYear()} PredictPlus.io — Decentralized predictions</div>
          <div style={{display:"flex",gap:24,fontSize:"14px"}}>
            <Link to="/about" style={{color:"var(--pp-text-secondary)"}}>About</Link>
            <Link to="/faq" style={{color:"var(--pp-text-secondary)"}}>FAQ</Link>
            <Link to="/legal/terms" style={{color:"var(--pp-text-secondary)"}}>Terms</Link>
            <Link to="/legal/privacy" style={{color:"var(--pp-text-secondary)"}}>Privacy</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
