import { Component, useEffect, useState, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { useLanguage, type Language } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { dict } from "@/i18n/resilience";

export class AppErrorBoundary extends Component<{ children: ReactNode; language?: Language }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (!this.state.failed) return this.props.children;
    const detected = navigator.language.split("-")[0];
    const text = dict[this.props.language ?? detected as Language] ?? dict.en;
    return <div role="alert" className="min-h-[60dvh] flex items-center justify-center bg-background p-6 text-foreground">
      <div className="continuum-status-card max-w-md text-center">
        <h1 className="continuum-section-title">{text.ux_error_title}</h1>
        <p className="mt-3 text-sm text-muted-foreground">{text.ux_error_desc}</p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <Button onClick={() => this.setState({ failed: false })}>{text.ux_retry}</Button>
          <Button variant="ghost" onClick={() => window.location.reload()}>{text.ux_reload}</Button>
        </div>
      </div>
    </div>;
  }
}

export function RouteErrorBoundary({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const { language } = useLanguage();
  return <AppErrorBoundary key={pathname} language={language}>{children}</AppErrorBoundary>;
}

export function OfflineNotice() {
  const { t } = useLanguage();
  const [offline, setOffline] = useState(!navigator.onLine);
  useEffect(() => {
    const update = () => setOffline(!navigator.onLine);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);
  return offline ? <div role="status" className="fixed inset-x-0 top-0 z-[100] bg-muted px-4 pb-3 pt-[calc(.75rem+env(safe-area-inset-top))] text-center text-sm text-foreground shadow-sm">{t("ux_offline")}</div> : null;
}