import {
  DataTypes,
  Model,
  type CreationOptional,
  type InferAttributes,
  type InferCreationAttributes,
  type NonAttribute,
} from "sequelize";
import sequelize from "../config/database";
import type Nota from "./Nota";

class Estudiante extends Model<
  InferAttributes<Estudiante>,
  InferCreationAttributes<Estudiante>
> {
  declare id: CreationOptional<number>;
  declare nombre: string;
  declare apellido: string;
  declare numeroIdentificacion: string;
  declare anio: number;
  declare trimestre: number;
  declare correo: string | null;
  declare readonly createdAt: CreationOptional<Date>;
  declare readonly updatedAt: CreationOptional<Date>;
  declare Nota?: NonAttribute<Nota[]>;
}

Estudiante.init(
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
    apellido: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    numeroIdentificacion: {
      type: DataTypes.STRING(20),
      allowNull: false,
      unique: true,
    },
    anio: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        isInt: { msg: "El año debe ser un número entero" },
        min: { args: [1], msg: "El año debe estar entre 1 y 5" },
        max: { args: [5], msg: "El año debe estar entre 1 y 5" },
      },
    },
    trimestre: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        isInt: { msg: "El trimestre debe ser un número entero" },
        min: { args: [1], msg: "El trimestre debe estar entre 1 y 3" },
        max: { args: [3], msg: "El trimestre debe estar entre 1 y 3" },
      },
    },
    correo: {
      type: DataTypes.STRING(100),
      allowNull: true,
      defaultValue: null,
      validate: {
        isEmail: { msg: "El correo electrónico no es válido" },
      },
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
    tableName: "Estudiantes",
  },
);

export default Estudiante;
