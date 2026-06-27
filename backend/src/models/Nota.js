const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");
const Estudiante = require("./Estudiante");

const Nota = sequelize.define(
  "Nota",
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
    },
    materia: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    calificacion: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      validate: {
        min: 0,
        max: 100,
      },
    },
  },
  {
    timestamps: true,
    tableName: "Notas",
  },
);

Nota.belongsTo(Estudiante, { foreignKey: "estudianteId" });
Estudiante.hasMany(Nota, { foreignKey: "estudianteId" });

module.exports = Nota;
