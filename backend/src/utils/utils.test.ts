import { describe, expect, it } from "vitest";
import { getErrorMessage } from "./errors";
import { getParam } from "./params";
import { parseInput } from "./validation";
import { updateContactoSchema } from "../validation/contactos";

describe("backend utils", () => {
  it("extracts messages from errors and raw values", () => {
    expect(getErrorMessage(new Error("fallo"))).toBe("fallo");
    expect(getErrorMessage("texto")).toBe("texto");
  });

  it("reads route params for string, array and missing values", () => {
    expect(getParam("abc")).toBe("abc");
    expect(getParam(["first", "second"])).toBe("first");
    expect(getParam([])).toBe("");
    expect(getParam(undefined)).toBe("");
  });

  it("validates partial contact updates", () => {
    const parsed = parseInput(updateContactoSchema, { asunto: "Nuevo" });
    expect(parsed).toEqual({ asunto: "Nuevo" });
    expect(() => parseInput(updateContactoSchema, {})).toThrow(
      /al menos un campo/,
    );
  });
});
