import { useEffect, useRef, useState } from "react";
import { EMAIL_AUTH_ENABLED as DEV_MODE } from "@/lib/dev-mode";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Loader2 } from "@/lib/heroicons";
import { useToast } from "@/hooks/use-toast";
import AuthShell from "@/components/auth/AuthShell";
import { useLanguage } from "@/contexts/LanguageContext";

// DEV_MODE toggle — when VITE_DEV_MODE=true, show the email/password
// login form alongside the Google sign-in button. In production this
// stays false and we redirect straight to Google.

export default function Login() {
  const { t } = useLanguage();
  const { login, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const submittingRef = useRef(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const googleSubmittingRef = useRef(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  // Production behaviour: redirect straight to Google.
  useEffect(() => {
    if (!DEV_MODE) {
      loginWithGoogle();
    }
  }, [loginWithGoogle]);

  if (!DEV_MODE) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center px-4 py-6">
        <div className="continuum-status-card flex flex-col items-center">
          <Loader2 className="h-8 w-8 animate-spin" />
          <p className="text-sm text-muted-foreground">{t("au_redirecting_google")}</p>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;
    submittingRef.current = true;
    setLoading(true);
    try {
      await login(email, password);
      navigate("/", { replace: true });
    } catch (err: any) {
      toast({
        title: t("au_login_failed"),
        description: err?.response?.data?.message || t("au_check_email_password"),
        variant: "destructive",
      });
    } finally {
      submittingRef.current = false;
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    if (googleSubmittingRef.current) return;
    googleSubmittingRef.current = true;
    setGoogleLoading(true);
    try {
      await loginWithGoogle();
    } catch {
      googleSubmittingRef.current = false;
      setGoogleLoading(false);
      toast({ title: t("au_error_starting_google"), variant: "destructive" });
    }
  };

  return (
    <AuthShell
      eyebrow="Continuum · DEV"
      title={t("au_dev_title")}
      subtitle={t("au_dev_subtitle")}
      footer={
        <span>
          {t("au_no_account")}{" "}
          <Link to="/register" className="text-foreground hover:underline">
            {t("au_create_one")}
          </Link>
        </span>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label-caps text-muted-foreground">{t("au_email")}</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 h-11 w-full rounded-xl border border-border/10 bg-muted/40 px-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring"
            placeholder="you@continuum.dev"
          />
        </div>
        <div>
          <label className="label-caps text-muted-foreground">{t("au_password")}</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 h-11 w-full rounded-xl border border-border/10 bg-muted/40 px-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring"
            placeholder="••••••••"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="h-11 w-full bg-foreground text-background text-sm font-medium rounded-xl hover:bg-foreground/90 transition disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {t("au_sign_in")}
        </button>
      </form>

      <div className="my-6 flex items-center gap-3 text-[10px] uppercase tracking-widest text-muted-foreground">
        <span className="flex-1 h-px bg-foreground/10" />
        {t("au_or")}
        <span className="flex-1 h-px bg-foreground/10" />
      </div>

      <button
        onClick={handleGoogleLogin}
        disabled={googleLoading}
        className="h-11 w-full border border-border/10 hover:border-border/40 text-sm rounded-xl transition flex items-center justify-center gap-2"
      >
        {googleLoading && <Loader2 className="h-4 w-4 animate-spin" />}
        {t("au_continue_with_google")}
      </button>
    </AuthShell>
  );
}
