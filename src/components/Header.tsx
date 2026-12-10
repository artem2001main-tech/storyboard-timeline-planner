import { NavLink } from "react-router-dom";
import type { ThemeMode } from "../types/storyboard";

interface HeaderProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
}

export function Header({ theme, onToggleTheme }: HeaderProps) {
  const isDark = theme === "dark";

  return (
    <header className="site-header">
      <div className="container header-inner">
        <NavLink to="/" className="brand-link">
          Storyboard &amp; Timeline Planner
        </NavLink>

        <nav className="nav" aria-label="Основна навігація">
          <NavLink to="/" end className="nav-link">
            Головна
          </NavLink>
          <NavLink to="/scenes" className="nav-link">
            Сцени та таймлайн
          </NavLink>
          <NavLink to="/feedback" className="nav-link">
            Зворотний зв’язок
          </NavLink>
        </nav>

        <button
          type="button"
          className="btn"
          data-theme-toggle
          aria-pressed={isDark}
          onClick={onToggleTheme}
        >
          {isDark ? "Світла тема" : "Темна тема"}
        </button>
      </div>
    </header>
  );
}
