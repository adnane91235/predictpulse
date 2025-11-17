import React from "react";
import css from "./AdminHeaderBar.module.css";

type Props = {
  onSearch?: (q: string) => void;
  onCreateMarket?: () => void;
  onThemeToggle?: () => void;
  userName?: string;
  networkLabel?: string;
};

export default function AdminHeaderBar({
  onSearch,
  onCreateMarket,
  onThemeToggle,
  userName = "Admin",
  networkLabel = "Production",
}: Props) {
  const [q, setQ] = React.useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    onSearch?.(q);
  }

  const initials = userName
    .split(" ")
    .map((s) => s[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className={css.wrap} role="banner">
      <div className={css.left}>
        <a className={css.brand} href="/admin" aria-label="PredictPulse Admin">
          <span className={css.badge}>Predict</span>
          <span className={css.brandRest}>Pulse • Admin</span>
        </a>

        <span className={css.netPill} title="Environment">
          <span className={css.dot} />
          {networkLabel}
        </span>
      </div>

      <form className={css.search} role="search" onSubmit={submit}>
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
          <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" fill="none"/>
          <path d="M20 20l-3.2-3.2" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
        </svg>
        <input
          className={css.input}
          placeholder="Search markets, users, trades…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="Search"
        />
      </form>

      <div className={css.right}>
        <button
          className={css.ghostBtn}
          aria-label="Theme"
          title="Toggle theme"
          onClick={onThemeToggle}
        >
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path d="M12 3v2M12 19v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M3 12h2M19 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2" fill="none"/>
          </svg>
        </button>

        <button className={css.ghostBtn} aria-label="Notifications" title="Notifications">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path d="M15 17H9a4 4 0 0 1-4-4V9a7 7 0 1 1 14 0v4a4 4 0 0 1-4 4Z" stroke="currentColor" strokeWidth="2" fill="none"/>
            <path d="M10 21a2 2 0 0 0 4 0" stroke="currentColor" strokeWidth="2" fill="none"/>
          </svg>
          <span className={css.ping} />
        </button>

        <button className={css.cta} onClick={onCreateMarket}>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          Create Market
        </button>

        <div className={css.user}>
          <div className={css.avatar} aria-hidden="true">{initials}</div>
          <div className={css.userInfo}>
            <span className={css.userName}>{userName}</span>
            <span className={css.userRole}>Admin</span>
          </div>
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" className={css.chev}>
            <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none"/>
          </svg>
        </div>
      </div>
    </header>
  );
}
