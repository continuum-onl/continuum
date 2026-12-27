import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import AppLogo from "@/components/landing/AppLogo";

const NotFound = () => {
  const { t } = useLanguage();
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6 text-foreground">
      <div className="continuum-status-card flex max-w-2xl flex-col items-center">
        <div className="mb-11 flex items-center gap-2.5">
          <AppLogo className="h-7 w-7" />
          <span className="font-sans text-xl font-semibold tracking-tight">Continuum</span>
        </div>

        <h1 className="mb-2 continuum-page-title">
          {t("au_404_title")}
        </h1>

        <p className="mb-6 text-sm leading-6 text-muted-foreground sm:text-[15px]">
          {t("au_404_desc")}
        </p>

        <Link
          to="/"
          className="inline-flex min-h-11 items-center rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          {t("au_return_home")}
        </Link>
      </div>
    </main>
  );
};

export default NotFound;
