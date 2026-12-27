import { describe, expect, it } from "vitest";
import initDatabase from "./initDatabase";
import sequelize from "./database";

describe("initDatabase legacy schema guard", () => {
  it("rejects databases that still use the legacy grado column", async () => {
    await sequelize.query(
      "CREATE TABLE `Estudiantes` (`id` INTEGER PRIMARY KEY AUTOINCREMENT, `grado` TEXT)",
    );

    await expect(initDatabase()).rejects.toThrow(/esquema anterior/);
  });
});
