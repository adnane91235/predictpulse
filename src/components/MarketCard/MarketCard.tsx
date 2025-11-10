import React from "react";
import css from "./MarketCard.module.css";
import { Market } from "../../types/models";
import { getMarketImage } from "@/lib/marketImages";

export default function MarketCard(p: Market & { slug?: string }){
  const pct = Math.round(p.yes * 100);
  const image = p.slug ? getMarketImage(p.slug) : p.image;

  return (
    <a
      href={`/market/${p.id}`}
      className={`${css.card} card`}
      aria-label={p.title}
      style={{ display: "flex", gap: 10, padding: 12, alignItems: "flex-start" }}
    >
      {image && (
        <img
          src={image}
          alt={`${p.title} thumbnail`}
          className={css.thumbnail}
          style={{ width: 40, height: 40, borderRadius: 6, objectFit: "cover", flexShrink: 0 }}
        />
      )}
      <div className={css.content} style={{ display: "flex", flexDirection: "column", gap: 8, flex: 1, minWidth: 0 }}>
        <div className={css.header} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
          <span className={css.category}>{p.category}</span>
          {p.featured && <span className={css.badge}>Featured</span>}
        </div>
        <h3 className={css.title}>{p.title}</h3>
        <div className={css.row} style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 12 }}>
          <div className={css.odds} style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <span className={css.big}>{pct}%</span>
            <span>Yes</span>
          </div>
          <div className={css.meta} style={{ display: "flex", flexDirection: "column", gap: 4, alignItems: "flex-end" }}>
            <span className={css.chip}>Vol ${p.volume.toLocaleString()}</span>
            <span className={css.chip}>OI ${p.oi.toLocaleString()}</span>
            <span className={css.chip}>Ends {new Date(p.endsAt).toLocaleDateString()}</span>
          </div>
        </div>
      </div>
    </a>
  );
}
