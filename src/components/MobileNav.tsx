import React from "react";
import { Link, useSearchParams } from "react-router-dom";

const categories = [
  { label: "🔥 Trending", filter: "All" },
  { label: "Politics", filter: "Politics" },
  { label: "Elections", filter: "Elections" },
  { label: "Sports", filter: "Sports" },
  { label: "Crypto", filter: "Crypto" },
  { label: "Finance", filter: "Finance" },
  { label: "Economy", filter: "Economy" },
  { label: "Tech", filter: "Technology" },
  { label: "AI", filter: "AI" },
  { label: "Business", filter: "Business" },
];

export default function MobileNav() {
  const [searchParams] = useSearchParams();
  const activeFilter = searchParams.get("filter") || "All";

  return (
    <div 
      style={{ 
        display: "none",
        overflowX: "auto",
        padding: "12px 16px",
        background: "var(--pp-surface)",
        borderBottom: "1px solid var(--pp-line)",
        gap: 8,
        scrollBehavior: "smooth"
      }}
      className="mobile-menu-btn"
    >
      <div style={{ display: "flex", gap: 8, minWidth: "max-content" }}>
        {categories.map((cat) => (
          <Link
            key={cat.filter}
            to={cat.filter === "All" ? "/" : `/?filter=${cat.filter}`}
            style={{
              padding: "8px 14px",
              fontSize: "14px",
              fontWeight: activeFilter === cat.filter ? 600 : 500,
              color: activeFilter === cat.filter ? "var(--pp-primary)" : "var(--pp-text)",
              background: activeFilter === cat.filter ? "var(--pp-chip)" : "transparent",
              borderRadius: "8px",
              transition: "all 0.2s ease-out",
              whiteSpace: "nowrap",
              border: activeFilter === cat.filter ? "1px solid var(--pp-primary)" : "1px solid var(--pp-line)",
              transform: "scale(1)"
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "scale(1.05)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "scale(1)";
            }}
          >
            {cat.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
