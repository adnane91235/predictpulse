import React from "react";
import css from "./AdminTopbar.module.css";

type Props = {
  onToggleSidebar?: () => void;
  onSearch?: (q: string) => void;
  onCreateMarket?: () => void;
  onCreateBanner?: () => void;
  onCreateFlag?: () => void;
  onThemeToggle?: () => void;
  onSignOut?: () => void;
  goProfile?: () => void;
  goSettings?: () => void;
  userName?: string;
  userRole?: string;
  networkLabel?: string;
};

export default function AdminTopbar({
  onToggleSidebar,
  onSearch,
  onCreateMarket,
  onCreateBanner,
  onCreateFlag,
  onThemeToggle,
  onSignOut,
  goProfile,
  goSettings,
  userName = "Admin",
  userRole = "Owner",
  networkLabel = "Production",
}: Props) {
  const [q, setQ] = React.useState("");
  const [openCreate, setOpenCreate] = React.useState(false);
  const [openBell, setOpenBell] = React.useState(false);
  const [openUser, setOpenUser] = React.useState(false);

  const createRef = React.useRef<HTMLDivElement>(null);
  const bellRef = React.useRef<HTMLDivElement>(null);
  const userRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const t = e.target as Node;
      if (createRef.current && !createRef.current.contains(t)) setOpenCreate(false);
      if (bellRef.current && !bellRef.current.contains(t)) setOpenBell(false);
      if (userRef.current && !userRef.current.contains(t)) setOpenUser(false);
    };
    window.addEventListener("click", onClick);
    return () => window.removeEventListener("click", onClick);
  }, []);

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
      {/* LEFT */}
      <div className={css.left}>
        <button
          className={css.iconBtn}
          aria-label="Toggle sidebar"
          onClick={onToggleSidebar}
        >
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </button>

        <a className={css.brand} href="/admin" aria-label="PredictPulse Admin">
          <span className={css.badge}>Predict</span>
          <span className={css.brandRest}>Pulse • Admin</span>
        </a>

        <span className={css.netPill} title="Environment">
          <span className={css.dot} />
          {networkLabel}
        </span>
      </div>

      {/* CENTER: SEARCH */}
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
        <kbd className={css.kbd}>/</kbd>
      </form>

      {/* RIGHT */}
      <div className={css.right}>
        {/* Theme */}
        <button
          className={css.ghostBtn}
          aria-label="Toggle theme"
          title="Toggle theme"
          onClick={onThemeToggle}
        >
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path d="M12 3v2M12 19v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M3 12h2M19 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2" fill="none"/>
          </svg>
        </button>

        {/* Create split button */}
        <div className={css.split} ref={createRef}>
          <button className={css.cta} onClick={() => onCreateMarket?.()}>
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
            Create
          </button>
          <button
            className={css.splitCaret}
            aria-haspopup="menu"
            aria-expanded={openCreate}
            onClick={(e) => { e.stopPropagation(); setOpenCreate(v => !v); }}
          >
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
              <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none"/>
            </svg>
          </button>

          {openCreate && (
            <div className={css.menu} role="menu" tabIndex={-1}>
              <button role="menuitem" onClick={() => { setOpenCreate(false); onCreateMarket?.(); }}>
                ➕ Create Market
              </button>
              <button role="menuitem" onClick={() => { setOpenCreate(false); onCreateBanner?.(); }}>
                📰 Create Banner
              </button>
              <button role="menuitem" onClick={() => { setOpenCreate(false); onCreateFlag?.(); }}>
                🚩 Create Feature Flag
              </button>
            </div>
          )}
        </div>

        {/* Notifications */}
        <div className={css.iconWrap} ref={bellRef}>
          <button
            className={css.ghostBtn}
            aria-label="Notifications"
            aria-haspopup="menu"
            aria-expanded={openBell}
            onClick={(e) => { e.stopPropagation(); setOpenBell(v => !v); }}
            title="Notifications"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path d="M15 17H9a4 4 0 0 1-4-4V9a7 7 0 1 1 14 0v4a4 4 0 0 1-4 4Z" stroke="currentColor" strokeWidth="2" fill="none"/>
              <path d="M10 21a2 2 0 0 0 4 0" stroke="currentColor" strokeWidth="2" fill="none"/>
            </svg>
            <span className={css.ping} />
          </button>
          {openBell && (
            <div className={css.menu} role="menu">
              <div className={css.menuHead}>Notifications</div>
              <div className={css.noteItem}><b>Market resolved:</b> "BTC 100k 2025" → YES</div>
              <div className={css.noteItem}><b>Job OK:</b> Leaderboard refresh 15m</div>
              <button role="menuitem">View all</button>
            </div>
          )}
        </div>

        {/* User menu */}
        <div className={css.user} ref={userRef}>
          <button
            className={css.userBtn}
            aria-haspopup="menu"
            aria-expanded={openUser}
            onClick={(e) => { e.stopPropagation(); setOpenUser(v => !v); }}
          >
            <div className={css.avatar} aria-hidden="true">{initials}</div>
            <div className={css.userInfo}>
              <span className={css.userName}>{userName}</span>
              <span className={css.userRole}>{userRole}</span>
            </div>
            <svg viewBox="0 0 24 24" width="16" height="16" className={css.chev} aria-hidden="true">
              <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none"/>
            </svg>
          </button>
          {openUser && (
            <div className={css.menuRight} role="menu">
              <button role="menuitem" onClick={() => { setOpenUser(false); goProfile?.(); }}>👤 Profile</button>
              <button role="menuitem" onClick={() => { setOpenUser(false); goSettings?.(); }}>⚙️ Settings</button>
              <hr className={css.divider} />
              <button role="menuitem" onClick={() => { setOpenUser(false); onSignOut?.(); }}>🚪 Sign out</button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
