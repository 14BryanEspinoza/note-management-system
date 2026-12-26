import { EventEmitter } from "node:events";
import type { NextFunction, Request, Response } from "express";
import { describe, expect, it, vi } from "vitest";

vi.mock("../config/env", () => ({
  env: { isTest: false },
}));

import { requestLogger } from "./requestLogger";

describe("requestLogger", () => {
  it("logs request completion outside test mode", () => {
    const logSpy = vi.spyOn(console, "log").mockImplementation(() => undefined);
    const next = vi.fn() as unknown as NextFunction;
    const req = {
      method: "GET",
      originalUrl: "/api/health",
    } as unknown as Request;
    const res = Object.assign(new EventEmitter(), {
      statusCode: 200,
    }) as unknown as Response;

    requestLogger(req, res, next);
    expect(next).toHaveBeenCalled();
    res.emit("finish");

    expect(logSpy).toHaveBeenCalledTimes(1);
    expect(logSpy.mock.calls[0][0]).toMatch(/^GET \/api\/health 200 .*ms$/);
    logSpy.mockRestore();
  });
});
