import crypto from "node:crypto";
import {
  DataTypes,
  Model,
  type CreationOptional,
  type InferAttributes,
  type InferCreationAttributes,
  type NonAttribute,
} from "sequelize";
import sequelize from "../config/database";
import type Sesion from "./Sesion";

class Usuario extends Model<
  InferAttributes<Usuario>,
  InferCreationAttributes<Usuario>
> {
  declare id: CreationOptional<number>;
  declare nombre: string;
  declare usuario: string;
  declare passwordHash: string;
  declare salt: string;
  declare readonly createdAt: CreationOptional<Date>;
  declare readonly updatedAt: CreationOptional<Date>;
  declare Sesiones?: NonAttribute<Sesion[]>;

  static generateSalt(): string {
    return crypto.randomBytes(16).toString("hex");
  }

  static hashPassword(password: string, salt: string): string {
    return crypto.scryptSync(password, salt, 64).toString("hex");
  }

  static verifyPassword(
    password: string,
    salt: string,
    passwordHash: string,
  ): boolean {
    const candidate = Buffer.from(Usuario.hashPassword(password, salt), "hex");
    const stored = Buffer.from(passwordHash, "hex");
    if (candidate.length === 0 || candidate.length !== stored.length) {
      return false;
    }
    return crypto.timingSafeEqual(candidate, stored);
  }
}

Usuario.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    nombre: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    usuario: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
    },
    passwordHash: {
      type: DataTypes.STRING(128),
      allowNull: false,
    },
    salt: {
      type: DataTypes.STRING(64),
      allowNull: false,
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
  },
  {
    sequelize,
    timestamps: true,
    tableName: "Usuarios",
  },
);

export default Usuario;
