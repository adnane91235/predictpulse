import React from "react";
import {Link, useNavigate, useSearchParams, Outlet} from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Wallet } from "lucide-react";
import logo from "@/assets/logo.png";
import PageTransition from "./PageTransition";
import MobileNav from "./MobileNav";

export default function NavbarFooter(){
  const nav = useNavigate();
  const [q,setQ]=React.useState("");
  const [searchParams] = useSearchParams();
  const activeFilter = searchParams.get("filter") || "All";
  const { user, isConnecting, connectWallet, disconnectWallet } = useAuth();
  
  return (
    <div>
      <nav style={{position:"sticky",top:0,zIndex:100,borderBottom:"1px solid var(--pp-line)",background:"var(--pp-surface)"}}>
        <div className="container" style={{display:"flex",gap:12,alignItems:"center",height:64,flexWrap:"wrap"}}>
          <Link to="/" aria-label="PredictPlus Home" className="nav-brand" style={{fontFamily:"Inter Tight",fontWeight:800,fontSize:"20px",letterSpacing:"-0.02em",display:"flex",alignItems:"center",gap:8}}>
            <img src={logo} alt="PredictPlus Logo" style={{width:36,height:36,objectFit:"contain"}} />
            <span style={{color:"var(--pp-text)"}}>PredictPlus</span>
          </Link>
          <form onSubmit={e=>{e.preventDefault(); nav(`/search?q=${encodeURIComponent(q)}`)}} role="search" aria-label="Search markets" className="nav-search" style={{flex:1,maxWidth:400,minWidth:0}}>
            <input className="input" placeholder="Search markets" value={q} onChange={e=>setQ(e.target.value)} aria-label="Search" style={{width:"100%",height:40,fontSize:"14px"}} />
          </form>
          <div className="nav-links" style={{display:"flex",gap:12,alignItems:"center",marginLeft:"auto"}}>
            <Link to="/portfolio" className="desktop-link" style={{padding:"8px 14px",fontSize:"14px",fontWeight:500,color:"var(--pp-text-secondary)",transition:"color 0.2s ease"}}>Portfolio</Link>
            <Link to="/leaderboard" className="desktop-link" style={{padding:"8px 14px",fontSize:"14px",fontWeight:500,color:"var(--pp-text-secondary)",transition:"color 0.2s ease"}}>Leaderboard</Link>
            {user ? (
              <div style={{display:"flex",alignItems:"center",gap:12,flexWrap:"wrap"}}>
                <span className="user-balance" style={{fontSize:14,fontWeight:500,color:"var(--pp-text)"}}>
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
                onClick={() => connectWallet()} 
                disabled={isConnecting} 
                size="sm"
                className="connect-wallet-btn"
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
                  whiteSpace:"nowrap"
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
                <Wallet className="h-4 w-4 wallet-icon" />
                <span className="wallet-text">{isConnecting ? 'Connecting...' : 'Connect'}</span>
              </Button>
            )}
            <MobileNav />
          </div>
        </div>
        <div className="container category-scroll" style={{display:"flex",gap:32,paddingTop:12,paddingBottom:12,overflowX:"auto",alignItems:"center"}}>
          <Link to="/" style={{fontSize:"14px",fontWeight:activeFilter==="All"?600:500,color:activeFilter==="All"?"var(--pp-text)":"var(--pp-text-secondary)",padding:"4px 0",borderBottom:activeFilter==="All"?"2px solid var(--pp-primary)":"2px solid transparent",display:"inline-flex",alignItems:"center",lineHeight:"20px",gap:"4px"}}><span style={{display:"inline-flex",alignItems:"center"}}>🔥</span> Trending</Link>
          <Link to="/?filter=Politics" style={{fontSize:"14px",fontWeight:activeFilter==="Politics"?600:500,color:activeFilter==="Politics"?"var(--pp-text)":"var(--pp-text-secondary)",padding:"4px 0",borderBottom:activeFilter==="Politics"?"2px solid var(--pp-primary)":"2px solid transparent",display:"inline-flex",alignItems:"center",lineHeight:"20px"}}>Politics</Link>
          <Link to="/?filter=Elections" style={{fontSize:"14px",fontWeight:activeFilter==="Elections"?600:500,color:activeFilter==="Elections"?"var(--pp-text)":"var(--pp-text-secondary)",padding:"4px 0",borderBottom:activeFilter==="Elections"?"2px solid var(--pp-primary)":"2px solid transparent",display:"inline-flex",alignItems:"center",lineHeight:"20px"}}>Elections</Link>
          <Link to="/?filter=Sports" style={{fontSize:"14px",fontWeight:activeFilter==="Sports"?600:500,color:activeFilter==="Sports"?"var(--pp-text)":"var(--pp-text-secondary)",padding:"4px 0",borderBottom:activeFilter==="Sports"?"2px solid var(--pp-primary)":"2px solid transparent",display:"inline-flex",alignItems:"center",lineHeight:"20px"}}>Sports</Link>
          <Link to="/?filter=Crypto" style={{fontSize:"14px",fontWeight:activeFilter==="Crypto"?600:500,color:activeFilter==="Crypto"?"var(--pp-text)":"var(--pp-text-secondary)",padding:"4px 0",borderBottom:activeFilter==="Crypto"?"2px solid var(--pp-primary)":"2px solid transparent",display:"inline-flex",alignItems:"center",lineHeight:"20px"}}>Crypto</Link>
          <Link to="/?filter=Finance" style={{fontSize:"14px",fontWeight:activeFilter==="Finance"?600:500,color:activeFilter==="Finance"?"var(--pp-text)":"var(--pp-text-secondary)",padding:"4px 0",borderBottom:activeFilter==="Finance"?"2px solid var(--pp-primary)":"2px solid transparent",display:"inline-flex",alignItems:"center",lineHeight:"20px"}}>Finance</Link>
          <Link to="/?filter=Economy" style={{fontSize:"14px",fontWeight:activeFilter==="Economy"?600:500,color:activeFilter==="Economy"?"var(--pp-text)":"var(--pp-text-secondary)",padding:"4px 0",borderBottom:activeFilter==="Economy"?"2px solid var(--pp-primary)":"2px solid transparent",display:"inline-flex",alignItems:"center",lineHeight:"20px"}}>Economy</Link>
          <Link to="/?filter=Technology" style={{fontSize:"14px",fontWeight:activeFilter==="Technology"?600:500,color:activeFilter==="Technology"?"var(--pp-text)":"var(--pp-text-secondary)",padding:"4px 0",borderBottom:activeFilter==="Technology"?"2px solid var(--pp-primary)":"2px solid transparent",display:"inline-flex",alignItems:"center",lineHeight:"20px"}}>Tech</Link>
          <Link to="/?filter=AI" style={{fontSize:"14px",fontWeight:activeFilter==="AI"?600:500,color:activeFilter==="AI"?"var(--pp-text)":"var(--pp-text-secondary)",padding:"4px 0",borderBottom:activeFilter==="AI"?"2px solid var(--pp-primary)":"2px solid transparent",display:"inline-flex",alignItems:"center",lineHeight:"20px"}}>AI</Link>
          <Link to="/?filter=Business" style={{fontSize:"14px",fontWeight:activeFilter==="Business"?600:500,color:activeFilter==="Business"?"var(--pp-text)":"var(--pp-text-secondary)",padding:"4px 0",borderBottom:activeFilter==="Business"?"2px solid var(--pp-primary)":"2px solid transparent",display:"inline-flex",alignItems:"center",lineHeight:"20px"}}>Business</Link>
          <Link to="/?filter=Commodities" style={{fontSize:"14px",fontWeight:activeFilter==="Commodities"?600:500,color:activeFilter==="Commodities"?"var(--pp-text)":"var(--pp-text-secondary)",padding:"4px 0",borderBottom:activeFilter==="Commodities"?"2px solid var(--pp-primary)":"2px solid transparent",display:"inline-flex",alignItems:"center",lineHeight:"20px"}}>Commodities</Link>
          <Link to="/?filter=Energy" style={{fontSize:"14px",fontWeight:activeFilter==="Energy"?600:500,color:activeFilter==="Energy"?"var(--pp-text)":"var(--pp-text-secondary)",padding:"4px 0",borderBottom:activeFilter==="Energy"?"2px solid var(--pp-primary)":"2px solid transparent",display:"inline-flex",alignItems:"center",lineHeight:"20px"}}>Energy</Link>
          <Link to="/?filter=Entertainment" style={{fontSize:"14px",fontWeight:activeFilter==="Entertainment"?600:500,color:activeFilter==="Entertainment"?"var(--pp-text)":"var(--pp-text-secondary)",padding:"4px 0",borderBottom:activeFilter==="Entertainment"?"2px solid var(--pp-primary)":"2px solid transparent",display:"inline-flex",alignItems:"center",lineHeight:"20px"}}>Entertainment</Link>
          <Link to="/?filter=Gaming" style={{fontSize:"14px",fontWeight:activeFilter==="Gaming"?600:500,color:activeFilter==="Gaming"?"var(--pp-text)":"var(--pp-text-secondary)",padding:"4px 0",borderBottom:activeFilter==="Gaming"?"2px solid var(--pp-primary)":"2px solid transparent",display:"inline-flex",alignItems:"center",lineHeight:"20px"}}>Gaming</Link>
          <Link to="/?filter=Health" style={{fontSize:"14px",fontWeight:activeFilter==="Health"?600:500,color:activeFilter==="Health"?"var(--pp-text)":"var(--pp-text-secondary)",padding:"4px 0",borderBottom:activeFilter==="Health"?"2px solid var(--pp-primary)":"2px solid transparent",display:"inline-flex",alignItems:"center",lineHeight:"20px"}}>Health</Link>
          <Link to="/?filter=Science" style={{fontSize:"14px",fontWeight:activeFilter==="Science"?600:500,color:activeFilter==="Science"?"var(--pp-text)":"var(--pp-text-secondary)",padding:"4px 0",borderBottom:activeFilter==="Science"?"2px solid var(--pp-primary)":"2px solid transparent",display:"inline-flex",alignItems:"center",lineHeight:"20px"}}>Science</Link>
          <Link to="/?filter=Space" style={{fontSize:"14px",fontWeight:activeFilter==="Space"?600:500,color:activeFilter==="Space"?"var(--pp-text)":"var(--pp-text-secondary)",padding:"4px 0",borderBottom:activeFilter==="Space"?"2px solid var(--pp-primary)":"2px solid transparent",display:"inline-flex",alignItems:"center",lineHeight:"20px"}}>Space</Link>
          <Link to="/?filter=Climate" style={{fontSize:"14px",fontWeight:activeFilter==="Climate"?600:500,color:activeFilter==="Climate"?"var(--pp-text)":"var(--pp-text-secondary)",padding:"4px 0",borderBottom:activeFilter==="Climate"?"2px solid var(--pp-primary)":"2px solid transparent",display:"inline-flex",alignItems:"center",lineHeight:"20px"}}>Climate</Link>
          <Link to="/?filter=Weather" style={{fontSize:"14px",fontWeight:activeFilter==="Weather"?600:500,color:activeFilter==="Weather"?"var(--pp-text)":"var(--pp-text-secondary)",padding:"4px 0",borderBottom:activeFilter==="Weather"?"2px solid var(--pp-primary)":"2px solid transparent",display:"inline-flex",alignItems:"center",lineHeight:"20px"}}>Weather</Link>
          <Link to="/?filter=RealEstate" style={{fontSize:"14px",fontWeight:activeFilter==="RealEstate"?600:500,color:activeFilter==="RealEstate"?"var(--pp-text)":"var(--pp-text-secondary)",padding:"4px 0",borderBottom:activeFilter==="RealEstate"?"2px solid var(--pp-primary)":"2px solid transparent",display:"inline-flex",alignItems:"center",lineHeight:"20px"}}>Real Estate</Link>
          <Link to="/?filter=Legal" style={{fontSize:"14px",fontWeight:activeFilter==="Legal"?600:500,color:activeFilter==="Legal"?"var(--pp-text)":"var(--pp-text-secondary)",padding:"4px 0",borderBottom:activeFilter==="Legal"?"2px solid var(--pp-primary)":"2px solid transparent",display:"inline-flex",alignItems:"center",lineHeight:"20px"}}>Legal</Link>
          <Link to="/?filter=International" style={{fontSize:"14px",fontWeight:activeFilter==="International"?600:500,color:activeFilter==="International"?"var(--pp-text)":"var(--pp-text-secondary)",padding:"4px 0",borderBottom:activeFilter==="International"?"2px solid var(--pp-primary)":"2px solid transparent",display:"inline-flex",alignItems:"center",lineHeight:"20px"}}>International</Link>
          <Link to="/?filter=Military" style={{fontSize:"14px",fontWeight:activeFilter==="Military"?600:500,color:activeFilter==="Military"?"var(--pp-text)":"var(--pp-text-secondary)",padding:"4px 0",borderBottom:activeFilter==="Military"?"2px solid var(--pp-primary)":"2px solid transparent",display:"inline-flex",alignItems:"center",lineHeight:"20px"}}>Military</Link>
          <Link to="/?filter=Transportation" style={{fontSize:"14px",fontWeight:activeFilter==="Transportation"?600:500,color:activeFilter==="Transportation"?"var(--pp-text)":"var(--pp-text-secondary)",padding:"4px 0",borderBottom:activeFilter==="Transportation"?"2px solid var(--pp-primary)":"2px solid transparent",display:"inline-flex",alignItems:"center",lineHeight:"20px"}}>Transportation</Link>
          <Link to="/?filter=Education" style={{fontSize:"14px",fontWeight:activeFilter==="Education"?600:500,color:activeFilter==="Education"?"var(--pp-text)":"var(--pp-text-secondary)",padding:"4px 0",borderBottom:activeFilter==="Education"?"2px solid var(--pp-primary)":"2px solid transparent",display:"inline-flex",alignItems:"center",lineHeight:"20px"}}>Education</Link>
          <Link to="/?filter=Culture" style={{fontSize:"14px",fontWeight:activeFilter==="Culture"?600:500,color:activeFilter==="Culture"?"var(--pp-text)":"var(--pp-text-secondary)",padding:"4px 0",borderBottom:activeFilter==="Culture"?"2px solid var(--pp-primary)":"2px solid transparent",display:"inline-flex",alignItems:"center",lineHeight:"20px"}}>Culture</Link>
          <Link to="/?filter=Social" style={{fontSize:"14px",fontWeight:activeFilter==="Social"?600:500,color:activeFilter==="Social"?"var(--pp-text)":"var(--pp-text-secondary)",padding:"4px 0",borderBottom:activeFilter==="Social"?"2px solid var(--pp-primary)":"2px solid transparent",display:"inline-flex",alignItems:"center",lineHeight:"20px"}}>Social</Link>
        </div>
      </nav>
      <PageTransition>
        <Outlet />
      </PageTransition>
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