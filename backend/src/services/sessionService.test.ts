import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import Sesion from "../models/Sesion";
import { createTestUser, resetDatabase, setupDatabase } from "../test/helpers";
import {
  generateSessionToken,
  getSessionExpiration,
  removeExpiredSessions,
  startSessionCleanup,
} from "./sessionService";

describe("sessionService", () => {
  beforeAll(async () => {
    await setupDatabase();
  });

  beforeEach(async () => {
    await resetDatabase();
    await createTestUser();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  afterAll(() => {
    // Handled by the shared setup file.
  });

  it("generates unique 64-character hex tokens", () => {
    const first = generateSessionToken();
    const second = generateSessionToken();

    expect(first).toMatch(/^[a-f0-9]{64}$/);
    expect(second).toMatch(/^[a-f0-9]{64}$/);
    expect(first).not.toBe(second);
  });

  it("calculates session expiration from the configured hours", () => {
    const now = Date.now();
    const expiration = getSessionExpiration(now);

    expect(expiration.getTime()).toBe(now + 8 * 60 * 60 * 1000);
  });

  it("removes only expired sessions", async () => {
    const usuario = await createTestUser({ usuario: "cleanup" });
    const expiredToken = generateSessionToken();
    const activeToken = generateSessionToken();
    await Sesion.create({
      usuarioId: usuario.id,
      token: expiredToken,
      expiraAt: new Date(Date.now() - 60_000),
    });
    await Sesion.create({
      usuarioId: usuario.id,
      token: activeToken,
      expiraAt: new Date(Date.now() + 60_000),
    });

    expect(await removeExpiredSessions()).toBe(1);
    expect(await Sesion.findOne({ where: { token: expiredToken } })).toBeNull();
    expect(
      await Sesion.findOne({ where: { token: activeToken } }),
    ).not.toBeNull();
  });

  it("runs periodic cleanup and can be stopped", async () => {
    vi.useFakeTimers();
    const destroySpy = vi.spyOn(Sesion, "destroy").mockResolvedValue(2);

    const stop = startSessionCleanup();
    await vi.advanceTimersByTimeAsync(60 * 60 * 1000);
    stop();

    expect(destroySpy).toHaveBeenCalledTimes(1);
    destroySpy.mockRestore();
  });
});
