import { ReactNode } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";

interface AuthShellProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}

/**
 * Minimal monochrome auth layout: split screen, hairline borders,
 * serif headline, no glows, no gradients.
 */
export default function AuthShell({ eyebrow = "Continuum", title, subtitle, children, footer }: AuthShellProps) {
  const { t } = useLanguage();
  return (
    <div className="min-h-screen bg-background text-foreground grid lg:grid-cols-2">
      {/* Left — form */}
      <section className="flex flex-col px-6 sm:px-10 lg:px-16 py-10">
        <header className="flex items-center justify-between">
          <Link to="/" className="label-caps text-muted-foreground hover:text-foreground transition-colors">
            {eyebrow}
          </Link>
          <Link to="/" className="text-xs text-muted-foreground hover:text-foreground transition-colors">
            ← {t("au_back")}
          </Link>
        </header>

        <div className="flex-1 flex flex-col justify-center max-w-md w-full mx-auto my-8 rounded-2xl bg-card p-6 sm:p-8">
          <h1 className="continuum-page-title">{title}</h1>
          {subtitle && <p className="mt-3 text-sm text-muted-foreground">{subtitle}</p>}
          <div className="mt-10">{children}</div>
          {footer && <div className="mt-8 text-sm text-muted-foreground">{footer}</div>}
        </div>

        <footer className="text-[11px] text-muted-foreground tracking-wider uppercase">
          © {new Date().getFullYear()} Continuum
        </footer>
      </section>

      {/* Right — typographic side */}
      <aside className="hidden lg:flex relative items-center justify-center border-l border-border/10 bg-card overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)",
            backgroundSize: "64px 64px",
          }}
        />
        <div className="relative max-w-md px-12">
          <p className="label-caps mb-6">{t("au_knowledge_structured")}</p>
          <p className="font-serif text-3xl leading-tight tracking-tight">
            {t("au_plutarch_quote")}
          </p>
          <p className="mt-4 text-xs text-muted-foreground">— Plutarch</p>
        </div>
      </aside>
    </div>
  );
}
