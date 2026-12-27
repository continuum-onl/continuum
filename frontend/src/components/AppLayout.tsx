import { ReactNode, useEffect, useState } from "react";
import { useTheme } from "@/contexts/ThemeContext";
import { prefetchVisionPrice } from "@/hooks/useAdaptiveCheckout";
import { CommandPalette } from "@/components/CommandPalette";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";
import {
  StickyNote,
  Tag,
  Settings as SettingsIcon,
  Menu,
  GlobeAlt,
  Clock,
  Calendar,
  Lock,
  BarChart3,
  FolderOpen,
  Squares2x2,
} from "@/lib/heroicons";
import {
  Squares2X2Icon as Squares2x2Solid,
  DocumentTextIcon as StickyNoteSolid,
  TagIcon as TagSolid,
  ChartBarIcon as BarChart3Solid,
} from "@heroicons/react/24/solid";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { SessionNavBar } from "@/components/ui/session-nav-bar";
import { useLanguage } from "@/contexts/LanguageContext";
import { VaultPicker } from "@/components/AccountExtras";
import { WorkspaceSubmenu, WorkspaceSwitcher } from "@/components/WorkspaceSwitcher";
import { OfflineStatus } from "@/components/offline/OfflineStatus";

// Primary tabs shown in the bottom navigation bar on mobile.
const mobileTabs = [
  { to: "/notes", icon: StickyNote, iconSolid: StickyNoteSolid, key: "nav_notes" },
  { to: "/entities", icon: Tag, iconSolid: TagSolid, key: "nav_entities" },
  { to: "/insights", icon: BarChart3, iconSolid: BarChart3Solid, key: "nav_insights" },
];

export default function AppLayout({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const { theme } = useTheme();
  useEffect(() => {
    if (!user || user.plan === "VISION") return;
    const id = window.setTimeout(() => prefetchVisionPrice(language, theme), 1500);
    return () => window.clearTimeout(id);
    // Theme only styles the form; don't recreate the session when it changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, user?.plan, language]);
  const [workspaceMenuExpanded, setWorkspaceMenuExpanded] = useState(false);
  const isGraphPage = location.pathname.startsWith("/graph");
  const isNoteEditor = /^\/notes\/[^/]+$/.test(location.pathname);

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <CommandPalette />
      <VaultPicker />
      {/* Desktop hover-expand sidebar */}
      <SessionNavBar />
      {/* Hosts workspace dialogs opened from the mobile More menu. */}
      <div className="hidden"><WorkspaceSwitcher listenForCreate /></div>

      <main className={cn("min-w-0 flex-1 overflow-visible bg-background lg:ml-[3.25rem] lg:overflow-auto", !isGraphPage && !isNoteEditor && "continuum-page-enter")}>
        {children}
        {/* Spacer so content isn't hidden behind the floating mobile bottom nav */}
        {!isNoteEditor && !isGraphPage && <div className="h-[calc(5.5rem+var(--safe-area-inset-bottom,env(safe-area-inset-bottom,0px)))] lg:hidden" />}
      </main>


      {/* Desktop offline / sync indicator — floating top-right pill */}
      <div className="pointer-events-none fixed right-4 top-4 z-40 hidden lg:block">
        <div className="pointer-events-auto rounded-full border border-border/10 bg-background/80 px-1 py-0.5 shadow-sm backdrop-blur">
          <OfflineStatus compact />
        </div>
      </div>

      {/* Mobile bottom tab bar — floating, rounded */}
      {!isGraphPage && !isNoteEditor && (
        <nav
          aria-label={t("nav_more") + " · Continuum"}
          className="fixed inset-x-4 z-40 mx-auto max-w-md lg:hidden"
          style={{
            bottom: "calc(var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px)) + 0.75rem)",
          }}
        >
          <div className="continuum-tab-bar">
            {mobileTabs.map((it) => (
              <NavLink
                key={it.to}
                to={it.to}
                className={({ isActive }) =>
                  cn(
                    "flex min-h-[52px] min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:bg-accent motion-reduce:transform-none",
                    isActive ? "bg-accent text-foreground" : "text-muted-foreground",
                  )
                }
              >
                {({ isActive }) => {
                  const IconEl = isActive && it.iconSolid ? it.iconSolid : it.icon;
                  return (
                    <>
                      <span className="grid h-7 w-7 place-items-center rounded-lg">
                        <IconEl className="h-5 w-5" />
                      </span>
                      <span className="text-[10px] font-medium leading-tight">{t(it.key)}</span>
                    </>
                  );
                }}
              </NavLink>
            ))}
            <DropdownMenu
              modal={false}
              onOpenChange={(open) => {
                if (!open) setWorkspaceMenuExpanded(false);
              }}
            >
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="flex min-h-[52px] min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-1 text-muted-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:bg-accent data-[state=open]:bg-accent data-[state=open]:text-foreground"
                  aria-label={t("nav_more")}
                >
                  <span className="grid h-7 w-7 place-items-center rounded-lg">
                    <Menu className="h-5 w-5" />
                  </span>
                  <span className="text-[10px] font-medium leading-tight">{t("nav_more")}</span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top" align="end" className="relative mb-2 w-64 overflow-hidden rounded-2xl bg-popover/95 backdrop-blur-xl">
                <WorkspaceSubmenu
                  expanded={workspaceMenuExpanded}
                  onExpandedChange={setWorkspaceMenuExpanded}
                />
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => navigate("/projects")}>
                  <Clock className="mr-2 h-4 w-4" /> {t("nav_projects")}
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => navigate("/activities")}>
                  <Calendar className="mr-2 h-4 w-4" /> {t("nav_activities")}
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => navigate("/graph")}>
                  <GlobeAlt className="mr-2 h-4 w-4" /> {t("nav_graph")}
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => navigate("/vault")}>
                  <Lock className="mr-2 h-4 w-4" /> {t("nav_vault")}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuLabel className="text-xs text-muted-foreground">{user?.email}</DropdownMenuLabel>
                <DropdownMenuItem onSelect={() => navigate("/settings")}>
                  <SettingsIcon className="mr-2 h-4 w-4" /> {t("nav_settings")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

          </div>
        </nav>
      )}


    </div>
  );
}
