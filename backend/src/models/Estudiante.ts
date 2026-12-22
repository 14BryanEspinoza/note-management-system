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
  declare grado: string;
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
    grado: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    correo: {
      type: DataTypes.STRING(100),
      allowNull: true,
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
