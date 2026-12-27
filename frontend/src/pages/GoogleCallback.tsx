import { useEffect, useRef, useState } from "react";
import { Capacitor } from "@capacitor/core";

function isNativeState(state: string) {
  try {
    const part = state.split(".")[1];
    const b64 = part.replace(/-/g, "+").replace(/_/g, "/");
    const json = JSON.parse(atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4)));
    return json?.platform === "native";
  } catch {
    return false;
  }
}
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { authApi } from "@/lib/api";
import { extractAuthTokensFromLocation, sanitizeAuthRedirectUrl } from "@/lib/auth-redirect";
import { Loader2 } from "@/lib/heroicons";
import { useLanguage } from "@/contexts/LanguageContext";

export default function GoogleCallback() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { setTokens, refreshUser } = useAuth();
  const hasCalled = useRef(false);
  const [appLink, setAppLink] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const authTokens = extractAuthTokensFromLocation();
    sanitizeAuthRedirectUrl();

    const accessToken = authTokens?.accessToken;
    const refreshToken = authTokens?.refreshToken;
    const searchParams = new URLSearchParams(window.location.search);

    const code = searchParams.get("code");
    const state = searchParams.get("state");
    const providerError = searchParams.get("error");

    if (providerError) {
      setAuthError([providerError, searchParams.get("error_description")].filter(Boolean).join(" — "));
      return;
    }

    // Se já existem tokens na URL (redirecionamento direto)
    if (accessToken) {
      if (hasCalled.current) return;
      hasCalled.current = true;
      
      setTokens(accessToken, refreshToken || "");
      refreshUser()
        .then(() => navigate("/"))
        .catch(() => navigate("/"));
      return;
    }

    // Flow started in the Android app: hand the code back to the app instead of
    // signing in on the browser that Google redirected to.
    if (code && state && !Capacitor.isNativePlatform() && isNativeState(state)) {
      if (hasCalled.current) return;
      hasCalled.current = true;
      const query = `code=${encodeURIComponent(code)}&state=${encodeURIComponent(state)}`;
      // Chrome/Custom Tabs block automatic jumps to custom schemes (continuum://)
      // but honour Android intent:// URLs, which target the app package directly.
      const isAndroid = /android/i.test(navigator.userAgent);
      const deepLink = isAndroid
        ? `intent://google-callback?${query}#Intent;scheme=continuum;end`
        : `continuum://google-callback?${query}`;
      setAppLink(`continuum://google-callback?${query}`);
      window.location.href = deepLink;
      return;
    }

    // Se recebemos um código para trocar no backend
    if (code) {
      if (!state) {
        setAuthError(t("au_missing_state_data"));
        return;
      }

      if (hasCalled.current) return;
      hasCalled.current = true;

      authApi
        .googleCallback({
          code,
          state,
          redirectUri: window.location.origin + window.location.pathname,
        })
        .then(async ({ data }) => {
          setTokens(data.accessToken, data.refreshToken);
          // Only mark as new account when the backend says the user was just created
          if (data.isNewUser) {
            localStorage.setItem('newAccountCreated', 'true');
          }
          await refreshUser();
          navigate("/");
        })
        .catch((err) => {
          // Keep the server's user-facing error readable, without logging the
          // Axios request object (which contains the authorization code/state).
          const message = err.response?.data?.message;
          const status = err.response?.status;
          setAuthError([
            typeof status === "number" ? `HTTP ${status}` : null,
            typeof message === "string" && message ? message : t("au_google_signin_error"),
          ].filter(Boolean).join(" — "));
        });
    } else {
      navigate("/");
    }
  }, [navigate, refreshUser, setTokens, t]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-6">
      <div className="continuum-status-card">
        {authError ? (
          <>
            <h1 className="text-lg font-semibold">{t("au_authentication_error")}</h1>
            <p role="alert" className="max-w-lg select-text whitespace-pre-wrap break-words text-sm text-muted-foreground">
              {authError}
            </p>
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-5 py-3 text-sm font-medium text-primary-foreground"
            >
              {t("common_tryAgain")}
            </button>
          </>
        ) : (
          <>
            <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto" />
            <p className="text-sm text-muted-foreground">{t("au_finishing_google_signin")}</p>
          </>
        )}
        {appLink && (
          <a
            href={appLink}
            className="inline-flex items-center justify-center min-h-11 rounded-xl bg-primary px-5 py-3 text-sm font-medium text-primary-foreground"
          >
            Abrir Continuum / Open Continuum
          </a>
        )}
      </div>
    </div>
  );
}
