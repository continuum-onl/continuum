import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ListRowContentProps {
  icon: ReactNode;
  title: string;
  /** Secondary line, e.g. "Journal · 1 hour ago". */
  meta?: ReactNode;
  metaClassName?: string;
  /** Right-hand slot (status badge, actions). */
  trailing?: ReactNode;
  className?: string;
}

/**
 * Shared list row body: leading icon tile, title with auto-fitting font size,
 * a single meta line and an optional trailing slot.
 * Purely presentational — no data logic.
 */
export function ListRowContent({ icon, title, meta, metaClassName, trailing, className }: ListRowContentProps) {
  return (
    <div className={cn("flex min-w-0 flex-1 items-center gap-3", className)}>
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-secondary/70 text-muted-foreground">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="line-clamp-2 break-words text-[17px] font-semibold leading-snug text-foreground">
          {title}
        </h3>
        {meta && (
          <p className={cn("mt-1 text-[13px] text-muted-foreground", metaClassName ?? "truncate")}>{meta}</p>
        )}
      </div>
      {trailing && <div className="flex shrink-0 items-center gap-1">{trailing}</div>}
    </div>
  );
}
