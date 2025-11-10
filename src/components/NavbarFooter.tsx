import React from "react";
import {Link, useNavigate, useSearchParams, Outlet} from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Wallet } from "lucide-react";

export default function NavbarFooter(){
  const nav = useNavigate();
  const [q,setQ]=React.useState("");
  const [searchParams] = useSearchParams();
  const activeFilter = searchParams.get("filter") || "All";
  const { user, isConnecting, connectWallet, disconnectWallet } = useAuth();
  
  return (
    <div>
      <nav style={{position:"sticky",top:0,zIndex:100,borderBottom:"1px solid var(--pp-line)",background:"var(--pp-surface)"}}>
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
            {user ? (
              <div style={{display:"flex",alignItems:"center",gap:12}}>
                <span style={{fontSize:14,fontWeight:500,color:"var(--pp-text)"}}>
                  {user.username} • ${Number(user.balanceUsd).toFixed(2)}
                </span>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={disconnectWallet}
                  style={{
                    borderColor:"var(--pp-line)",
                    color:"var(--pp-text-secondary)",
                  }}
                >
                  Disconnect
                </Button>
              </div>
            ) : (
              <Button 
                onClick={connectWallet} 
                disabled={isConnecting} 
                size="sm"
                style={{
                  background:"linear-gradient(135deg, var(--pp-primary) 0%, #5B8CFF 100%)",
                  border:"none",
                  color:"#fff",
                  fontWeight:600,
                  padding:"6px 12px",
                  fontSize:"13px",
                  borderRadius:"12px",
                  boxShadow:"0 2px 8px hsla(var(--pp-primary-hsl) / 0.25)",
                  transition:"all 0.2s ease",
                  display:"flex",
                  alignItems:"center",
                  justifyContent:"center",
                  gap:"6px",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-1px)";
                  e.currentTarget.style.boxShadow = "0 4px 12px hsla(var(--pp-primary-hsl) / 0.35)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "0 2px 8px hsla(var(--pp-primary-hsl) / 0.25)";
                }}
              >
                <Wallet className="h-4 w-4" />
                {isConnecting ? 'Connecting...' : 'Connect Wallet'}
              </Button>
            )}
          </div>
        </div>
        <div className="container" style={{display:"flex",gap:32,paddingTop:12,paddingBottom:12,overflowX:"auto"}}>
          <Link to="/" style={{fontSize:"14px",fontWeight:activeFilter==="All"?600:500,color:activeFilter==="All"?"var(--pp-text)":"var(--pp-text-secondary)",padding:"4px 0",borderBottom:activeFilter==="All"?"2px solid var(--pp-primary)":"2px solid transparent"}}>🔥 Trending</Link>
          <Link to="/?filter=Politics" style={{fontSize:"14px",fontWeight:activeFilter==="Politics"?600:500,color:activeFilter==="Politics"?"var(--pp-text)":"var(--pp-text-secondary)",padding:"4px 0",borderBottom:activeFilter==="Politics"?"2px solid var(--pp-primary)":"2px solid transparent"}}>Politics</Link>
          <Link to="/?filter=Sports" style={{fontSize:"14px",fontWeight:activeFilter==="Sports"?600:500,color:activeFilter==="Sports"?"var(--pp-text)":"var(--pp-text-secondary)",padding:"4px 0",borderBottom:activeFilter==="Sports"?"2px solid var(--pp-primary)":"2px solid transparent"}}>Sports</Link>
          <Link to="/?filter=Crypto" style={{fontSize:"14px",fontWeight:activeFilter==="Crypto"?600:500,color:activeFilter==="Crypto"?"var(--pp-text)":"var(--pp-text-secondary)",padding:"4px 0",borderBottom:activeFilter==="Crypto"?"2px solid var(--pp-primary)":"2px solid transparent"}}>Crypto</Link>
          <Link to="/?filter=Finance" style={{fontSize:"14px",fontWeight:activeFilter==="Finance"?600:500,color:activeFilter==="Finance"?"var(--pp-text)":"var(--pp-text-secondary)",padding:"4px 0",borderBottom:activeFilter==="Finance"?"2px solid var(--pp-primary)":"2px solid transparent"}}>Finance</Link>
          <Link to="/?filter=Economy" style={{fontSize:"14px",fontWeight:activeFilter==="Economy"?600:500,color:activeFilter==="Economy"?"var(--pp-text)":"var(--pp-text-secondary)",padding:"4px 0",borderBottom:activeFilter==="Economy"?"2px solid var(--pp-primary)":"2px solid transparent"}}>Economy</Link>
          <Link to="/?filter=Technology" style={{fontSize:"14px",fontWeight:activeFilter==="Technology"?600:500,color:activeFilter==="Technology"?"var(--pp-text)":"var(--pp-text-secondary)",padding:"4px 0",borderBottom:activeFilter==="Technology"?"2px solid var(--pp-primary)":"2px solid transparent"}}>Tech</Link>
          <Link to="/?filter=Commodities" style={{fontSize:"14px",fontWeight:activeFilter==="Commodities"?600:500,color:activeFilter==="Commodities"?"var(--pp-text)":"var(--pp-text-secondary)",padding:"4px 0",borderBottom:activeFilter==="Commodities"?"2px solid var(--pp-primary)":"2px solid transparent"}}>Commodities</Link>
        </div>
      </nav>
      <Outlet />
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