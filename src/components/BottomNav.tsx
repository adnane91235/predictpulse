import { Link, useLocation } from "react-router-dom";
import { Home, TrendingUp, Search, Trophy, User } from "lucide-react";

export default function BottomNav() {
  const location = useLocation();
  
  const navItems = [
    { to: "/", icon: Home, label: "Home" },
    { to: "/leaderboard", icon: Trophy, label: "Leaderboard" },
    { to: "/search", icon: Search, label: "Search" },
    { to: "/portfolio", icon: TrendingUp, label: "Portfolio" },
    { to: "/profile/me", icon: User, label: "Profile" },
  ];

  const isActive = (path: string) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  };

  return (
    <nav 
      className="mobile-only-nav"
      style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        background: "var(--pp-surface)",
        borderTop: "1px solid var(--pp-line)",
        boxShadow: "0 -2px 12px rgba(0,0,0,0.08)",
        padding: "8px 0",
        paddingBottom: "max(8px, env(safe-area-inset-bottom))"
      }}
    >
      <div style={{
        display: "flex",
        justifyContent: "space-around",
        alignItems: "center",
        maxWidth: "600px",
        margin: "0 auto",
        padding: "0 16px"
      }}>
        {navItems.map((item) => {
          const active = isActive(item.to);
          return (
            <Link
              key={item.to}
              to={item.to}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "4px",
                padding: "8px 12px",
                borderRadius: "8px",
                textDecoration: "none",
                transition: "all 0.2s ease",
                background: active ? "var(--pp-chip)" : "transparent",
                minWidth: "64px"
              }}
            >
              <item.icon 
                size={22} 
                style={{
                  color: active ? "var(--pp-primary)" : "var(--pp-text-secondary)",
                  transition: "color 0.2s ease"
                }}
              />
              <span style={{
                fontSize: "11px",
                fontWeight: active ? 600 : 500,
                color: active ? "var(--pp-primary)" : "var(--pp-text-secondary)",
                transition: "all 0.2s ease",
                letterSpacing: "0.01em"
              }}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
