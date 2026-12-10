import type { ReactNode } from "react";
import type { ThemeMode } from "../types/storyboard";
import { Footer } from "./Footer";
import { Header } from "./Header";

interface LayoutProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  children: ReactNode;
}

export function Layout({ theme, onToggleTheme, children }: LayoutProps) {
  return (
    <div className="app-shell">
      <Header theme={theme} onToggleTheme={onToggleTheme} />
      <main className="main-content">{children}</main>
      <Footer />
    </div>
  );
}
