import {
  DataTypes,
  Model,
  type CreationOptional,
  type InferAttributes,
  type InferCreationAttributes,
  type NonAttribute,
} from "sequelize";
import sequelize from "../config/database";
import Usuario from "./Usuario";

class Sesion extends Model<
  InferAttributes<Sesion>,
  InferCreationAttributes<Sesion>
> {
  declare id: CreationOptional<number>;
  declare usuarioId: number;
  declare token: string;
  declare expiraAt: Date;
  declare readonly createdAt: CreationOptional<Date>;
  declare readonly updatedAt: CreationOptional<Date>;
  declare Usuario?: NonAttribute<Usuario>;
}

Sesion.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    usuarioId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Usuario,
        key: "id",
      },
      onDelete: "CASCADE",
      onUpdate: "CASCADE",
    },
    token: {
      type: DataTypes.STRING(64),
      allowNull: false,
      unique: true,
    },
    expiraAt: {
      type: DataTypes.DATE,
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
    tableName: "Sesiones",
    indexes: [{ fields: ["usuarioId"] }, { fields: ["expiraAt"] }],
  },
);

Sesion.belongsTo(Usuario, { foreignKey: "usuarioId" });
Usuario.hasMany(Sesion, { foreignKey: "usuarioId" });

export default Sesion;
