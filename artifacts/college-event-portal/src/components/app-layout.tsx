import { useEffect } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, LogOut } from "lucide-react";
import { useAuthStore } from "../hooks/use-auth";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useLocation();
  const { logout, user, role } = useAuthStore();

  const handleBack = () => {
    window.history.back();
  };

  const handleLogout = () => {
    logout();
    setLocation("/");
  };

  const showHeader = location !== "/" && !location.startsWith("/register/");

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
      {showHeader && (
        <header className="border-b border-border bg-card px-6 py-4 flex items-center justify-between sticky top-0 z-10">
          <button
            onClick={handleBack}
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
            data-testid="button-back"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
          
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">
              {user?.name} <span className="uppercase text-xs font-mono bg-muted px-2 py-1 rounded-sm ml-2">{role}</span>
            </span>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-sm text-destructive hover:text-destructive/80 transition-colors"
              data-testid="button-logout"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </header>
      )}
      <main className="flex-1">
        {children}
      </main>
    </div>
  );
}
