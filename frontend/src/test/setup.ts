import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

if (typeof window !== "undefined") {
  window.scrollTo = () => undefined;
  window.print = () => undefined;
}

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  document.documentElement.removeAttribute("data-theme");
  document.head
    .querySelectorAll('meta[name="robots"]')
    .forEach((element) => element.remove());
});
