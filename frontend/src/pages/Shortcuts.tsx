import { Link } from "react-router-dom";
import {
  ArrowLeftIcon, ArrowsRightLeftIcon, ArrowsPointingOutIcon,
  HandRaisedIcon, DocumentDuplicateIcon, MagnifyingGlassIcon,
  DevicePhoneMobileIcon, ComputerDesktopIcon, PencilSquareIcon,
  TagIcon, DocumentTextIcon, ClockIcon, Bars3BottomLeftIcon,
  CheckIcon, CommandLineIcon, XMarkIcon,
} from "@heroicons/react/24/outline";
import type { ComponentType } from "react";
import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLanguage } from "@/contexts/LanguageContext";

type Tip = { key: string; icon: ComponentType<{ className?: string }>; keys?: string[]; desc?: string };
const mobile: Tip[] = [
  { key: "swipe", icon: ArrowsRightLeftIcon },
  { key: "hold", icon: HandRaisedIcon },
  { key: "select", icon: CheckIcon },
  { key: "drawer", icon: ArrowsPointingOutIcon },
  { key: "toolbar", icon: Bars3BottomLeftIcon },
  { key: "graph", icon: ArrowsPointingOutIcon },
];
const desktop: Tip[] = [
  { key: "search", icon: MagnifyingGlassIcon, keys: ["Ctrl / ⌘", "K"] },
  { key: "hold", icon: PencilSquareIcon, keys: ["Ctrl / ⌘", "Shift", "N"], desc: "capture_desc" },
  { key: "savecapture", icon: CheckIcon, keys: ["Ctrl / ⌘", "Enter"] },
  { key: "escape", icon: XMarkIcon, keys: ["Esc"] },
];
const editor: Tip[] = [
  { key: "slash", icon: CommandLineIcon, keys: ["/"] },
  { key: "entity", icon: TagIcon, keys: ["@"] },
  { key: "note", icon: DocumentTextIcon, keys: ["#"] },
  { key: "capsule", icon: ClockIcon },
  { key: "find", icon: MagnifyingGlassIcon, keys: ["Ctrl / ⌘", "F"] },
  { key: "save", icon: CheckIcon, keys: ["Ctrl / ⌘", "S"] },
  { key: "bold", icon: PencilSquareIcon, keys: ["Ctrl / ⌘", "B"], desc: "format_desc" },
  { key: "italic", icon: PencilSquareIcon, keys: ["Ctrl / ⌘", "I"], desc: "format_desc" },
  { key: "underline", icon: PencilSquareIcon, keys: ["Ctrl / ⌘", "U"], desc: "format_desc" },
  { key: "duplicate", icon: DocumentDuplicateIcon, keys: ["Ctrl / ⌘", "Shift", "D"] },
];

function TipList({ items }: { items: Tip[] }) {
  const { t } = useLanguage();
  return (
    <ul className="continuum-list mt-4 divide-y divide-border/10">
      {items.map(({ key, icon: Icon, keys, desc }) => (
        <li key={key} className="flex items-start gap-3 py-4">
          <Icon className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
              <h3 className="text-sm font-medium text-foreground">{t(`tips_${key}`)}</h3>
              {keys && (
                <span className="flex flex-wrap items-center gap-1.5">
                  {keys.map((value, index) => (
                    <span key={value} className="inline-flex items-center gap-1.5">
                      {index > 0 && <span className="text-xs text-muted-foreground" aria-hidden="true">+</span>}
                      <kbd className="rounded-lg border border-border/10 bg-muted px-2 py-1 font-mono text-xs text-foreground">{value}</kbd>
                    </span>
                  ))}
                </span>
              )}
            </div>
            {key !== "duplicate" && (
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">{t(`tips_${desc ?? `${key}_desc`}`)}</p>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function Shortcuts() {
  const { t } = useLanguage();
  const defaultTab = typeof window !== "undefined" && window.matchMedia("(max-width: 1023px)").matches ? "mobile" : "desktop";
  return (
    <AppLayout>
      <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 lg:py-12">
        <Button asChild variant="quiet" size="sm" className="continuum-touch-control mb-6 rounded-xl">
          <Link to="/settings"><ArrowLeftIcon className="h-4 w-4" />{t("tips_back")}</Link>
        </Button>
        <header className="mb-8">
          <h1 className="continuum-page-title">{t("tips_title")}</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{t("tips_intro")}</p>
        </header>
        <Tabs defaultValue={defaultTab}>
          <TabsList className="grid h-auto w-full grid-cols-3 gap-1 rounded-lg bg-secondary p-1">
            <TabsTrigger value="mobile" className="min-w-0 gap-1 whitespace-normal px-1 py-2.5 text-xs sm:gap-2 sm:text-sm"><DevicePhoneMobileIcon className="h-4 w-4 shrink-0" /><span>{t("tips_mobile")}</span></TabsTrigger>
            <TabsTrigger value="desktop" className="min-w-0 gap-1 whitespace-normal px-1 py-2.5 text-xs sm:gap-2 sm:text-sm"><ComputerDesktopIcon className="h-4 w-4 shrink-0" /><span>{t("tips_desktop")}</span></TabsTrigger>
            <TabsTrigger value="editor" className="min-w-0 gap-1 whitespace-normal px-1 py-2.5 text-xs sm:gap-2 sm:text-sm"><PencilSquareIcon className="h-4 w-4 shrink-0" /><span>{t("tips_editor")}</span></TabsTrigger>
          </TabsList>
          {[
            { id: "mobile", items: mobile },
            { id: "desktop", items: desktop },
            { id: "editor", items: editor },
          ].map(({ id, items }) => (
            <TabsContent key={id} value={id} className="mt-8">
              <h2 className="continuum-section-title">{t(`tips_${id}_section`)}</h2>
              {id !== "mobile" && <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{t("tips_modifier")}</p>}
              <TipList items={items} />
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </AppLayout>
  );
}