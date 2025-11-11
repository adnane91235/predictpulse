import css from "./MarketCard.module.css";

export default function MarketCardSkeleton() {
  return (
    <div className={`${css.card} card`} style={{ pointerEvents: "none" }}>
      <div 
        className={css.thumbnail} 
        style={{ 
          background: "var(--pp-chip)",
          animation: "pulse 1.5s ease-in-out infinite"
        }} 
      />
      <div className={css.content}>
        <div className={css.header}>
          <span 
            className={css.category}
            style={{
              width: "80px",
              height: "20px",
              background: "var(--pp-chip)",
              animation: "pulse 1.5s ease-in-out infinite",
              borderRadius: "4px"
            }}
          />
        </div>
        <div style={{
          height: "40px",
          background: "var(--pp-chip)",
          animation: "pulse 1.5s ease-in-out infinite",
          borderRadius: "4px",
          marginBottom: "12px"
        }} />
        <div className={css.row}>
          <div className={css.odds}>
            <div style={{
              width: "60px",
              height: "24px",
              background: "var(--pp-chip)",
              animation: "pulse 1.5s ease-in-out infinite",
              borderRadius: "4px",
              marginBottom: "4px"
            }} />
            <div style={{
              width: "30px",
              height: "14px",
              background: "var(--pp-chip)",
              animation: "pulse 1.5s ease-in-out infinite",
              borderRadius: "4px"
            }} />
          </div>
          <div className={css.meta}>
            {[1, 2, 3].map(i => (
              <span 
                key={i}
                className={css.chip}
                style={{
                  width: "70px",
                  height: "24px",
                  background: "var(--pp-chip)",
                  animation: "pulse 1.5s ease-in-out infinite",
                  animationDelay: `${i * 0.1}s`
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
