import React from "react";
import css from "./MarketCard.module.css";
import { Market } from "../../types/models";
import { getMarketImage } from "@/lib/marketImages";

export default function MarketCard(p: Market & { slug?: string }){
  const pct = Math.round(p.yes * 100);
  const image = p.slug ? getMarketImage(p.slug) : p.image;

  return (
    <a href={`/market/${p.id}`} className={`${css.card} card`} aria-label={p.title}>
      {image && (
        <img src={image} alt={`${p.title} thumbnail`} className={css.thumbnail} />
      )}
      <div className={css.content}>
        <div className={css.header}>
          <span className={css.category}>{p.category}</span>
          {p.featured && <span className={css.badge}>Featured</span>}
        </div>
        <h3 className={css.title}>{p.title}</h3>
        <div className={css.row}>
          <div className={css.odds}><span className={css.big}>{pct}%</span><span>Yes</span></div>
          <div className={css.meta}>
            <span className={css.chip}>Vol ${p.volume.toLocaleString()}</span>
            <span className={css.chip}>OI ${p.oi.toLocaleString()}</span>
            <span className={css.chip}>Ends {new Date(p.endsAt).toLocaleDateString()}</span>
          </div>
        </div>
      </div>
    </a>
  );
}
