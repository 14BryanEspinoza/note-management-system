const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Estudiante = sequelize.define(
  "Estudiante",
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
    },
  },
  {
    timestamps: true,
    tableName: "Estudiantes",
  },
);

module.exports = Estudiante;
