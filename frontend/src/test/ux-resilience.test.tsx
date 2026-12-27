import { cleanup, fireEvent, render, screen, renderHook, act } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { AppErrorBoundary, OfflineNotice } from "@/components/AppResilience";
import { useRenderVisibility } from "@/hooks/useRenderVisibility";
import { formatSeconds } from "@/lib/format-duration";

vi.mock("@/contexts/LanguageContext", () => ({ useLanguage: () => ({ language: "pt", t: (key: string) => key }) }));
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

it("recovers a failed screen when retry succeeds", () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  let fail = true;
  function Screen() { if (fail) throw new Error("test failure"); return <p>Recovered</p>; }
  render(<AppErrorBoundary language="pt"><Screen /></AppErrorBoundary>);
  expect(screen.getByRole("alert")).toBeInTheDocument();
  fail = false;
  fireEvent.click(screen.getByRole("button", { name: "Tentar novamente" }));
  expect(screen.getByText("Recovered")).toBeInTheDocument();
});

it("shows the offline notice and removes it on reconnect", () => {
  vi.spyOn(navigator, "onLine", "get").mockReturnValue(true);
  render(<OfflineNotice />);
  expect(screen.queryByRole("status")).toBeNull();
  vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
  fireEvent(window, new Event("offline"));
  expect(screen.getByRole("status")).toHaveTextContent("ux_offline");
  vi.spyOn(navigator, "onLine", "get").mockReturnValue(true);
  fireEvent(window, new Event("online"));
  expect(screen.queryByRole("status")).toBeNull();
});

it("pauses visual work in hidden tabs and resumes when visible", () => {
  const hidden = vi.spyOn(document, "hidden", "get").mockReturnValue(false);
  const { result } = renderHook(useRenderVisibility);
  expect(result.current.visible).toBe(true);
  act(() => { hidden.mockReturnValue(true); document.dispatchEvent(new Event("visibilitychange")); });
  expect(result.current.visible).toBe(false);
  act(() => { hidden.mockReturnValue(false); document.dispatchEvent(new Event("visibilitychange")); });
  expect(result.current.visible).toBe(true);
});

it("pauses off-screen surfaces and resumes when they return", () => {
  let intersect!: (entries: { isIntersecting: boolean }[]) => void;
  const disconnect = vi.fn();
  vi.stubGlobal("IntersectionObserver", class {
    constructor(callback: typeof intersect) { intersect = callback; }
    observe() {}
    disconnect = disconnect;
  });
  const { result, unmount } = renderHook(useRenderVisibility);
  act(() => intersect([{ isIntersecting: false }]));
  expect(result.current.visible).toBe(false);
  act(() => intersect([{ isIntersecting: true }]));
  expect(result.current.visible).toBe(true);
  unmount();
  expect(disconnect).toHaveBeenCalledTimes(1);
});

it("keeps duration formatting unchanged without a live timer subscription", () => {
  expect(formatSeconds(3661.9)).toBe("01:01:01");
  expect(formatSeconds(-1)).toBe("00:00:00");
  expect(formatSeconds(360000)).toBe("100:00:00");
});