import React from "react";
import { Coins, TrendingUp, Landmark, Code, User, Vote, DollarSign, Bot, Briefcase, Trophy } from "lucide-react";

interface Category {
  category: string;
  count: number;
}

interface CategoryFilterProps {
  categories: Category[];
  selected: string | null;
  onSelect: (category: string | null) => void;
}

const categoryIcons: Record<string, any> = {
  CRYPTO: Coins,
  SPORTS: Trophy,
  ECONOMY: Landmark,
  TECHNOLOGY: Code,
  POLITICS: User,
  ELECTIONS: Vote,
  FINANCE: DollarSign,
  AI: Bot,
  BUSINESS: Briefcase,
};

export default function CategoryFilter({ categories, selected, onSelect }: CategoryFilterProps) {
  return (
    <div 
      style={{
        display: "flex",
        gap: "8px",
        alignItems: "center",
        overflowX: "auto",
        WebkitOverflowScrolling: "touch",
        scrollbarWidth: "none",
        msOverflowStyle: "none",
      }}
      className="hide-scrollbar"
    >
      <button
        onClick={() => onSelect(null)}
        style={{
          display: "flex",
          alignItems: "center",
          gap: "6px",
          padding: "6px 14px",
          fontSize: "13px",
          fontWeight: 600,
          borderRadius: "var(--pp-radius-pill)",
          border: "1px solid var(--pp-line)",
          background: selected === null ? "var(--pp-primary)" : "var(--pp-surface)",
          color: selected === null ? "#FFFFFF" : "var(--pp-text-secondary)",
          cursor: "pointer",
          transition: "all 0.2s ease",
          whiteSpace: "nowrap",
          flexShrink: 0,
        }}
        onMouseEnter={(e) => {
          if (selected !== null) {
            e.currentTarget.style.borderColor = "var(--pp-line-hover)";
            e.currentTarget.style.background = "var(--pp-chip-hover)";
          }
        }}
        onMouseLeave={(e) => {
          if (selected !== null) {
            e.currentTarget.style.borderColor = "var(--pp-line)";
            e.currentTarget.style.background = "var(--pp-surface)";
          }
        }}
      >
        All Markets
      </button>
      
      {categories.map((cat) => {
        const Icon = categoryIcons[cat.category];
        const isSelected = selected === cat.category;
        
        return (
          <button
            key={cat.category}
            onClick={() => onSelect(cat.category)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              padding: "6px 14px",
              fontSize: "13px",
              fontWeight: 600,
              borderRadius: "var(--pp-radius-pill)",
              border: "1px solid var(--pp-line)",
              background: isSelected ? "var(--pp-primary)" : "var(--pp-surface)",
              color: isSelected ? "#FFFFFF" : "var(--pp-text-secondary)",
              cursor: "pointer",
              transition: "all 0.2s ease",
              whiteSpace: "nowrap",
              flexShrink: 0,
            }}
            onMouseEnter={(e) => {
              if (!isSelected) {
                e.currentTarget.style.borderColor = "var(--pp-line-hover)";
                e.currentTarget.style.background = "var(--pp-chip-hover)";
              }
            }}
            onMouseLeave={(e) => {
              if (!isSelected) {
                e.currentTarget.style.borderColor = "var(--pp-line)";
                e.currentTarget.style.background = "var(--pp-surface)";
              }
            }}
          >
            {Icon && <Icon size={14} />}
            {cat.category}
            <span style={{
              padding: "1px 6px",
              fontSize: "11px",
              fontWeight: 700,
              borderRadius: "10px",
              background: isSelected ? "rgba(255,255,255,0.2)" : "var(--pp-chip)",
              color: isSelected ? "#FFFFFF" : "var(--pp-text-secondary)",
            }}>
              {cat.count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
