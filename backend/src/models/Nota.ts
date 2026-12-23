import {
  DataTypes,
  Model,
  type CreationOptional,
  type InferAttributes,
  type InferCreationAttributes,
  type NonAttribute,
} from "sequelize";
import sequelize from "../config/database";
import Estudiante from "./Estudiante";

class Nota extends Model<InferAttributes<Nota>, InferCreationAttributes<Nota>> {
  declare id: CreationOptional<number>;
  declare estudianteId: number;
  declare materia: string;
  declare calificacion: number;
  declare readonly createdAt: CreationOptional<Date>;
  declare readonly updatedAt: CreationOptional<Date>;
  declare Estudiante?: NonAttribute<Estudiante>;
}

Nota.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    estudianteId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Estudiante,
        key: "id",
      },
      onDelete: "CASCADE",
      onUpdate: "CASCADE",
    },
    materia: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    calificacion: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      validate: {
        min: { args: [0], msg: "La calificación debe estar entre 0 y 100" },
        max: { args: [100], msg: "La calificación debe estar entre 0 y 100" },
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
    tableName: "Notas",
    indexes: [{ fields: ["estudianteId"] }],
  },
);

Nota.belongsTo(Estudiante, { foreignKey: "estudianteId" });
Estudiante.hasMany(Nota, { foreignKey: "estudianteId" });

export default Nota;
