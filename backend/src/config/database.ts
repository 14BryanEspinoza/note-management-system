import fs from "node:fs";
import path from "node:path";
import { Sequelize } from "sequelize";
import { env } from "./env";

if (env.databasePath !== ":memory:") {
  fs.mkdirSync(path.dirname(env.databasePath), { recursive: true });
}

const sequelize = new Sequelize({
  dialect: "sqlite",
  storage: env.databasePath,
  logging: false,
});

export default sequelize;
