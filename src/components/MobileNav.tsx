import React, { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { Button } from "./ui/button";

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
  const [isOpen, setIsOpen] = useState(false);
  const [searchParams] = useSearchParams();
  const activeFilter = searchParams.get("filter") || "All";

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        style={{
          padding: "8px",
          display: "none"
        }}
        className="mobile-menu-btn"
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </Button>

      {isOpen && (
        <div
          style={{
            position: "fixed",
            top: 64,
            left: 0,
            right: 0,
            bottom: 0,
            background: "var(--pp-surface)",
            zIndex: 99,
            overflowY: "auto",
            padding: "16px",
            borderTop: "1px solid var(--pp-line)"
          }}
          onClick={() => setIsOpen(false)}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {categories.map((cat) => (
              <Link
                key={cat.filter}
                to={cat.filter === "All" ? "/" : `/?filter=${cat.filter}`}
                style={{
                  padding: "12px 16px",
                  fontSize: "16px",
                  fontWeight: activeFilter === cat.filter ? 600 : 500,
                  color: activeFilter === cat.filter ? "var(--pp-primary)" : "var(--pp-text)",
                  background: activeFilter === cat.filter ? "var(--pp-chip)" : "transparent",
                  borderRadius: "8px",
                  transition: "all 0.2s"
                }}
              >
                {cat.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
