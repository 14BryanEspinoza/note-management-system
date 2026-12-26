import { describe, expect, it, vi } from "vitest";
import {
  AUTH_EXPIRED_EVENT,
  clearAuthSession,
  getStoredToken,
  getStoredUser,
  notifyAuthExpired,
  saveAuthSession,
} from "./authStorage";

const usuario = {
  id: 1,
  nombre: "Administrador",
  usuario: "admin",
};

describe("authStorage", () => {
  it("saves, reads and clears the auth session", () => {
    expect(getStoredToken()).toBeNull();
    expect(getStoredUser()).toBeNull();

    saveAuthSession("token-123", usuario);
    expect(getStoredToken()).toBe("token-123");
    expect(getStoredUser()).toEqual(usuario);

    clearAuthSession();
    expect(getStoredToken()).toBeNull();
    expect(getStoredUser()).toBeNull();
  });

  it("ignores malformed or invalid stored users", () => {
    window.localStorage.setItem("note-management.auth.user", "{invalid");
    expect(getStoredUser()).toBeNull();

    window.localStorage.setItem(
      "note-management.auth.user",
      JSON.stringify({ id: "1", nombre: "Admin" }),
    );
    expect(getStoredUser()).toBeNull();

    window.localStorage.setItem(
      "note-management.auth.user",
      JSON.stringify([]),
    );
    expect(getStoredUser()).toBeNull();
  });

  it("notifies auth expiration events", () => {
    const listener = vi.fn();
    window.addEventListener(AUTH_EXPIRED_EVENT, listener);

    notifyAuthExpired();

    expect(listener).toHaveBeenCalledTimes(1);
    window.removeEventListener(AUTH_EXPIRED_EVENT, listener);
  });
});
