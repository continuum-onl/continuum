import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { CreateEntityDialog } from "@/components/CreateEntityDialog";

const mocks = vi.hoisted(() => ({ create: vi.fn(), toast: vi.fn() }));
vi.mock("@/lib/api", () => ({ entitiesApi: { create: mocks.create } }));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: mocks.toast }) }));
vi.mock("@/hooks/usePlanGate", () => ({ usePlanGate: () => ({ canCreateEntity: true, applyUsageDelta: vi.fn(), refresh: vi.fn() }) }));
vi.mock("@/contexts/LanguageContext", () => ({ useLanguage: () => ({ t: (key: string) => key }) }));
vi.mock("@/components/ui/smooth-drawer", () => ({ default: ({ children }: { children: React.ReactNode }) => <div>{children}</div> }));
afterEach(() => { cleanup(); vi.clearAllMocks(); });

it("only sends one creation when Enter is pressed repeatedly while pending", async () => {
  let resolve!: (value: unknown) => void;
  mocks.create.mockReturnValue(new Promise(done => { resolve = done; }));
  render(<CreateEntityDialog open onOpenChange={vi.fn()} lockType />);
  const title = screen.getByPlaceholderText("ent_name_your");
  fireEvent.change(title, { target: { value: "Project" } });
  fireEvent.keyDown(title, { key: "Enter" });
  fireEvent.keyDown(title, { key: "Enter" });
  expect(mocks.create).toHaveBeenCalledTimes(1);
  resolve({ data: { id: "project-1", title: "Project" } });
  await waitFor(() => expect(screen.getByRole("button", { name: "ent_create_type" })).not.toBeDisabled());
});

it("allows retry after a failed request", async () => {
  mocks.create.mockRejectedValueOnce(new Error("failed")).mockResolvedValueOnce({ data: { id: "ok", title: "Project" } });
  render(<CreateEntityDialog open onOpenChange={vi.fn()} lockType />);
  const title = screen.getByPlaceholderText("ent_name_your");
  fireEvent.change(title, { target: { value: "Project" } });
  fireEvent.keyDown(title, { key: "Enter" });
  await waitFor(() => expect(screen.getByRole("button", { name: "ent_create_type" })).not.toBeDisabled());
  fireEvent.keyDown(title, { key: "Enter" });
  await waitFor(() => expect(mocks.create).toHaveBeenCalledTimes(2));
});