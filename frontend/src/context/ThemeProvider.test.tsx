import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import ThemeProvider from "./ThemeProvider";
import { useTheme } from "./ThemeContext";
import ThemeToggle from "../components/ThemeToggle";

const matchMediaMock = (dark: boolean) => {
  let listener: ((event: MediaQueryListEvent) => void) | null = null;
  const mediaQuery = {
    matches: dark,
    media: "(prefers-color-scheme: dark)",
    addEventListener: vi.fn(
      (_event: string, callback: (event: MediaQueryListEvent) => void) => {
        listener = callback;
      },
    ),
    removeEventListener: vi.fn(),
  };
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => mediaQuery),
  );
  return {
    mediaQuery,
    emitChange: (matches: boolean) =>
      listener?.({ matches } as MediaQueryListEvent),
  };
};

function ThemeProbe() {
  const { theme } = useTheme();
  return <span data-testid="theme">{theme}</span>;
}

describe("ThemeProvider", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("applies the stored theme and persists changes on toggle", async () => {
    matchMediaMock(false);
    window.localStorage.setItem("note-management.theme", "dark");
    const user = userEvent.setup();

    render(
      <ThemeProvider>
        <ThemeProbe />
        <ThemeToggle />
      </ThemeProvider>,
    );

    expect(screen.getByTestId("theme")).toHaveTextContent("dark");
    expect(document.documentElement.dataset.theme).toBe("dark");
    const toggle = screen.getByRole("button", { name: "Modo oscuro" });
    expect(toggle).toHaveAttribute("aria-pressed", "true");

    await user.click(toggle);

    expect(screen.getByTestId("theme")).toHaveTextContent("light");
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(window.localStorage.getItem("note-management.theme")).toBe("light");
    expect(toggle).toHaveAttribute("aria-pressed", "false");
  });

  it("falls back to the system preference and reacts to system changes", () => {
    const { emitChange } = matchMediaMock(true);

    render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>,
    );

    expect(screen.getByTestId("theme")).toHaveTextContent("dark");

    act(() => emitChange(false));
    expect(screen.getByTestId("theme")).toHaveTextContent("light");
    expect(window.localStorage.getItem("note-management.theme")).toBeNull();
  });

  it("ignores system changes when the user has stored a preference", () => {
    const { emitChange } = matchMediaMock(true);
    window.localStorage.setItem("note-management.theme", "dark");

    render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>,
    );

    act(() => emitChange(false));
    expect(screen.getByTestId("theme")).toHaveTextContent("dark");
  });

  it("prefers an explicit data-theme attribute and tolerates missing matchMedia", () => {
    document.documentElement.dataset.theme = "dark";
    vi.stubGlobal("matchMedia", undefined);

    render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>,
    );

    expect(screen.getByTestId("theme")).toHaveTextContent("dark");
  });

  it("throws a helpful error when useTheme is used outside the provider", () => {
    const consoleSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => undefined);

    expect(() => render(<ThemeProbe />)).toThrow(
      /useTheme debe usarse dentro de ThemeProvider/,
    );
    consoleSpy.mockRestore();
  });
});
