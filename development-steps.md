# 📋 Guía Paso a Paso - Desarrollo del Proyecto

> **Última actualización:** 26 de Junio, 2026  
> **Estado:** Guía de Desarrollo Ordenada

---

## 📚 Índice

1. [Fase 0: Preparación](#fase-0-preparación)
2. [Fase 1: Estructura Base](#fase-1-estructura-base)
3. [Fase 2: Backend Inicial](#fase-2-backend-inicial)
4. [Fase 3: Base de Datos](#fase-3-base-de-datos)
5. [Fase 4: API REST](#fase-4-api-rest)
6. [Fase 5: Frontend Base](#fase-5-frontend-base)
7. [Fase 6: Landing Page](#fase-6-landing-page)
8. [Fase 7: Módulo Estudiantes](#fase-7-módulo-estudiantes)
9. [Fase 8: Módulo Notas](#fase-8-módulo-notas)
10. [Fase 9: Módulo Reportes](#fase-9-módulo-reportes)
11. [Fase 10: Estilos y Diseño](#fase-10-estilos-y-diseño)
12. [Fase 11: Testing y Ajustes](#fase-11-testing-y-ajustes)
13. [Fase 12: Empaquetado](#fase-12-empaquetado)

---

## FASE 0: Preparación

**Duración estimada:** 10 minutos  
**Objetivo:** Preparar el ambiente de desarrollo

### Paso 0.1: Verificar Node.js

```bash
node --version  # Debe ser v16 o superior
npm --version   # Verificar npm
```

### Paso 0.2: Crear estructura de carpetas

```bash
cd /home/bry14/dev/projects/note-management-system
mkdir -p backend frontend
```

### Paso 0.3: Inicializar Git

```bash
cd /home/bry14/dev/projects/note-management-system
git init
touch .gitignore
```

### Paso 0.4: Crear .gitignore global

```
node_modules/
.env
.env.local
*.sqlite
*.sqlite-wal
.DS_Store
dist/
build/
.vscode/
.idea/
```

---

## FASE 1: Estructura Base

**Duración estimada:** 15 minutos  
**Objetivo:** Crear la estructura de carpetas completa

### Paso 1.1: Estructura del Backend

```bash
cd backend
mkdir -p src/{controllers,routes,models,middleware,config,services}
touch src/server.js
touch .env.example
touch package.json
```

### Paso 1.2: Estructura del Frontend

```bash
cd ../frontend
mkdir -p src/{components,pages,services,styles}
touch src/App.js
touch src/index.js
touch .env.example
touch package.json
```

### Paso 1.3: Archivos de documentación

```bash
cd ..
touch README.md
touch .gitignore
```

### Checklist de esta fase:

- [ ] Carpeta `backend` con subcarpetas
- [ ] Carpeta `frontend` con subcarpetas
- [ ] Archivos `package.json` creados
- [ ] `.gitignore` configurado

---

## FASE 2: Backend Inicial

**Duración estimada:** 20 minutos  
**Objetivo:** Configurar Express.js y dependencias

### Paso 2.1: Crear package.json del Backend

```bash
cd backend
npm init -y
```

### Paso 2.2: Instalar dependencias

```bash
npm install express cors dotenv sequelize sqlite3
npm install --save-dev nodemon
```

### Paso 2.3: Configurar scripts en package.json

```json
"scripts": {
  "start": "node src/server.js",
  "dev": "nodemon src/server.js"
}
```

### Paso 2.4: Crear archivo .env.example

```
PORT=5000
NODE_ENV=development
DATABASE_PATH=./database.sqlite
```

### Paso 2.5: Crear archivo .env (real)

```
PORT=5000
NODE_ENV=development
DATABASE_PATH=./database.sqlite
```

### Paso 2.6: Crear servidor básico (src/server.js)

```javascript
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors());
app.use(express.json());

// Rutas de prueba
app.get("/api/health", (req, res) => {
  res.json({ status: "Backend funcionando correctamente" });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`✅ Servidor corriendo en puerto ${PORT}`);
});
```

### Paso 2.7: Probar servidor

```bash
npm run dev
# Debe mostrar: ✅ Servidor corriendo en puerto 5000
```

### Checklist de esta fase:

- [ ] package.json configurado
- [ ] Dependencias instaladas (express, cors, dotenv, sequelize, sqlite3)
- [ ] .env creado
- [ ] server.js básico funcionando
- [ ] Servidor responde en http://localhost:5000/api/health

---

## FASE 3: Base de Datos

**Duración estimada:** 25 minutos  
**Objetivo:** Configurar Sequelize y crear modelos

### Paso 3.1: Crear archivo de configuración (src/config/database.js)

```javascript
const { Sequelize } = require("sequelize");
const path = require("path");

const sequelize = new Sequelize({
  dialect: "sqlite",
  storage: path.join(__dirname, "../../database.sqlite"),
  logging: false,
});

module.exports = sequelize;
```

### Paso 3.2: Crear modelo Estudiante (src/models/Estudiante.js)

```javascript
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
```

### Paso 3.3: Crear modelo Nota (src/models/Nota.js)

```javascript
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
```

### Paso 3.4: Crear archivo de inicialización (src/config/initDatabase.js)

```javascript
const sequelize = require("./database");
const Estudiante = require("../models/Estudiante");
const Nota = require("../models/Nota");

const initDatabase = async () => {
  try {
    await sequelize.sync({ alter: true });
    console.log("✅ Base de datos sincronizada correctamente");
  } catch (error) {
    console.error("❌ Error al sincronizar base de datos:", error);
    process.exit(1);
  }
};

module.exports = initDatabase;
```

### Paso 3.5: Actualizar server.js

```javascript
const express = require("express");
const cors = require("cors");
require("dotenv").config();
const initDatabase = require("./config/initDatabase");

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors());
app.use(express.json());

// Inicializar base de datos
initDatabase();

// Rutas de prueba
app.get("/api/health", (req, res) => {
  res.json({ status: "Backend funcionando correctamente" });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`✅ Servidor corriendo en puerto ${PORT}`);
});
```

### Paso 3.6: Probar base de datos

```bash
npm run dev
# Debe mostrar: ✅ Base de datos sincronizada correctamente
```

### Checklist de esta fase:

- [ ] Archivo database.js configurado
- [ ] Modelo Estudiante creado
- [ ] Modelo Nota creado
- [ ] Inicialización de base de datos configurada
- [ ] Base de datos se sincroniza sin errores
- [ ] Archivo database.sqlite creado

---

## FASE 4: API REST

**Duración estimada:** 40 minutos  
**Objetivo:** Implementar todos los endpoints de la API

### Paso 4.1: Crear controlador de Estudiantes (src/controllers/estudiantesController.js)

```javascript
const Estudiante = require("../models/Estudiante");

// Obtener todos los estudiantes
exports.getAll = async (req, res) => {
  try {
    const estudiantes = await Estudiante.findAll();
    res.json(estudiantes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Obtener estudiante por ID
exports.getById = async (req, res) => {
  try {
    const estudiante = await Estudiante.findByPk(req.params.id);
    if (!estudiante)
      return res.status(404).json({ error: "Estudiante no encontrado" });
    res.json(estudiante);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Crear estudiante
exports.create = async (req, res) => {
  try {
    const { nombre, apellido, numeroIdentificacion, grado, correo } = req.body;
    const estudiante = await Estudiante.create({
      nombre,
      apellido,
      numeroIdentificacion,
      grado,
      correo,
    });
    res.status(201).json(estudiante);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Actualizar estudiante
exports.update = async (req, res) => {
  try {
    const estudiante = await Estudiante.findByPk(req.params.id);
    if (!estudiante)
      return res.status(404).json({ error: "Estudiante no encontrado" });

    await estudiante.update(req.body);
    res.json(estudiante);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Eliminar estudiante
exports.delete = async (req, res) => {
  try {
    const estudiante = await Estudiante.findByPk(req.params.id);
    if (!estudiante)
      return res.status(404).json({ error: "Estudiante no encontrado" });

    await estudiante.destroy();
    res.json({ message: "Estudiante eliminado correctamente" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
```

### Paso 4.2: Crear rutas de Estudiantes (src/routes/estudiantesRoutes.js)

```javascript
const express = require("express");
const router = express.Router();
const estudiantesController = require("../controllers/estudiantesController");

router.get("/", estudiantesController.getAll);
router.get("/:id", estudiantesController.getById);
router.post("/", estudiantesController.create);
router.put("/:id", estudiantesController.update);
router.delete("/:id", estudiantesController.delete);

module.exports = router;
```

### Paso 4.3: Crear controlador de Notas (src/controllers/notasController.js)

```javascript
const Nota = require("../models/Nota");
const Estudiante = require("../models/Estudiante");

// Obtener todas las notas
exports.getAll = async (req, res) => {
  try {
    const notas = await Nota.findAll({ include: Estudiante });
    res.json(notas);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Obtener notas de un estudiante
exports.getByEstudiante = async (req, res) => {
  try {
    const notas = await Nota.findAll({
      where: { estudianteId: req.params.id },
      include: Estudiante,
    });
    res.json(notas);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Crear nota
exports.create = async (req, res) => {
  try {
    const { estudianteId, materia, calificacion } = req.body;
    const nota = await Nota.create({
      estudianteId,
      materia,
      calificacion,
    });
    res.status(201).json(nota);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Actualizar nota
exports.update = async (req, res) => {
  try {
    const nota = await Nota.findByPk(req.params.id);
    if (!nota) return res.status(404).json({ error: "Nota no encontrada" });

    await nota.update(req.body);
    res.json(nota);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Eliminar nota
exports.delete = async (req, res) => {
  try {
    const nota = await Nota.findByPk(req.params.id);
    if (!nota) return res.status(404).json({ error: "Nota no encontrada" });

    await nota.destroy();
    res.json({ message: "Nota eliminada correctamente" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
```

### Paso 4.4: Crear rutas de Notas (src/routes/notasRoutes.js)

```javascript
const express = require("express");
const router = express.Router();
const notasController = require("../controllers/notasController");

router.get("/", notasController.getAll);
router.get("/estudiante/:id", notasController.getByEstudiante);
router.post("/", notasController.create);
router.put("/:id", notasController.update);
router.delete("/:id", notasController.delete);

module.exports = router;
```

### Paso 4.5: Crear controlador de Reportes (src/controllers/reportesController.js)

```javascript
const Estudiante = require("../models/Estudiante");
const Nota = require("../models/Nota");
const { sequelize } = require("sequelize");

// Reportes generales
exports.getReporteGeneral = async (req, res) => {
  try {
    const estudiantes = await Estudiante.findAll({ include: Nota });

    const reporte = estudiantes.map((est) => {
      const notas = est.Notas.map((n) => parseFloat(n.calificacion));
      const promedio =
        notas.length > 0
          ? (notas.reduce((a, b) => a + b) / notas.length).toFixed(2)
          : 0;

      return {
        id: est.id,
        nombre: `${est.nombre} ${est.apellido}`,
        numeroIdentificacion: est.numeroIdentificacion,
        grado: est.grado,
        promedio: parseFloat(promedio),
        cantidadNotas: notas.length,
      };
    });

    res.json(reporte);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Estadísticas generales
exports.getEstadisticas = async (req, res) => {
  try {
    const totalEstudiantes = await Estudiante.count();
    const totalNotas = await Nota.count();

    const notas = await Nota.findAll();
    const calificaciones = notas.map((n) => parseFloat(n.calificacion));
    const promedioGeneral =
      calificaciones.length > 0
        ? (
            calificaciones.reduce((a, b) => a + b) / calificaciones.length
          ).toFixed(2)
        : 0;

    const mejorCalificacion =
      calificaciones.length > 0 ? Math.max(...calificaciones) : 0;
    const peorCalificacion =
      calificaciones.length > 0 ? Math.min(...calificaciones) : 0;

    res.json({
      totalEstudiantes,
      totalNotas,
      promedioGeneral: parseFloat(promedioGeneral),
      mejorCalificacion,
      peorCalificacion,
      estudiantesPorDebajo60: await Nota.count({
        where: { calificacion: { [require("sequelize").Op.lt]: 60 } },
      }),
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
```

### Paso 4.6: Crear rutas de Reportes (src/routes/reportesRoutes.js)

```javascript
const express = require("express");
const router = express.Router();
const reportesController = require("../controllers/reportesController");

router.get("/general", reportesController.getReporteGeneral);
router.get("/estadisticas", reportesController.getEstadisticas);

module.exports = router;
```

### Paso 4.7: Actualizar server.js con todas las rutas

```javascript
const express = require("express");
const cors = require("cors");
require("dotenv").config();
const initDatabase = require("./config/initDatabase");
const estudiantesRoutes = require("./routes/estudiantesRoutes");
const notasRoutes = require("./routes/notasRoutes");
const reportesRoutes = require("./routes/reportesRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors());
app.use(express.json());

// Inicializar base de datos
initDatabase();

// Rutas
app.use("/api/estudiantes", estudiantesRoutes);
app.use("/api/notas", notasRoutes);
app.use("/api/reportes", reportesRoutes);

// Ruta de prueba
app.get("/api/health", (req, res) => {
  res.json({ status: "Backend funcionando correctamente" });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`✅ Servidor corriendo en puerto ${PORT}`);
});
```

### Paso 4.8: Probar API (con Postman o curl)

```bash
# Probar endpoint de estudiantes
curl http://localhost:5000/api/estudiantes

# Probar endpoint de reportes
curl http://localhost:5000/api/reportes/estadisticas
```

### Checklist de esta fase:

- [ ] Controlador de Estudiantes implementado
- [ ] Rutas de Estudiantes funcionan
- [ ] Controlador de Notas implementado
- [ ] Rutas de Notas funcionan
- [ ] Controlador de Reportes implementado
- [ ] Rutas de Reportes funcionan
- [ ] Todos los endpoints responden correctamente

---

## FASE 5: Frontend Base

**Duración estimada:** 20 minutos  
**Objetivo:** Crear estructura básica de React

### Paso 5.1: Crear aplicación React

```bash
cd frontend
npx create-react-app .
```

### Paso 5.2: Instalar dependencias

```bash
npm install react-router-dom axios chart.js react-chartjs-2
```

### Paso 5.3: Crear archivo .env

```
REACT_APP_API_URL=http://localhost:5000/api
```

### Paso 5.4: Crear servicio API (src/services/api.js)

```javascript
import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_URL,
});

export const estudiantesService = {
  getAll: () => api.get("/estudiantes"),
  getById: (id) => api.get(`/estudiantes/${id}`),
  create: (data) => api.post("/estudiantes", data),
  update: (id, data) => api.put(`/estudiantes/${id}`, data),
  delete: (id) => api.delete(`/estudiantes/${id}`),
};

export const notasService = {
  getAll: () => api.get("/notas"),
  getByEstudiante: (id) => api.get(`/notas/estudiante/${id}`),
  create: (data) => api.post("/notas", data),
  update: (id, data) => api.put(`/notas/${id}`, data),
  delete: (id) => api.delete(`/notas/${id}`),
};

export const reportesService = {
  getReporteGeneral: () => api.get("/reportes/general"),
  getEstadisticas: () => api.get("/reportes/estadisticas"),
};

export default api;
```

### Paso 5.5: Crear estructura básica App.js

```javascript
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import "./App.css";

function App() {
  return (
    <Router>
      <Routes>{/* Rutas irán aquí */}</Routes>
    </Router>
  );
}

export default App;
```

### Checklist de esta fase:

- [ ] React creado con create-react-app
- [ ] Dependencias instaladas
- [ ] .env configurado
- [ ] Servicio API creado
- [ ] App.js estructurado con Router

---

## FASE 6: Landing Page

**Duración estimada:** 45 minutos  
**Objetivo:** Crear página de bienvenida del colegio

### Paso 6.1: Crear componente LandingPage (src/pages/LandingPage.js)

```javascript
import { Link } from "react-router-dom";
import "../styles/LandingPage.css";

function LandingPage() {
  return (
    <div className="landing-page">
      {/* Header */}
      <header className="header">
        <nav className="navbar">
          <div className="nav-container">
            <h1 className="logo">UNM Ricardo Morales Avilés</h1>
            <ul className="nav-links">
              <li>
                <a href="#inicio">Inicio</a>
              </li>
              <li>
                <a href="#acerca">Acerca de</a>
              </li>
              <li>
                <a href="#contacto">Contacto</a>
              </li>
              <li>
                <Link to="/dashboard" className="btn-acceder">
                  Acceder
                </Link>
              </li>
            </ul>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <section id="inicio" className="hero">
        <div className="hero-content">
          <h2>Bienvenido a UNM Ricardo Morales Avilés</h2>
          <p>Formando profesionales con excelencia académica</p>
          <Link to="/dashboard" className="btn-principal">
            Ingresar al Sistema
          </Link>
        </div>
      </section>

      {/* Acerca de */}
      <section id="acerca" className="acerca-de">
        <div className="container">
          <h2>Acerca de Nosotros</h2>

          <div className="info-grid">
            <div className="info-card">
              <h3>Nuestra Misión</h3>
              <p>
                Formar profesionales integrales con competencias científicas,
                técnicas y compromiso social humanístico; generar conocimientos
                desde una perspectiva multi, inter y transdiciplinaria en
                correspondencia con las demandas de las personas, a las familias
                y comunidades del País.
              </p>
            </div>

            <div className="info-card">
              <h3>Nuestra Visión</h3>
              <p>
                Ser una Universidad pública acreditada, de referencia nacional
                en la formación de profesionales de pregrado, grado y posgrado,
                sustentada en los principios éticos y en un modelo educativo
                centrado en la persona, la familia y la comunidad.
              </p>
            </div>
          </div>

          <div className="datos-colegio">
            <h3>Datos de Contacto</h3>
            <ul>
              <li>
                <strong>Ubicación:</strong> VQ76+P3M, Diriamba, Carazo –
                Nicaragua
              </li>
              <li>
                <strong>Teléfono:</strong> +505 2298-8580
              </li>
              <li>
                <strong>Lema:</strong> "Después del primer paso, no pararemos de
                andar jamas"
              </li>
              <li>
                <strong>Años de Fundación:</strong> 4 años
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Características */}
      <section className="caracteristicas">
        <div className="container">
          <h2>Características del Sistema</h2>
          <div className="caracteristicas-grid">
            <div className="caracteristica-card">
              <h4>👥 Gestión de Estudiantes</h4>
              <p>
                Registro completo de estudiantes con información básica y
                académica
              </p>
            </div>
            <div className="caracteristica-card">
              <h4>📝 Registro de Notas</h4>
              <p>Sistema intuitivo para ingresar y gestionar calificaciones</p>
            </div>
            <div className="caracteristica-card">
              <h4>📊 Reportes</h4>
              <p>Análisis detallados del desempeño académico estudiantil</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <p>
          &copy; 2026 UNM Ricardo Morales Avilés. Todos los derechos reservados.
        </p>
      </footer>
    </div>
  );
}

export default LandingPage;
```

### Paso 6.2: Crear estilos Landing Page (src/styles/LandingPage.css)

```css
/* Variables de color */
:root {
  --primary: #009dd5;
  --secondary: #34aba1;
  --white: #ffffff;
  --dark: #1a1a1a;
  --light-gray: #f5f5f5;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
}

/* Header y Navbar */
.header {
  background-color: var(--primary);
  color: var(--white);
  padding: 0;
}

.navbar {
  padding: 1rem 0;
}

.nav-container {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 2rem;
}

.logo {
  font-size: 1.5rem;
  font-weight: bold;
}

.nav-links {
  display: flex;
  list-style: none;
  gap: 2rem;
  align-items: center;
}

.nav-links a {
  color: var(--white);
  text-decoration: none;
  transition: opacity 0.3s;
}

.nav-links a:hover {
  opacity: 0.8;
}

.btn-acceder {
  background-color: var(--secondary);
  padding: 0.5rem 1rem;
  border-radius: 5px;
  font-weight: bold;
}

/* Hero Section */
.hero {
  background: linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%);
  color: var(--white);
  padding: 6rem 2rem;
  text-align: center;
}

.hero-content h2 {
  font-size: 2.5rem;
  margin-bottom: 1rem;
}

.hero-content p {
  font-size: 1.3rem;
  margin-bottom: 2rem;
}

.btn-principal {
  display: inline-block;
  background-color: var(--white);
  color: var(--primary);
  padding: 0.8rem 2rem;
  border-radius: 5px;
  text-decoration: none;
  font-weight: bold;
  transition: transform 0.3s;
}

.btn-principal:hover {
  transform: scale(1.05);
}

/* Container */
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 2rem;
}

/* Acerca de */
.acerca-de {
  padding: 4rem 0;
  background-color: var(--light-gray);
}

.acerca-de h2 {
  text-align: center;
  margin-bottom: 3rem;
  font-size: 2rem;
  color: var(--primary);
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
  margin-bottom: 3rem;
}

.info-card {
  background-color: var(--white);
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.info-card h3 {
  color: var(--primary);
  margin-bottom: 1rem;
}

.datos-colegio {
  background-color: var(--white);
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.datos-colegio h3 {
  color: var(--primary);
  margin-bottom: 1rem;
}

.datos-colegio ul {
  list-style: none;
}

.datos-colegio li {
  padding: 0.5rem 0;
  border-bottom: 1px solid #eee;
}

.datos-colegio li:last-child {
  border-bottom: none;
}

/* Características */
.caracteristicas {
  padding: 4rem 0;
}

.caracteristicas h2 {
  text-align: center;
  margin-bottom: 3rem;
  font-size: 2rem;
  color: var(--primary);
}

.caracteristicas-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 2rem;
}

.caracteristica-card {
  background-color: var(--light-gray);
  padding: 2rem;
  border-radius: 8px;
  text-align: center;
  border-top: 4px solid var(--secondary);
}

.caracteristica-card h4 {
  color: var(--primary);
  margin-bottom: 1rem;
  font-size: 1.3rem;
}

/* Footer */
.footer {
  background-color: var(--primary);
  color: var(--white);
  text-align: center;
  padding: 2rem;
  margin-top: 4rem;
}

/* Responsive */
@media (max-width: 768px) {
  .nav-container {
    flex-direction: column;
    gap: 1rem;
  }

  .nav-links {
    flex-direction: column;
    gap: 1rem;
    width: 100%;
    text-align: center;
  }

  .hero-content h2 {
    font-size: 1.8rem;
  }

  .hero-content p {
    font-size: 1rem;
  }
}
```

### Paso 6.3: Actualizar App.js con la Landing Page

```javascript
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import "./App.css";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        {/* Otras rutas irán aquí */}
      </Routes>
    </Router>
  );
}

export default App;
```

### Paso 6.4: Probar Landing Page

```bash
npm start
# Acceder a http://localhost:3000
```

### Checklist de esta fase:

- [ ] Componente LandingPage creado
- [ ] Estilos CSS completos
- [ ] Landing Page visible en http://localhost:3000
- [ ] Botones de navegación funcionan
- [ ] Diseño responsivo funciona

---

## FASE 7: Módulo Estudiantes

**Duración estimada:** 50 minutos  
**Objetivo:** Implementar CRUD de Estudiantes

### Paso 7.1: Crear componente EstudiantesTable (src/components/EstudiantesTable.js)

```javascript
import React from "react";
import "../styles/Table.css";

function EstudiantesTable({ estudiantes, onEdit, onDelete }) {
  return (
    <table className="table">
      <thead>
        <tr>
          <th>ID</th>
          <th>Nombre</th>
          <th>Apellido</th>
          <th>Identificación</th>
          <th>Grado</th>
          <th>Correo</th>
          <th>Acciones</th>
        </tr>
      </thead>
      <tbody>
        {estudiantes.map((est) => (
          <tr key={est.id}>
            <td>{est.id}</td>
            <td>{est.nombre}</td>
            <td>{est.apellido}</td>
            <td>{est.numeroIdentificacion}</td>
            <td>{est.grado}</td>
            <td>{est.correo}</td>
            <td>
              <button className="btn-edit" onClick={() => onEdit(est)}>
                Editar
              </button>
              <button className="btn-delete" onClick={() => onDelete(est.id)}>
                Eliminar
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default EstudiantesTable;
```

### Paso 7.2: Crear componente EstudiantesForm (src/components/EstudiantesForm.js)

```javascript
import React, { useState, useEffect } from "react";
import "../styles/Form.css";

function EstudiantesForm({ onSubmit, estudianteEditar }) {
  const [formData, setFormData] = useState({
    nombre: "",
    apellido: "",
    numeroIdentificacion: "",
    grado: "",
    correo: "",
  });

  useEffect(() => {
    if (estudianteEditar) {
      setFormData(estudianteEditar);
    }
  }, [estudianteEditar]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
    setFormData({
      nombre: "",
      apellido: "",
      numeroIdentificacion: "",
      grado: "",
      correo: "",
    });
  };

  return (
    <form className="form" onSubmit={handleSubmit}>
      <h2>{estudianteEditar ? "Editar Estudiante" : "Nuevo Estudiante"}</h2>

      <input
        type="text"
        name="nombre"
        placeholder="Nombre"
        value={formData.nombre}
        onChange={handleChange}
        required
      />

      <input
        type="text"
        name="apellido"
        placeholder="Apellido"
        value={formData.apellido}
        onChange={handleChange}
        required
      />

      <input
        type="text"
        name="numeroIdentificacion"
        placeholder="Número de Identificación"
        value={formData.numeroIdentificacion}
        onChange={handleChange}
        required
      />

      <input
        type="text"
        name="grado"
        placeholder="Grado"
        value={formData.grado}
        onChange={handleChange}
        required
      />

      <input
        type="email"
        name="correo"
        placeholder="Correo"
        value={formData.correo}
        onChange={handleChange}
      />

      <button type="submit" className="btn-submit">
        {estudianteEditar ? "Actualizar" : "Crear"}
      </button>
    </form>
  );
}

export default EstudiantesForm;
```

### Paso 7.3: Crear página Estudiantes (src/pages/Estudiantes.js)

```javascript
import React, { useEffect, useState } from "react";
import EstudiantesForm from "../components/EstudiantesForm";
import EstudiantesTable from "../components/EstudiantesTable";
import { estudiantesService } from "../services/api";
import "../styles/PageContent.css";

function Estudiantes() {
  const [estudiantes, setEstudiantes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [estudianteEditar, setEstudianteEditar] = useState(null);

  // Cargar estudiantes
  useEffect(() => {
    loadEstudiantes();
  }, []);

  const loadEstudiantes = async () => {
    try {
      setLoading(true);
      const response = await estudiantesService.getAll();
      setEstudiantes(response.data);
      setError(null);
    } catch (err) {
      setError("Error al cargar estudiantes");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Crear o actualizar
  const handleSubmit = async (formData) => {
    try {
      if (estudianteEditar) {
        await estudiantesService.update(estudianteEditar.id, formData);
      } else {
        await estudiantesService.create(formData);
      }
      loadEstudiantes();
      setEstudianteEditar(null);
    } catch (err) {
      setError("Error al guardar estudiante");
      console.error(err);
    }
  };

  // Eliminar
  const handleDelete = async (id) => {
    if (window.confirm("¿Está seguro de eliminar este estudiante?")) {
      try {
        await estudiantesService.delete(id);
        loadEstudiantes();
      } catch (err) {
        setError("Error al eliminar estudiante");
        console.error(err);
      }
    }
  };

  return (
    <div className="page-content">
      <h1>Gestión de Estudiantes</h1>

      {error && <div className="alert-error">{error}</div>}

      <EstudiantesForm
        onSubmit={handleSubmit}
        estudianteEditar={estudianteEditar}
      />

      {loading ? (
        <p>Cargando...</p>
      ) : (
        <EstudiantesTable
          estudiantes={estudiantes}
          onEdit={setEstudianteEditar}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}

export default Estudiantes;
```

### Paso 7.4: Crear estilos (src/styles/Form.css, Table.css, PageContent.css)

**Form.css:**

```css
.form {
  background-color: #f9f9f9;
  padding: 2rem;
  border-radius: 8px;
  margin-bottom: 2rem;
  max-width: 600px;
}

.form h2 {
  color: var(--primary);
  margin-bottom: 1.5rem;
}

.form input {
  width: 100%;
  padding: 0.8rem;
  margin-bottom: 1rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
}

.form input:focus {
  outline: none;
  border-color: var(--primary);
  box-shadow: 0 0 5px rgba(0, 157, 213, 0.3);
}

.btn-submit {
  background-color: var(--primary);
  color: white;
  padding: 0.8rem 2rem;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: bold;
  transition: background-color 0.3s;
}

.btn-submit:hover {
  background-color: var(--secondary);
}
```

**Table.css:**

```css
.table {
  width: 100%;
  border-collapse: collapse;
  background-color: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  border-radius: 8px;
  overflow: hidden;
}

.table thead {
  background-color: var(--primary);
  color: white;
}

.table th,
.table td {
  padding: 1rem;
  text-align: left;
}

.table tbody tr:hover {
  background-color: #f0f0f0;
}

.table tbody tr:nth-child(even) {
  background-color: #f9f9f9;
}

.btn-edit,
.btn-delete {
  padding: 0.5rem 1rem;
  margin-right: 0.5rem;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.9rem;
  transition: opacity 0.3s;
}

.btn-edit {
  background-color: var(--secondary);
  color: white;
}

.btn-delete {
  background-color: #dc3545;
  color: white;
}

.btn-edit:hover,
.btn-delete:hover {
  opacity: 0.8;
}
```

**PageContent.css:**

```css
.page-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
}

.page-content h1 {
  color: var(--primary);
  margin-bottom: 2rem;
}

.alert-error {
  background-color: #f8d7da;
  color: #721c24;
  padding: 1rem;
  border-radius: 4px;
  margin-bottom: 2rem;
  border: 1px solid #f5c6cb;
}
```

### Paso 7.5: Actualizar App.js

```javascript
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import Estudiantes from "./pages/Estudiantes";
import "./App.css";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/estudiantes" element={<Estudiantes />} />
      </Routes>
    </Router>
  );
}

export default App;
```

### Checklist de esta fase:

- [ ] Componentes de Estudiantes creados
- [ ] Formulario funciona correctamente
- [ ] Tabla muestra estudiantes
- [ ] CRUD (crear, leer, actualizar, eliminar) funciona
- [ ] Estilos aplicados correctamente

---

## FASE 8: Módulo Notas

**Duración estimada:** 45 minutos  
**Objetivo:** Implementar CRUD de Notas

### Paso 8.1: Crear componente NotasTable (src/components/NotasTable.js)

```javascript
import React from "react";
import "../styles/Table.css";

function NotasTable({ notas, onEdit, onDelete }) {
  return (
    <table className="table">
      <thead>
        <tr>
          <th>ID</th>
          <th>Estudiante</th>
          <th>Materia</th>
          <th>Calificación</th>
          <th>Fecha</th>
          <th>Acciones</th>
        </tr>
      </thead>
      <tbody>
        {notas.map((nota) => (
          <tr key={nota.id}>
            <td>{nota.id}</td>
            <td>
              {nota.Estudiante?.nombre} {nota.Estudiante?.apellido}
            </td>
            <td>{nota.materia}</td>
            <td>{nota.calificacion}</td>
            <td>{new Date(nota.createdAt).toLocaleDateString()}</td>
            <td>
              <button className="btn-edit" onClick={() => onEdit(nota)}>
                Editar
              </button>
              <button className="btn-delete" onClick={() => onDelete(nota.id)}>
                Eliminar
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default NotasTable;
```

### Paso 8.2: Crear componente NotasForm (src/components/NotasForm.js)

```javascript
import React, { useState, useEffect } from "react";
import { estudiantesService } from "../services/api";
import "../styles/Form.css";

const MATERIAS = [
  "Programación I",
  "Programación II",
  "Desarrollo Web",
  "Bases de Datos",
];

function NotasForm({ onSubmit, notaEditar }) {
  const [formData, setFormData] = useState({
    estudianteId: "",
    materia: "",
    calificacion: "",
  });
  const [estudiantes, setEstudiantes] = useState([]);

  useEffect(() => {
    loadEstudiantes();
    if (notaEditar) {
      setFormData(notaEditar);
    }
  }, [notaEditar]);

  const loadEstudiantes = async () => {
    try {
      const response = await estudiantesService.getAll();
      setEstudiantes(response.data);
    } catch (err) {
      console.error("Error cargando estudiantes:", err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
    setFormData({
      estudianteId: "",
      materia: "",
      calificacion: "",
    });
  };

  return (
    <form className="form" onSubmit={handleSubmit}>
      <h2>{notaEditar ? "Editar Nota" : "Nueva Nota"}</h2>

      <select
        name="estudianteId"
        value={formData.estudianteId}
        onChange={handleChange}
        required
      >
        <option value="">Seleccionar Estudiante</option>
        {estudiantes.map((est) => (
          <option key={est.id} value={est.id}>
            {est.nombre} {est.apellido}
          </option>
        ))}
      </select>

      <select
        name="materia"
        value={formData.materia}
        onChange={handleChange}
        required
      >
        <option value="">Seleccionar Materia</option>
        {MATERIAS.map((mat) => (
          <option key={mat} value={mat}>
            {mat}
          </option>
        ))}
      </select>

      <input
        type="number"
        name="calificacion"
        placeholder="Calificación (0-100)"
        value={formData.calificacion}
        onChange={handleChange}
        min="0"
        max="100"
        step="0.01"
        required
      />

      <button type="submit" className="btn-submit">
        {notaEditar ? "Actualizar" : "Crear"}
      </button>
    </form>
  );
}

export default NotasForm;
```

### Paso 8.3: Crear página Notas (src/pages/Notas.js)

```javascript
import React, { useEffect, useState } from "react";
import NotasForm from "../components/NotasForm";
import NotasTable from "../components/NotasTable";
import { notasService } from "../services/api";
import "../styles/PageContent.css";

function Notas() {
  const [notas, setNotas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [notaEditar, setNotaEditar] = useState(null);

  useEffect(() => {
    loadNotas();
  }, []);

  const loadNotas = async () => {
    try {
      setLoading(true);
      const response = await notasService.getAll();
      setNotas(response.data);
      setError(null);
    } catch (err) {
      setError("Error al cargar notas");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (formData) => {
    try {
      if (notaEditar) {
        await notasService.update(notaEditar.id, formData);
      } else {
        await notasService.create(formData);
      }
      loadNotas();
      setNotaEditar(null);
    } catch (err) {
      setError("Error al guardar nota");
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("¿Está seguro de eliminar esta nota?")) {
      try {
        await notasService.delete(id);
        loadNotas();
      } catch (err) {
        setError("Error al eliminar nota");
        console.error(err);
      }
    }
  };

  return (
    <div className="page-content">
      <h1>Gestión de Notas</h1>

      {error && <div className="alert-error">{error}</div>}

      <NotasForm onSubmit={handleSubmit} notaEditar={notaEditar} />

      {loading ? (
        <p>Cargando...</p>
      ) : (
        <NotasTable
          notas={notas}
          onEdit={setNotaEditar}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}

export default Notas;
```

### Paso 8.4: Actualizar App.js

```javascript
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import Estudiantes from "./pages/Estudiantes";
import Notas from "./pages/Notas";
import "./App.css";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/estudiantes" element={<Estudiantes />} />
        <Route path="/notas" element={<Notas />} />
      </Routes>
    </Router>
  );
}

export default App;
```

### Checklist de esta fase:

- [ ] Componentes de Notas creados
- [ ] Formulario de Notas funciona
- [ ] Tabla muestra notas con estudiante
- [ ] CRUD de Notas funciona
- [ ] Validación de calificación (0-100)

---

## FASE 9: Módulo Reportes

**Duración estimada:** 40 minutos  
**Objetivo:** Crear reportes y estadísticas

### Paso 9.1: Crear componente ReportesChart (src/components/ReportesChart.js)

```javascript
import React from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Line, Bar } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
);

function ReportesChart({ estudiantes }) {
  if (!estudiantes || estudiantes.length === 0) {
    return <p>No hay datos para mostrar</p>;
  }

  const labels = estudiantes.map((e) => `${e.nombre} ${e.apellido}`);
  const promedios = estudiantes.map((e) => parseFloat(e.promedio));

  const chartData = {
    labels,
    datasets: [
      {
        label: "Promedio por Estudiante",
        data: promedios,
        borderColor: "#009dd5",
        backgroundColor: "rgba(0, 157, 213, 0.1)",
        borderWidth: 2,
        fill: true,
        tension: 0.4,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: "top",
      },
      title: {
        display: true,
        text: "Desempeño Académico de Estudiantes",
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
      },
    },
  };

  return <Line data={chartData} options={options} />;
}

export default ReportesChart;
```

### Paso 9.2: Crear página Reportes (src/pages/Reportes.js)

```javascript
import React, { useEffect, useState } from "react";
import { reportesService } from "../services/api";
import ReportesChart from "../components/ReportesChart";
import "../styles/Reportes.css";

function Reportes() {
  const [reporteGeneral, setReporteGeneral] = useState([]);
  const [estadisticas, setEstadisticas] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadReportes();
  }, []);

  const loadReportes = async () => {
    try {
      setLoading(true);
      const [respGeneral, respEstadisticas] = await Promise.all([
        reportesService.getReporteGeneral(),
        reportesService.getEstadisticas(),
      ]);
      setReporteGeneral(respGeneral.data);
      setEstadisticas(respEstadisticas.data);
      setError(null);
    } catch (err) {
      setError("Error al cargar reportes");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading)
    return (
      <div className="page-content">
        <p>Cargando reportes...</p>
      </div>
    );

  return (
    <div className="page-content">
      <h1>Reportes y Estadísticas</h1>

      {error && <div className="alert-error">{error}</div>}

      {/* Estadísticas Generales */}
      <div className="estadisticas-container">
        <h2>Estadísticas Generales</h2>
        <div className="stats-grid">
          <div className="stat-card">
            <h3>Total Estudiantes</h3>
            <p className="stat-value">{estadisticas?.totalEstudiantes || 0}</p>
          </div>
          <div className="stat-card">
            <h3>Total Notas</h3>
            <p className="stat-value">{estadisticas?.totalNotas || 0}</p>
          </div>
          <div className="stat-card">
            <h3>Promedio General</h3>
            <p className="stat-value">{estadisticas?.promedioGeneral || 0}</p>
          </div>
          <div className="stat-card">
            <h3>Mejor Calificación</h3>
            <p className="stat-value">{estadisticas?.mejorCalificacion || 0}</p>
          </div>
          <div className="stat-card">
            <h3>Peor Calificación</h3>
            <p className="stat-value">{estadisticas?.peorCalificacion || 0}</p>
          </div>
          <div className="stat-card alert">
            <h3>Bajo Desempeño (&lt;60)</h3>
            <p className="stat-value">
              {estadisticas?.estudiantesPorDebajo60 || 0}
            </p>
          </div>
        </div>
      </div>

      {/* Gráfico */}
      <div className="chart-container">
        <h2>Desempeño Académico</h2>
        <ReportesChart estudiantes={reporteGeneral} />
      </div>

      {/* Tabla de Desempeño */}
      <div className="tabla-desempenio">
        <h2>Desempeño por Estudiante</h2>
        <table className="table">
          <thead>
            <tr>
              <th>Estudiante</th>
              <th>Identificación</th>
              <th>Grado</th>
              <th>Promedio</th>
              <th>Cantidad de Notas</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {reporteGeneral.map((est) => (
              <tr key={est.id}>
                <td>{est.nombre}</td>
                <td>{est.numeroIdentificacion}</td>
                <td>{est.grado}</td>
                <td>
                  <strong>{est.promedio}</strong>
                </td>
                <td>{est.cantidadNotas}</td>
                <td>
                  <span
                    className={
                      est.promedio < 60 ? "status-bajo" : "status-bien"
                    }
                  >
                    {est.promedio < 60 ? "Bajo Desempeño" : "Aprobado"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Reportes;
```

### Paso 9.3: Crear estilos para Reportes (src/styles/Reportes.css)

```css
.estadisticas-container {
  margin-bottom: 3rem;
}

.estadisticas-container h2 {
  color: var(--primary);
  margin-bottom: 1.5rem;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
}

.stat-card {
  background: linear-gradient(135deg, var(--primary), var(--secondary));
  color: white;
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  text-align: center;
}

.stat-card h3 {
  font-size: 0.9rem;
  margin-bottom: 1rem;
  font-weight: 600;
  text-transform: uppercase;
}

.stat-value {
  font-size: 2rem;
  font-weight: bold;
}

.stat-card.alert {
  background: linear-gradient(135deg, #dc3545, #c82333);
}

.chart-container {
  background-color: white;
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  margin-bottom: 3rem;
}

.chart-container h2 {
  color: var(--primary);
  margin-bottom: 1.5rem;
}

.tabla-desempenio {
  background-color: white;
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.tabla-desempenio h2 {
  color: var(--primary);
  margin-bottom: 1.5rem;
}

.status-bajo {
  background-color: #dc3545;
  color: white;
  padding: 0.4rem 0.8rem;
  border-radius: 4px;
  font-size: 0.9rem;
}

.status-bien {
  background-color: #28a745;
  color: white;
  padding: 0.4rem 0.8rem;
  border-radius: 4px;
  font-size: 0.9rem;
}
```

### Paso 9.4: Actualizar App.js

```javascript
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import Estudiantes from "./pages/Estudiantes";
import Notas from "./pages/Notas";
import Reportes from "./pages/Reportes";
import "./App.css";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/estudiantes" element={<Estudiantes />} />
        <Route path="/notas" element={<Notas />} />
        <Route path="/reportes" element={<Reportes />} />
      </Routes>
    </Router>
  );
}

export default App;
```

### Checklist de esta fase:

- [ ] Página de Reportes creada
- [ ] Estadísticas generales se muestran
- [ ] Gráfico de desempeño funciona
- [ ] Tabla de desempeño muestra datos
- [ ] Indicadores de estado funcionan

---

## FASE 10: Estilos y Diseño

**Duración estimada:** 30 minutos  
**Objetivo:** Mejorar interfaz y hacerla responsiva

### Paso 10.1: Crear Navbar global (src/components/Navbar.js)

```javascript
import { Link } from "react-router-dom";
import "../styles/Navbar.css";

function Navbar() {
  return (
    <nav className="navbar-main">
      <div className="nav-brand">
        <h1>📚 UNM - Sistema de Notas</h1>
      </div>
      <ul className="nav-menu">
        <li>
          <Link to="/">Inicio</Link>
        </li>
        <li>
          <Link to="/estudiantes">Estudiantes</Link>
        </li>
        <li>
          <Link to="/notas">Notas</Link>
        </li>
        <li>
          <Link to="/reportes">Reportes</Link>
        </li>
      </ul>
    </nav>
  );
}

export default Navbar;
```

### Paso 10.2: Crear estilos Navbar (src/styles/Navbar.css)

```css
.navbar-main {
  background-color: var(--primary);
  color: white;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 2rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.nav-brand h1 {
  font-size: 1.5rem;
  margin: 0;
}

.nav-menu {
  display: flex;
  list-style: none;
  gap: 2rem;
}

.nav-menu a {
  color: white;
  text-decoration: none;
  transition: opacity 0.3s;
  font-weight: 500;
}

.nav-menu a:hover {
  opacity: 0.8;
}

@media (max-width: 768px) {
  .navbar-main {
    flex-direction: column;
    gap: 1rem;
  }

  .nav-menu {
    flex-direction: column;
    gap: 0.5rem;
    width: 100%;
  }

  .nav-menu a {
    display: block;
    padding: 0.5rem 0;
  }
}
```

### Paso 10.3: Crear estilos globales (src/App.css)

```css
:root {
  --primary: #009dd5;
  --secondary: #34aba1;
  --white: #ffffff;
  --dark: #1a1a1a;
  --light-gray: #f5f5f5;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
  background-color: var(--light-gray);
  color: var(--dark);
}

html,
body,
#root {
  height: 100%;
}

.app {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

main {
  flex: 1;
}

button {
  cursor: pointer;
  font-family: inherit;
}

select {
  font-family: inherit;
}

input::-webkit-outer-spin-button,
input::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

input[type="number"] {
  -moz-appearance: textfield;
}

/* Scrollbar personalizada */
::-webkit-scrollbar {
  width: 8px;
}

::-webkit-scrollbar-track {
  background: #f1f1f1;
}

::-webkit-scrollbar-thumb {
  background: var(--primary);
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: var(--secondary);
}
```

### Paso 10.4: Actualizar App.js con Navbar

```javascript
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import LandingPage from "./pages/LandingPage";
import Estudiantes from "./pages/Estudiantes";
import Notas from "./pages/Notas";
import Reportes from "./pages/Reportes";
import "./App.css";

function App() {
  return (
    <Router>
      <div className="app">
        <Navbar />
        <main>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/estudiantes" element={<Estudiantes />} />
            <Route path="/notas" element={<Notas />} />
            <Route path="/reportes" element={<Reportes />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
```

### Checklist de esta fase:

- [ ] Navbar global agregada
- [ ] Estilos globales aplicados
- [ ] Interfaz responsiva
- [ ] Colores consistentes
- [ ] Animaciones suaves

---

## FASE 11: Testing y Ajustes

**Duración estimada:** 30 minutos  
**Objetivo:** Verificar que todo funcione correctamente

### Paso 11.1: Checklist de Funcionalidades

```
Backend:
- [ ] Servidor inicia sin errores
- [ ] Base de datos se crea automáticamente
- [ ] CRUD Estudiantes funciona
- [ ] CRUD Notas funciona
- [ ] Reportes generan datos correctos

Frontend:
- [ ] Landing Page se carga correctamente
- [ ] Navbar funciona en todas las páginas
- [ ] CRUD Estudiantes funciona
- [ ] CRUD Notas funciona
- [ ] Reportes se muestran con datos
- [ ] Gráficos se renderizan
- [ ] Diseño responsivo en móvil

Integración:
- [ ] Frontend se conecta al backend
- [ ] Crear estudiante funciona
- [ ] Crear nota funciona
- [ ] Reportes se actualizan
- [ ] Validaciones funcionan
```

### Paso 11.2: Pruebas Manuales

1. Ejecutar backend: `cd backend && npm run dev`
2. Ejecutar frontend: `cd frontend && npm start`
3. Crear 3-4 estudiantes
4. Agregar 2-3 notas por estudiante
5. Verificar reportes
6. Probar eliminaciones
7. Probar ediciones

### Paso 11.3: Correcciones Comunes

- Si no carga datos: Verificar CORS en backend
- Si error en gráficos: Verificar que hay datos en reportes
- Si error de conexión: Verificar que backend está corriendo en puerto 5000
- Si tabla vacía: Verificar respuesta de API en Network

### Checklist de esta fase:

- [ ] Todas las funcionalidades prueban correctamente
- [ ] No hay errores en consola
- [ ] Conexión frontend-backend funciona
- [ ] Base de datos persiste datos
- [ ] Interfaz es amigable

---

## FASE 12: Empaquetado

**Duración estimada:** 20 minutos  
**Objetivo:** Preparar proyecto para entrega

### Paso 12.1: Crear README.md (si no existe)

Ver archivo README.md incluido en el proyecto

### Paso 12.2: Limpiar proyecto

```bash
# Limpiar dependencias innecesarias
cd backend
rm -rf node_modules
npm install --production

cd ../frontend
rm -rf node_modules
npm install --production
```

### Paso 12.3: Crear archivo .gitignore general (si no existe)

```
node_modules/
.env
.env.local
*.sqlite
*.sqlite-wal
.DS_Store
dist/
build/
.vscode/
.idea/
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*
```

### Paso 12.4: Comprimir proyecto

```bash
cd /home/bry14/dev/projects/
zip -r note-management-system.zip note-management-system/ \
  -x "node_modules/*" \
  ".git/*" \
  ".env" \
  "*.sqlite" \
  ".DS_Store"
```

### Paso 12.5: Verificar archivo ZIP

```bash
# Listar contenido del ZIP
unzip -l note-management-system.zip | head -50

# Debe incluir:
# - backend/src/
# - frontend/src/
# - README.md
# - PROJECT_GUIDE.md
# - DEVELOPMENT_STEPS.md
```

### Paso 12.6: Documentación Final

Asegúrate de que incluyas:

- ✅ README.md (instrucciones de ejecución)
- ✅ PROJECT_GUIDE.md (descripción del proyecto)
- ✅ DEVELOPMENT_STEPS.md (esta guía)
- ✅ Código fuente completo
- ✅ package.json en ambas carpetas

### Checklist de esta fase:

- [ ] Proyecto limpio sin dependencias
- [ ] Archivo ZIP creado
- [ ] README incluido
- [ ] Guías incluidas
- [ ] Código fuente completo
- [ ] Listo para entregar al profesor

---

## 📊 Resumen de Fases

| Fase | Descripción        | Duración | Archivos                |
| ---- | ------------------ | -------- | ----------------------- |
| 0    | Preparación        | 10 min   | .gitignore              |
| 1    | Estructura Base    | 15 min   | Carpetas                |
| 2    | Backend Inicial    | 20 min   | server.js, package.json |
| 3    | Base de Datos      | 25 min   | database.js, models     |
| 4    | API REST           | 40 min   | controllers, routes     |
| 5    | Frontend Base      | 20 min   | App.js, services        |
| 6    | Landing Page       | 45 min   | LandingPage.js, CSS     |
| 7    | Módulo Estudiantes | 50 min   | CRUD Estudiantes        |
| 8    | Módulo Notas       | 45 min   | CRUD Notas              |
| 9    | Módulo Reportes    | 40 min   | Reportes, gráficos      |
| 10   | Estilos y Diseño   | 30 min   | Navbar, CSS global      |
| 11   | Testing            | 30 min   | Pruebas manuales        |
| 12   | Empaquetado        | 20 min   | ZIP final               |

**Tiempo Total Estimado: ~390 minutos (~6.5 horas)**

---

## 🎯 Tips Importantes

1. **Haz un commit cada fase completada**

   ```bash
   git add .
   git commit -m "Fase X: [descripción]"
   ```

2. **Prueba constantemente** - No esperes a tener todo para probar

3. **Mantén código limpio** - Comenta secciones importantes

4. **Valida datos** - Frontend y backend

5. **Manejar errores** - Muestra mensajes claros al usuario

6. **Responsive design** - Prueba en móvil desde el inicio

---

## ✅ Checklist General de Entrega

- [ ] Backend funciona en http://localhost:5000
- [ ] Frontend funciona en http://localhost:3000
- [ ] Landing Page muestra información del colegio
- [ ] CRUD Estudiantes completo y funcional
- [ ] CRUD Notas completo y funcional
- [ ] Reportes se generan correctamente
- [ ] Base de datos SQLite creada
- [ ] Interfaz responsiva
- [ ] Código comentado
- [ ] README.md completado
- [ ] Archivo ZIP listo para entregar

---

**¡Éxito con tu proyecto! 🚀**
