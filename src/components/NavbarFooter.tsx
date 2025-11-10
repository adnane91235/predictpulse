import React from "react";
import {Link, useNavigate} from "react-router-dom";

export default function NavbarFooter({children}:{children:React.ReactNode}){
  const nav = useNavigate();
  const [q,setQ]=React.useState("");
  return (
    <div>
      <nav style={{borderBottom:"1px solid var(--pp-line)",background:"var(--pp-surface)"}}>
        <div className="container" style={{display:"flex",gap:24,alignItems:"center",height:64}}>
          <Link to="/" aria-label="PredictPlus Home" style={{fontFamily:"Inter Tight",fontWeight:800,fontSize:"20px",letterSpacing:"-0.02em",display:"flex",alignItems:"center",gap:6}}>
            <span style={{width:28,height:28,borderRadius:6,background:"linear-gradient(135deg, var(--pp-primary) 0%, #5B8CFF 100%)",display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontSize:"16px"}}>📊</span>
            <span style={{color:"var(--pp-text)"}}>PredictPlus</span>
          </Link>
          <form onSubmit={e=>{e.preventDefault(); nav(`/search?q=${encodeURIComponent(q)}`)}} role="search" aria-label="Search markets" style={{flex:1,maxWidth:400}}>
            <input className="input" placeholder="Search markets" value={q} onChange={e=>setQ(e.target.value)} aria-label="Search" style={{width:"100%",height:40,fontSize:"14px"}} />
          </form>
          <div style={{display:"flex",gap:12,alignItems:"center",marginLeft:"auto"}}>
            <Link to="/portfolio" style={{padding:"8px 14px",fontSize:"14px",fontWeight:500,color:"var(--pp-text-secondary)",transition:"color 0.2s ease"}}>Portfolio</Link>
            <Link to="/leaderboard" style={{padding:"8px 14px",fontSize:"14px",fontWeight:500,color:"var(--pp-text-secondary)",transition:"color 0.2s ease"}}>Leaderboard</Link>
            <button style={{padding:"8px 18px",borderRadius:8,fontSize:"14px",fontWeight:600,background:"var(--pp-primary)",color:"#fff",border:"none"}}>Sign Up</button>
          </div>
        </div>
        <div className="container" style={{display:"flex",gap:32,paddingTop:12,paddingBottom:12,overflowX:"auto"}}>
          <Link to="/" style={{fontSize:"14px",fontWeight:600,color:"var(--pp-text)",padding:"4px 0",borderBottom:"2px solid var(--pp-primary)"}}>🔥 Trending</Link>
          <Link to="/" style={{fontSize:"14px",fontWeight:500,color:"var(--pp-text-secondary)",padding:"4px 0"}}>Politics</Link>
          <Link to="/" style={{fontSize:"14px",fontWeight:500,color:"var(--pp-text-secondary)",padding:"4px 0"}}>Sports</Link>
          <Link to="/" style={{fontSize:"14px",fontWeight:500,color:"var(--pp-text-secondary)",padding:"4px 0"}}>Crypto</Link>
          <Link to="/" style={{fontSize:"14px",fontWeight:500,color:"var(--pp-text-secondary)",padding:"4px 0"}}>Finance</Link>
          <Link to="/" style={{fontSize:"14px",fontWeight:500,color:"var(--pp-text-secondary)",padding:"4px 0"}}>Tech</Link>
          <Link to="/" style={{fontSize:"14px",fontWeight:500,color:"var(--pp-text-secondary)",padding:"4px 0"}}>Culture</Link>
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
