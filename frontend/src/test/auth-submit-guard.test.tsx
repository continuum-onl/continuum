import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";
import Login from "@/pages/Login";
import ForgotPassword from "@/pages/ForgotPassword";

const mocks = vi.hoisted(() => ({ login: vi.fn(), google: vi.fn(), forgot: vi.fn() }));
vi.mock("@/lib/dev-mode", () => ({ EMAIL_AUTH_ENABLED: true }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ login: mocks.login, loginWithGoogle: mocks.google }) }));
vi.mock("@/lib/api", () => ({ authApi: { forgotPassword: mocks.forgot } }));
vi.mock("@/contexts/LanguageContext", () => ({ useLanguage: () => ({ t: (key: string) => key }) }));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));
vi.mock("@/components/auth/AuthShell", () => ({ default: ({ children }: { children: React.ReactNode }) => <div>{children}</div> }));
afterEach(() => { cleanup(); vi.clearAllMocks(); });

it("ignores repeated password login submits while pending", () => {
  mocks.login.mockReturnValue(new Promise(() => {}));
  render(<MemoryRouter><Login /></MemoryRouter>);
  const button = screen.getByRole("button", { name: "au_sign_in" });
  fireEvent.submit(button.closest("form")!);
  fireEvent.submit(button.closest("form")!);
  expect(mocks.login).toHaveBeenCalledTimes(1);
});

it("ignores repeated recovery submits while pending", () => {
  mocks.forgot.mockReturnValue(new Promise(() => {}));
  render(<MemoryRouter><ForgotPassword /></MemoryRouter>);
  const email = screen.getByPlaceholderText("you@example.com");
  fireEvent.submit(email.closest("form")!);
  fireEvent.submit(email.closest("form")!);
  expect(mocks.forgot).toHaveBeenCalledTimes(1);
});

it("ignores repeated Google login clicks while pending", () => {
  mocks.google.mockReturnValue(new Promise(() => {}));
  render(<MemoryRouter><Login /></MemoryRouter>);
  const button = screen.getByRole("button", { name: "au_continue_with_google" });
  fireEvent.click(button);
  fireEvent.click(button);
  expect(mocks.google).toHaveBeenCalledTimes(1);
});