import React from "react";
import {Link, useNavigate, useSearchParams, Outlet} from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Wallet, TrendingUp, Zap, Clock, Star, User, LogOut, Copy, Check, Loader2 } from "lucide-react";
import logo from "@/assets/logo.png";
import PageTransition from "./PageTransition";
import MobileNav from "./MobileNav";
import BackToTop from "./BackToTop";
import { toast } from "sonner";
import WalletSelectionModal from "@/components/WalletSelectionModal";

interface CategoryCount {
  category: string;
  count: number;
}

export default function NavbarFooter(){
  const nav = useNavigate();
  const [q,setQ]=React.useState("");
  const [searchParams] = useSearchParams();
  const activeFilter = searchParams.get("category") || "All";
  const activeSort = searchParams.get("sort") || "trending";
  const { user, isConnecting, connectWallet, disconnectWallet } = useAuth();
  const [categories, setCategories] = React.useState<CategoryCount[]>([]);
  const [copied, setCopied] = React.useState(false);
  const [walletModalOpen, setWalletModalOpen] = React.useState(false);
  
  const copyAddress = () => {
    if (user?.walletAddress) {
      navigator.clipboard.writeText(user.walletAddress);
      setCopied(true);
      toast.success("Address copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleWalletSelect = async (walletName: string) => {
    setWalletModalOpen(false);
    await connectWallet(walletName);
  };
  
  React.useEffect(() => {
    // Fetch categories with counts (cache-busted to avoid stale responses)
    const url = 'https://avialhfeuczvcxmeoqqv.supabase.co/functions/v1/markets-categories?t=' + Date.now();
    fetch(url, { cache: 'no-store' })
      .then(res => res.json())
      .then((data: CategoryCount[]) => {
        // Deduplicate categories by name
        const seen = new Set();
        const unique = (data || []).filter((cat: CategoryCount) => {
          if (!cat || !cat.category || seen.has(cat.category)) return false;
          seen.add(cat.category);
          return true;
        });
        const defaults = ['ECONOMY','SPORTS','CRYPTO','TECHNOLOGY','POLITICS'];
        const mergedMap = new Map<string, number>();
        defaults.forEach(c => mergedMap.set(c, 0));
        unique.forEach(c => mergedMap.set(c.category, c.count));
        const merged = Array.from(mergedMap.entries()).map(([category, count]) => ({ category, count }));
        setCategories(merged);
      })
      .catch(err => {
        console.error('Failed to load categories:', err);
        setCategories([
          { category: 'CRYPTO', count: 0 },
          { category: 'SPORTS', count: 0 },
          { category: 'ECONOMY', count: 0 },
          { category: 'TECHNOLOGY', count: 0 },
          { category: 'POLITICS', count: 0 },
        ]);
      });
  }, []);
  
  return (
    <div>
      <nav style={{position:"sticky",top:0,zIndex:100,borderBottom:"1px solid var(--pp-line)",background:"var(--pp-surface)"}}>
        <div className="container" style={{display:"flex",gap:12,alignItems:"center",height:64,flexWrap:"nowrap",justifyContent:"space-between"}}>
          <Link to="/" aria-label="PredictPlus Home" className="nav-brand" style={{fontFamily:"Inter Tight",fontWeight:800,fontSize:"20px",letterSpacing:"-0.02em",display:"flex",alignItems:"center",gap:8}}>
            <img src={logo} alt="PredictPlus Logo" style={{width:36,height:36,objectFit:"contain"}} />
            <span style={{color:"var(--pp-text)"}}>PredictPlus</span>
          </Link>
          <form onSubmit={e=>{e.preventDefault(); nav(`/search?q=${encodeURIComponent(q)}`)}} role="search" aria-label="Search markets" className="nav-search" style={{flex:1,maxWidth:400,minWidth:0}}>
            <input className="input desktop-search" placeholder="Search markets" value={q} onChange={e=>setQ(e.target.value)} aria-label="Search" style={{width:"100%",height:40,fontSize:"14px"}} />
          </form>
          <div className="nav-links" style={{display:"flex",gap:12,alignItems:"center",marginLeft:"auto",flex:"0 0 auto",flexShrink:0}}>
            <Link to="/portfolio" className="desktop-link" style={{padding:"8px 14px",fontSize:"14px",fontWeight:500,color:"var(--pp-text-secondary)",transition:"color 0.2s ease"}}>Portfolio</Link>
            <Link to="/leaderboard" className="desktop-link" style={{padding:"8px 14px",fontSize:"14px",fontWeight:500,color:"var(--pp-text-secondary)",transition:"color 0.2s ease"}}>Leaderboard</Link>
            
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button 
                    variant="outline" 
                    size="sm"
                    style={{
                      borderColor:"var(--pp-line)",
                      color:"var(--pp-text)",
                      display:"flex",
                      alignItems:"center",
                      gap:8,
                      fontFamily:"monospace",
                      fontWeight:600,
                      position:'relative'
                    }}
                  >
                    <User size={16} />
                    <span>{user.walletAddress.slice(0, 6)}...{user.walletAddress.slice(-4)}</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent 
                  align="end"
                  style={{
                    background:"var(--pp-surface)",
                    border:"1px solid var(--pp-line)",
                    borderRadius:"12px",
                    padding:"8px",
                    minWidth:"240px",
                    zIndex:9999
                  }}
                >
                  <DropdownMenuLabel style={{color:"var(--pp-text-secondary)",fontSize:12,fontWeight:500}}>
                    My Account
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator style={{background:"var(--pp-line)",margin:"8px 0"}} />
                  
                  <div style={{padding:"8px 12px",marginBottom:8}}>
                    <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:8,marginBottom:4}}>
                      <span style={{fontSize:11,color:"var(--pp-text-secondary)",fontWeight:500}}>Wallet Address</span>
                      <button 
                        onClick={copyAddress}
                        style={{
                          background:"transparent",
                          border:"none",
                          cursor:"pointer",
                          padding:4,
                          display:"flex",
                          alignItems:"center",
                          color:"var(--pp-text-secondary)"
                        }}
                      >
                        {copied ? <Check size={14} /> : <Copy size={14} />}
                      </button>
                    </div>
                    <div style={{fontFamily:"monospace",fontSize:12,color:"var(--pp-text)",wordBreak:"break-all"}}>
                      {user.walletAddress}
                    </div>
                  </div>

                  <div style={{padding:"8px 12px",background:"var(--pp-chip)",borderRadius:"8px",marginBottom:8}}>
                    <div style={{fontSize:11,color:"var(--pp-text-secondary)",fontWeight:500,marginBottom:2}}>Balance</div>
                    <div style={{fontSize:18,fontWeight:700,color:"var(--pp-text)",fontFamily:"monospace"}}>
                      ${Number(user.balanceUsd).toFixed(2)}
                    </div>
                  </div>

                  <DropdownMenuSeparator style={{background:"var(--pp-line)",margin:"8px 0"}} />
                  
                  <DropdownMenuItem asChild>
                    <Link 
                      to="/portfolio"
                      style={{
                        display:"flex",
                        alignItems:"center",
                        gap:8,
                        padding:"8px 12px",
                        borderRadius:"8px",
                        cursor:"pointer",
                        color:"var(--pp-text)",
                        fontSize:14
                      }}
                    >
                      <Wallet size={16} />
                      Portfolio
                    </Link>
                  </DropdownMenuItem>
                  
                  <DropdownMenuItem asChild>
                    <Link 
                      to="/profile"
                      style={{
                        display:"flex",
                        alignItems:"center",
                        gap:8,
                        padding:"8px 12px",
                        borderRadius:"8px",
                        cursor:"pointer",
                        color:"var(--pp-text)",
                        fontSize:14
                      }}
                    >
                      <User size={16} />
                      Profile
                    </Link>
                  </DropdownMenuItem>

                  <DropdownMenuItem asChild>
                    <Link 
                      to="/admin"
                      style={{
                        display:"flex",
                        alignItems:"center",
                        gap:8,
                        padding:"8px 12px",
                        borderRadius:"8px",
                        cursor:"pointer",
                        color:"var(--pp-text)",
                        fontSize:14
                      }}
                    >
                      <Star size={16} />
                      Admin
                    </Link>
                  </DropdownMenuItem>

                  <DropdownMenuSeparator style={{background:"var(--pp-line)",margin:"8px 0"}} />
                  
                  <DropdownMenuItem 
                    onClick={disconnectWallet}
                    style={{
                      display:"flex",
                      alignItems:"center",
                      gap:8,
                      padding:"8px 12px",
                      borderRadius:"8px",
                      cursor:"pointer",
                      color:"var(--pp-text-secondary)",
                      fontSize:14
                    }}
                  >
                    <LogOut size={16} />
                    Disconnect
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button 
                type="button"
                onClick={(e) => { 
                  e.preventDefault();
                  e.stopPropagation();
                  console.log('NavbarFooter Connect button clicked');
                  setWalletModalOpen(true); 
                  console.log('NavbarFooter walletModalOpen set to true');
                }} 
                size="sm"
                aria-haspopup="dialog"
                aria-expanded={walletModalOpen}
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
                  {isConnecting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Wallet className="h-4 w-4 wallet-icon" />
                  )}
                  <span className="wallet-text">{isConnecting ? 'Connecting...' : 'Connect'}</span>
                </Button>
            )}
            <MobileNav />
          </div>
        </div>
        <div className="container category-scroll animate-fade-in" style={{display:"flex",gap:24,paddingTop:12,paddingBottom:12,overflowX:"auto",alignItems:"center",scrollBehavior:"smooth"}}>
          <Link
            to={`/?sort=trending${activeFilter !== "All" ? `&category=${activeFilter}` : ""}`}
            className="category-sort-link"
            style={{
              fontSize:"14px",
              fontWeight:activeSort==="trending"?600:500,
              color:activeSort==="trending"?"var(--pp-text)":"var(--pp-text-secondary)",
              padding:"4px 0",
              borderBottom:activeSort==="trending"?"2px solid var(--pp-primary)":"2px solid transparent",
              display:"inline-flex",
              alignItems:"center",
              lineHeight:"20px",
              gap:"6px",
              whiteSpace:"nowrap",
              transition:"all 0.2s ease-out"
            }}
          >
            <TrendingUp size={16} className="category-icon" />
            Trending
          </Link>
          <Link
            to={`/?sort=ending${activeFilter !== "All" ? `&category=${activeFilter}` : ""}`}
            className="category-sort-link"
            style={{
              fontSize:"14px",
              fontWeight:activeSort==="ending"?600:500,
              color:activeSort==="ending"?"var(--pp-text)":"var(--pp-text-secondary)",
              padding:"4px 0",
              borderBottom:activeSort==="ending"?"2px solid var(--pp-primary)":"2px solid transparent",
              display:"inline-flex",
              alignItems:"center",
              lineHeight:"20px",
              gap:"6px",
              whiteSpace:"nowrap",
              transition:"all 0.2s ease-out"
            }}
          >
            <Clock size={16} className="category-icon" />
            Ending Soon
          </Link>
          <div className="category-divider" style={{width:"1px",height:"20px",background:"var(--pp-line)",margin:"0 4px"}}></div>
          <Link
            to={`/?sort=${activeSort}`}
            className="hover-scale category-filter-btn"
            style={{
              fontSize:"14px",
              fontWeight:activeFilter==="All"?600:500,
              color:activeFilter==="All"?"var(--pp-text)":"var(--pp-text-secondary)",
              padding:"6px 12px",
              background:activeFilter==="All"?"var(--pp-chip)":"transparent",
              border:"1px solid var(--pp-line)",
              borderRadius:9999,
              display:"inline-flex",
              alignItems:"center",
              lineHeight:"20px",
              gap:"6px",
              whiteSpace:"nowrap",
              transition:"all 0.2s ease-out"
            }}
          >
            All
          </Link>
          {categories.map(cat => (
            <Link 
              key={cat.category}
              to={`/?category=${cat.category}&sort=${activeSort}`}
              className="hover-scale category-filter-btn"
              style={{
                fontSize:"14px",
                fontWeight:activeFilter===cat.category?600:500,
                color:activeFilter===cat.category?"var(--pp-text)":"var(--pp-text-secondary)",
                padding:"6px 12px",
                background:activeFilter===cat.category?"var(--pp-chip)":"transparent",
                border:"1px solid var(--pp-line)",
                borderRadius:9999,
                display:"inline-flex",
                alignItems:"center",
                lineHeight:"20px",
                gap:"8px",
                whiteSpace:"nowrap",
                transition:"all 0.2s ease-out"
              }}
            >
              {cat.category}
              <span style={{
                fontSize:"11px",
                fontWeight:600,
                color:"var(--pp-text-secondary)",
                background:"transparent",
                padding:"0 0",
                borderRadius:"6px"
              }}>
                {cat.count}
              </span>
            </Link>
          ))}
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
      <BackToTop />
      
      <WalletSelectionModal
        open={walletModalOpen}
        onOpenChange={setWalletModalOpen}
        onSelectWallet={handleWalletSelect}
        isConnecting={isConnecting}
      />
    </div>
  );
}
