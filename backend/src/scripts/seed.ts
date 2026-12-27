import sequelize from "../config/database";
import initDatabase from "../config/initDatabase";
import { env } from "../config/env";
import Estudiante from "../models/Estudiante";
import Nota from "../models/Nota";
import Usuario from "../models/Usuario";
import { getErrorMessage } from "../utils/errors";

interface SeedNota {
  materia: string;
  calificacion: number;
}

interface SeedEstudiante {
  nombre: string;
  apellido: string;
  numeroIdentificacion: string;
  anio: number;
  trimestre: number;
  correo: string;
  notas: SeedNota[];
}

interface SeedAdmin {
  nombre: string;
  usuario: string;
  password: string;
}

const DEV_ADMIN_NAME = "Administrador";
const DEV_ADMIN_USER = "admin";
const DEV_ADMIN_PASSWORD = "admin123";

const estudiantesDemo: SeedEstudiante[] = [
  {
    nombre: "Ana",
    apellido: "Martínez",
    numeroIdentificacion: "001-250101-1001A",
    anio: 5,
    trimestre: 3,
    correo: "ana.martinez@unm.edu.ni",
    notas: [
      { materia: "Programación I", calificacion: 92 },
      { materia: "Desarrollo Web", calificacion: 88 },
      { materia: "Bases de Datos", calificacion: 95 },
    ],
  },
  {
    nombre: "Luis",
    apellido: "García",
    numeroIdentificacion: "001-250102-1002B",
    anio: 4,
    trimestre: 2,
    correo: "luis.garcia@unm.edu.ni",
    notas: [
      { materia: "Programación I", calificacion: 78 },
      { materia: "Desarrollo Web", calificacion: 84 },
      { materia: "Bases de Datos", calificacion: 80 },
    ],
  },
  {
    nombre: "María",
    apellido: "López",
    numeroIdentificacion: "001-250103-1003C",
    anio: 3,
    trimestre: 1,
    correo: "maria.lopez@unm.edu.ni",
    notas: [
      { materia: "Programación I", calificacion: 65 },
      { materia: "Desarrollo Web", calificacion: 70 },
      { materia: "Bases de Datos", calificacion: 58 },
    ],
  },
  {
    nombre: "Carlos",
    apellido: "Hernández",
    numeroIdentificacion: "001-250104-1004D",
    anio: 5,
    trimestre: 2,
    correo: "carlos.hernandez@unm.edu.ni",
    notas: [
      { materia: "Programación I", calificacion: 85 },
      { materia: "Desarrollo Web", calificacion: 90 },
      { materia: "Bases de Datos", calificacion: 88 },
    ],
  },
  {
    nombre: "Sofía",
    apellido: "Rodríguez",
    numeroIdentificacion: "001-250105-1005E",
    anio: 4,
    trimestre: 1,
    correo: "sofia.rodriguez@unm.edu.ni",
    notas: [
      { materia: "Programación I", calificacion: 55 },
      { materia: "Desarrollo Web", calificacion: 48 },
      { materia: "Bases de Datos", calificacion: 62 },
    ],
  },
];

const parseArgs = (): { force: boolean } => {
  const args = process.argv.slice(2).filter((arg) => arg !== "--");
  const unknownArgs = args.filter((arg) => arg !== "--force");
  if (unknownArgs.length > 0) {
    throw new Error(
      `Argumentos no reconocidos: ${unknownArgs.join(", ")}. Uso: pnpm seed [--force]`,
    );
  }
  return { force: args.includes("--force") };
};

const resolveAdminConfig = (): SeedAdmin => {
  const usuario = env.seedAdmin.usuario;
  const password = env.seedAdmin.password;
  const nombre = env.seedAdmin.nombre ?? DEV_ADMIN_NAME;

  if (env.isProduction) {
    if (!usuario || !password) {
      throw new Error(
        "En producción debe configurar ADMIN_USER y ADMIN_PASSWORD para ejecutar el seed",
      );
    }
    return { nombre, usuario, password };
  }

  return {
    nombre,
    usuario: usuario ?? DEV_ADMIN_USER,
    password: password ?? DEV_ADMIN_PASSWORD,
  };
};

const seedDatabase = async (force: boolean): Promise<void> => {
  const admin = resolveAdminConfig();

  if (force) {
    console.log(
      "⚠️  --force especificado: se recrearán las tablas y se eliminarán los datos existentes.",
    );
    await sequelize.query("PRAGMA foreign_keys = ON;");
    await sequelize.sync({ force: true });
    await sequelize.query("PRAGMA foreign_keys = ON;");
  } else {
    await initDatabase();
  }

  const existingAdmin = await Usuario.findOne({
    where: { usuario: admin.usuario },
  });
  let adminCreated = false;
  if (!existingAdmin) {
    const salt = Usuario.generateSalt();
    await Usuario.create({
      nombre: admin.nombre,
      usuario: admin.usuario,
      salt,
      passwordHash: Usuario.hashPassword(admin.password, salt),
    });
    adminCreated = true;
  }

  let createdEstudiantes = 0;
  let createdNotas = 0;

  for (const item of estudiantesDemo) {
    const { notas, ...datosEstudiante } = item;
    const [estudiante, estudianteCreated] = await Estudiante.findOrCreate({
      where: { numeroIdentificacion: datosEstudiante.numeroIdentificacion },
      defaults: datosEstudiante,
    });
    if (estudianteCreated) createdEstudiantes += 1;

    for (const nota of notas) {
      const [, notaCreated] = await Nota.findOrCreate({
        where: { estudianteId: estudiante.id, materia: nota.materia },
        defaults: {
          estudianteId: estudiante.id,
          materia: nota.materia,
          calificacion: nota.calificacion,
        },
      });
      if (notaCreated) createdNotas += 1;
    }
  }

  console.log(
    `✅ Administrador ${adminCreated ? "creado" : "existente"}: ${admin.usuario}`,
  );
  console.log(
    `✅ Estudiantes: ${createdEstudiantes} nuevos, ${estudiantesDemo.length - createdEstudiantes} existentes`,
  );
  console.log(
    `✅ Notas: ${createdNotas} nuevas, ${estudiantesDemo.reduce((total, item) => total + item.notas.length, 0) - createdNotas} existentes`,
  );
  console.log("🎉 Seed completado correctamente");
};

const run = async (): Promise<void> => {
  const { force } = parseArgs();
  await seedDatabase(force);
};

void run()
  .catch((error) => {
    console.error("❌ Error durante el seed:", getErrorMessage(error));
    process.exitCode = 1;
  })
  .finally(async () => {
    await sequelize.close();
  });
