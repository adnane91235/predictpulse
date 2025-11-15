import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { 
  Home, 
  TrendingUp, 
  Search, 
  Trophy, 
  Wallet, 
  User, 
  LogOut,
  Menu,
  Info,
  Loader2
} from "lucide-react";
import logo from "@/assets/logo.png";
import { useState, useEffect } from "react";
import CategoryFilter from "@/components/CategoryFilter";
import { fetchCategories } from "@/lib/apiClient";
import WalletSelectionModal from "@/components/WalletSelectionModal";
import { toast } from "sonner";

export default function Navbar() {
  const nav = useNavigate();
  const { user, isConnecting, connectWallet, disconnectWallet } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [categories, setCategories] = useState<{category: string; count: number}[]>([]);
  const [searchParams] = useSearchParams();
  const category = searchParams.get("category");
  const [walletModalOpen, setWalletModalOpen] = useState(false);

  useEffect(() => {
    fetchCategories().then(setCategories);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      nav(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  const handleCategorySelect = (cat: string | null) => {
    const params = new URLSearchParams(searchParams);
    if (cat) {
      params.set("category", cat);
    } else {
      params.delete("category");
    }
    nav(`/?${params.toString()}`);
  };

  const handleWalletSelect = async (walletName: string) => {
    console.log('handleWalletSelect called with:', walletName);
    setWalletModalOpen(false);
    await connectWallet(walletName);
  };

  const navLinks = [
    { to: "/", icon: Home, label: "Markets" },
    { to: "/trending", icon: TrendingUp, label: "Trending" },
    { to: "/portfolio", icon: Wallet, label: "Portfolio" },
    { to: "/leaderboard", icon: Trophy, label: "Leaderboard" },
    { to: "/about", icon: Info, label: "About" },
  ];

  return (
      <nav style={{
        position: "sticky",
        top: 0,
        zIndex: 40, // Keep below dialog overlay (z-50)
        background: "var(--pp-surface)",
        borderBottom: "1px solid var(--pp-line)",
        boxShadow: "0 2px 8px rgba(0,0,0,0.04)"
      }}>
      <div className="container mx-auto px-4">
        <div style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          height: "64px",
          gap: "16px"
        }}>
          {/* Logo */}
          <Link 
            to="/" 
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              fontFamily: "Inter Tight",
              fontWeight: 800,
              fontSize: "20px",
              letterSpacing: "-0.02em",
              color: "var(--pp-text)",
              textDecoration: "none"
            }}
          >
            <img 
              src={logo} 
              alt="PredictPlus" 
              style={{
                width: "36px",
                height: "36px",
                objectFit: "contain"
              }} 
            />
            <span className="hidden sm:inline">PredictPlus</span>
          </Link>

          {/* Search Bar */}
          <form 
            onSubmit={handleSearch}
            style={{
              flex: 1,
              maxWidth: "500px",
              display: "none"
            }}
            className="md:block"
          >
            <div style={{
              position: "relative",
              display: "flex",
              alignItems: "center"
            }}>
              <Search 
                size={18} 
                style={{
                  position: "absolute",
                  left: "12px",
                  color: "var(--pp-text-secondary)"
                }} 
              />
              <input
                type="text"
                placeholder="Search markets..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  width: "100%",
                  height: "40px",
                  paddingLeft: "40px",
                  paddingRight: "12px",
                  fontSize: "14px",
                  borderRadius: "8px",
                  border: "1px solid var(--pp-line)",
                  background: "var(--pp-chip)",
                  color: "var(--pp-text)",
                  outline: "none",
                  transition: "all 0.2s ease"
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = "var(--pp-primary)";
                  e.currentTarget.style.background = "var(--pp-surface)";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = "var(--pp-line)";
                  e.currentTarget.style.background = "var(--pp-chip)";
                }}
              />
            </div>
          </form>

          {/* Desktop Navigation Links */}
          <div style={{
            display: "none",
            gap: "8px",
            alignItems: "center"
          }} className="lg:flex">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "8px 12px",
                  fontSize: "14px",
                  fontWeight: 500,
                  color: "var(--pp-text-secondary)",
                  textDecoration: "none",
                  borderRadius: "6px",
                  transition: "all 0.2s ease"
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "var(--pp-chip)";
                  e.currentTarget.style.color = "var(--pp-text)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "transparent";
                  e.currentTarget.style.color = "var(--pp-text-secondary)";
                }}
              >
                <link.icon size={16} />
                <span>{link.label}</span>
              </Link>
            ))}
          </div>

          {/* Wallet / User Menu */}
          <div style={{
            display: "flex",
            alignItems: "center",
            gap: "12px"
          }}>
            {user ? (
              <>
                <Link to="/portfolio">
                  <Button
                    variant="outline"
                    size="sm"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      fontSize: "14px",
                      fontWeight: 600,
                      height: "40px",
                      paddingLeft: "16px",
                      paddingRight: "16px",
                      borderRadius: "8px",
                      border: "1px solid var(--pp-line)",
                      background: "var(--pp-surface)",
                      color: "var(--pp-text)",
                      transition: "all 0.2s ease"
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = "var(--pp-primary)";
                      e.currentTarget.style.background = "var(--pp-chip)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = "var(--pp-line)";
                      e.currentTarget.style.background = "var(--pp-surface)";
                    }}
                  >
                    <Wallet size={18} />
                    <span className="hidden sm:inline" style={{ fontWeight: 600 }}>
                      ${user.balanceUsd?.toFixed(2) || "0.00"}
                    </span>
                  </Button>
                </Link>
                
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      style={{
                        width: "40px",
                        height: "40px",
                        padding: 0,
                        borderRadius: "50%",
                        border: "2px solid var(--pp-line)",
                        background: user.avatarUrl ? "transparent" : "var(--pp-chip)",
                        color: "var(--pp-text)",
                        transition: "all 0.2s ease",
                        overflow: "hidden"
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = "var(--pp-primary)";
                        if (!user.avatarUrl) {
                          e.currentTarget.style.background = "var(--pp-primary-ink)";
                        }
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = "var(--pp-line)";
                        if (!user.avatarUrl) {
                          e.currentTarget.style.background = "var(--pp-chip)";
                        }
                      }}
                    >
                      {user.avatarUrl ? (
                        <img 
                          src={user.avatarUrl} 
                          alt={user.username || "User avatar"}
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover"
                          }}
                          onError={(e) => {
                            // Fallback to icon if image fails to load
                            e.currentTarget.style.display = "none";
                            e.currentTarget.parentElement!.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>';
                          }}
                        />
                      ) : (
                        <User size={18} />
                      )}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuLabel>
                      {user.username || "User"}
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => nav("/portfolio")}>
                      <TrendingUp size={16} style={{ marginRight: "8px" }} />
                      Portfolio
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => nav(`/profile/${user.username}`)}>
                      <User size={16} style={{ marginRight: "8px" }} />
                      Profile
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={disconnectWallet}>
                      <LogOut size={16} style={{ marginRight: "8px" }} />
                      Disconnect
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <Button
                type="button"
                onClick={async () => {
                  console.log('Connect Wallet button clicked');
                  setWalletModalOpen(true);
                  // Fallback: if no wallet extension is detected, try direct connect to show helpful errors/toasts
                  setTimeout(() => {
                    const w: any = window as any;
                    const detected = !!(w?.solana || w?.solflare || w?.backpack || w?.coinbaseSolana);
                    if (!detected && !isConnecting) {
                      console.log('No wallets detected - invoking direct connect fallback');
                      connectWallet().catch((e: any) => console.warn('Direct connect fallback error:', e));
                    }
                  }, 150);
                }}
                size="sm"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  fontSize: "14px",
                  fontWeight: 600,
                  height: "40px",
                  paddingLeft: "20px",
                  paddingRight: "20px",
                  borderRadius: "8px",
                  background: "var(--pp-primary)",
                  color: "#fff",
                  border: "none",
                  boxShadow: "0 2px 8px var(--pp-primary-glow)",
                  transition: "all 0.2s ease"
                }}
                onMouseEnter={(e) => {
                  if (!isConnecting) {
                    e.currentTarget.style.background = "var(--pp-primary-hover)";
                    e.currentTarget.style.transform = "translateY(-1px)";
                    e.currentTarget.style.boxShadow = "0 4px 12px var(--pp-primary-glow)";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isConnecting) {
                    e.currentTarget.style.background = "var(--pp-primary)";
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow = "0 2px 8px var(--pp-primary-glow)";
                  }
                }}
              >
                {isConnecting ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <Wallet size={18} />
                )}
                <span>{isConnecting ? "Connecting..." : "Connect Wallet"}</span>
              </Button>
            )}

            {/* Mobile Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="lg:hidden"
                  style={{
                    width: "40px",
                    height: "40px",
                    padding: 0,
                    borderRadius: "8px",
                    border: "1px solid var(--pp-line)",
                    background: "var(--pp-surface)",
                    color: "var(--pp-text)",
                    transition: "all 0.2s ease"
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = "var(--pp-primary)";
                    e.currentTarget.style.background = "var(--pp-chip)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = "var(--pp-line)";
                    e.currentTarget.style.background = "var(--pp-surface)";
                  }}
                >
                  <Menu size={20} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {navLinks.map((link) => (
                  <DropdownMenuItem key={link.to} onClick={() => nav(link.to)}>
                    <link.icon size={16} style={{ marginRight: "8px" }} />
                    {link.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        
        {/* Category Filter Row */}
        <div style={{
          borderTop: "1px solid var(--pp-line)",
          padding: "12px 0",
          overflowX: "auto",
        }}>
          <CategoryFilter 
            categories={categories}
            selected={category}
            onSelect={handleCategorySelect}
          />
        </div>
      </div>
      
      <WalletSelectionModal
        open={walletModalOpen}
        onOpenChange={setWalletModalOpen}
        onSelectWallet={handleWalletSelect}
        isConnecting={isConnecting}
      />
    </nav>
  );
}
