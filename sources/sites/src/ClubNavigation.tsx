const sections = [
  { action: "home", label: "Parcours", icon: <><path d="M4 18c3-8 6 2 8-6s5-4 8-8" /><circle cx="4" cy="18" r="2" fill="currentColor" /><circle cx="20" cy="4" r="2" fill="currentColor" /></> },
  { action: "games", label: "Jeux", icon: <><rect x="3" y="7" width="18" height="11" rx="5" /><path d="M8 10.5v4m-2-2h4m6-1h.1m1.5 2.5h.1" /></> },
  { action: "revision-sheets", label: "Fiches", icon: <path d="M6 3h9l4 4v14H6zm9 0v4h4M9 11h7m-7 4h7" /> },
  { action: "profile", label: "Moi", icon: <><circle cx="12" cy="9" r="6" /><path d="m8.5 14-2 7 5.5-3 5.5 3-2-7" /></> },
] as const;

export type ClubSection = (typeof sections)[number]["action"];

export function ClubNavigation({ active }: { active: ClubSection }) {
  return (
    <nav className="tabbar" aria-label="Navigation principale">
      {sections.map(({ action, label, icon }) => (
        <button type="button" className="tab" key={action} data-act={action}
          aria-current={action === active ? "page" : undefined}>
          <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor"
            strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">{icon}</svg>
          <span>{label}</span>
        </button>
      ))}
    </nav>
  );
}
