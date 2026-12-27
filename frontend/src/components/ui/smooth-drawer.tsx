/**
 * Smooth Drawer — the single bottom-sheet used across the app.
 * Based on KokonutUI Smooth Drawer (MIT, @dorianbaffier), adapted to the
 * app's tokens, framer-motion and controlled usage.
 */
import type * as React from "react";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";

const containerVariants = {
  hidden: { y: 8, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: { duration: 0.2, ease: [0.22, 1, 0.36, 1], staggerChildren: 0.03 },
  },
};

export const smoothDrawerItem = {
  hidden: { y: 6, opacity: 0 },
  visible: { y: 0, opacity: 1, transition: { duration: 0.18, ease: [0.22, 1, 0.36, 1] } },
};

interface SmoothDrawerProps {
  /** Open at a compact snap point, then expand with an upward drag. */
  expandable?: boolean;
  /** Allow an upward swipe from the body to expand a compact drawer. */
  dragFromContent?: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** Hide the visual header (title stays available to screen readers). */
  hideHeader?: boolean;
  children: React.ReactNode;
  className?: string;
  overlayClassName?: string;
  bodyClassName?: string;
  /**
   * vaul resizes/offsets the drawer when the mobile keyboard opens. Pass `false`
   * to let the browser handle it — avoids the drawer getting stuck displaced
   * after the keyboard is dismissed.
   */
  repositionInputs?: boolean;
}

export default function SmoothDrawer({
  open,
  onOpenChange,
  title,
  description,
  hideHeader = false,
  children,
  className,
  overlayClassName,
  bodyClassName,
  repositionInputs = true,
  expandable = false,
  dragFromContent = false,
}: SmoothDrawerProps) {
  const reduceMotion = useReducedMotion();
  const [activeSnapPoint, setActiveSnapPoint] = useState<number | string | null>(0.32);
  const contentRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) setActiveSnapPoint(0.32);
  }, [open]);
  useEffect(() => {
    const content = contentRef.current;
    if (!content || !open || !expandable || !dragFromContent || activeSnapPoint === 0.92) return;

    let startY: number | null = null;
    const onTouchStart = (event: TouchEvent) => {
      if (event.target instanceof Element && event.target.closest("button, a, input, textarea, select, [data-vaul-no-drag]")) {
        startY = null;
        return;
      }
      startY = event.touches[0]?.clientY ?? null;
    };
    const onTouchMove = (event: TouchEvent) => {
      const currentY = event.touches[0]?.clientY;
      if (startY === null || currentY === undefined || startY - currentY < 12) return;
      event.preventDefault();
      startY = null;
      setActiveSnapPoint(0.92);
    };
    const clearTouch = () => {
      startY = null;
    };

    content.addEventListener("touchstart", onTouchStart, { passive: true });
    content.addEventListener("touchmove", onTouchMove, { passive: false });
    content.addEventListener("touchend", clearTouch);
    content.addEventListener("touchcancel", clearTouch);
    return () => {
      content.removeEventListener("touchstart", onTouchStart);
      content.removeEventListener("touchmove", onTouchMove);
      content.removeEventListener("touchend", clearTouch);
      content.removeEventListener("touchcancel", clearTouch);
    };
  }, [activeSnapPoint, dragFromContent, expandable, open]);
  const snapProps: React.ComponentProps<typeof Drawer> = expandable ? {
    snapPoints: [0.32, 0.92],
    activeSnapPoint,
    setActiveSnapPoint,
    fadeFromIndex: 1,
    snapToSequentialPoint: true,
  } : {};
  return (
    <Drawer
      open={open}
      onOpenChange={onOpenChange}
      shouldScaleBackground={false}
      repositionInputs={repositionInputs}
      {...snapProps}
    >
      <DrawerContent
        overlayClassName={overlayClassName}
        className={cn(
          "mx-auto max-h-[88dvh] w-full max-w-lg rounded-t-3xl border-border/10 pb-[env(safe-area-inset-bottom)] shadow-2xl backdrop-blur-xl sm:bottom-4 sm:rounded-3xl",
          className,
          expandable && "h-[92dvh] max-h-[92dvh] sm:bottom-0 sm:rounded-b-none",
        )}
      >
        <motion.div
          initial={reduceMotion ? false : "hidden"}
          animate="visible"
          variants={reduceMotion ? undefined : containerVariants as never}
          ref={contentRef}
          className={cn("flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain", expandable && activeSnapPoint !== 0.92 && "overflow-y-hidden", bodyClassName)}
        >
          <motion.div variants={reduceMotion ? undefined : smoothDrawerItem as never} className={hideHeader ? "sr-only" : undefined}>
            <DrawerHeader className="space-y-1.5 px-5 pb-2 pt-4 text-center">
              <DrawerTitle className="font-serif text-2xl tracking-tight">{title ?? ""}</DrawerTitle>
              {description && (
                <DrawerDescription className="text-sm leading-relaxed text-muted-foreground">{description}</DrawerDescription>
              )}
            </DrawerHeader>
          </motion.div>
          <motion.div variants={reduceMotion ? undefined : smoothDrawerItem as never} className="min-h-0 flex-1">
            {children}
          </motion.div>
        </motion.div>
      </DrawerContent>
    </Drawer>
  );
}
