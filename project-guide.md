# 📚 Sistema de Gestión de Notas - UNM Ricardo Morales Avilés

## 🎯 Visión General del Proyecto

Sistema web completo para la gestión de estudiantes y notas de una universidad, permitiendo registrar información de estudiantes, gestionar calificaciones y generar reportes de desempeño académico.

**Tecnología:** React (Frontend) + Node.js + Express (Backend) + SQLite (Base de Datos)

---

## 📋 Requisitos Funcionales

### 1. **Landing Page del Colegio** 🏫

- Información básica del colegio (nombre, misión, visión)
- Secciones: Inicio, Características, Contacto
- Botones de navegación a módulos (acceso solo autorizado)
- Diseño profesional y atractivo

### 2. **Gestión de Estudiantes** 👥

- Listar todos los estudiantes registrados
- Crear nuevo estudiante (nombre, apellido, número de identificación, grado, correo)
- Actualizar información del estudiante
- Eliminar estudiante
- Buscar/filtrar estudiantes

### 3. **Registro de Notas** 📝

- Registrar notas por estudiante y materia
- Materias: Programación I, Programación II, Desarrollo Web, Bases de Datos.
- Escala de notas: 0 a 100
- Actualizar notas existentes
- Eliminar registro de nota

### 4. **Reportes y Estadísticas** 📊

- Promedio general de notas por estudiante
- Mejor y peor estudiante (por promedio)
- Promedio por materia
- Estudiantes con desempeño bajo (< 60)
- Tabla de desempeño completo
- Posibilidad de descargar reportes en PDF (opcional)

---

## 🏗️ Arquitectura del Proyecto

```
note-management-system/
│
├── backend/                          # Servidor Node.js + Express
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── estudiantesController.js
│   │   │   └── notasController.js
│   │   ├── routes/
│   │   │   ├── estudiantesRoutes.js
│   │   │   └── notasRoutes.js
│   │   ├── models/
│   │   │   ├── Estudiante.js
│   │   │   └── Nota.js
│   │   ├── middleware/
│   │   │   └── errorHandler.js
│   │   ├── config/
│   │   │   └── database.js
│   │   └── server.js
│   ├── database.sqlite              # Base de datos SQLite
│   ├── package.json
│   ├── .env.example
│   └── .gitignore
│
├── frontend/                         # Aplicación React
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.js
│   │   │   ├── Sidebar.js
│   │   │   ├── StudentForm.js
│   │   │   ├── StudentTable.js
│   │   │   ├── GradeForm.js
│   │   │   ├── GradeTable.js
│   │   │   └── ReportChart.js
│   │   ├── pages/
│   │   │   ├── LandingPage.js       # Página de inicio del colegio
│   │   │   ├── Dashboard.js
│   │   │   ├── Estudiantes.js
│   │   │   ├── Notas.js
│   │   │   └── Reportes.js
│   │   ├── services/
│   │   │   ├── api.js              # Configuración Axios
│   │   │   ├── estudiantesService.js
│   │   │   └── notasService.js
│   │   ├── styles/
│   │   │   └── App.css
│   │   ├── App.js
│   │   └── index.js
│   ├── package.json
│   ├── .env.example
│   └── .gitignore
│
├── README.md                        # Instrucciones de instalación y ejecución
├── PROJECT_GUIDE.md                 # Este archivo (guía del proyecto)
└── .gitignore                       # Archivo global de ignorados
```

---

## 🗄️ Modelo de Base de Datos

### Tabla: Estudiantes

```sql
CREATE TABLE Estudiantes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre VARCHAR(100) NOT NULL,
  apellido VARCHAR(100) NOT NULL,
  numeroIdentificacion VARCHAR(20) UNIQUE NOT NULL,
  grado VARCHAR(50) NOT NULL,
  correo VARCHAR(100),
  fechaRegistro DATETIME DEFAULT CURRENT_TIMESTAMP,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Tabla: Notas

```sql
CREATE TABLE Notas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  estudianteId INTEGER NOT NULL,
  materia VARCHAR(100) NOT NULL,
  calificacion DECIMAL(5,2) NOT NULL CHECK(calificacion >= 0 AND calificacion <= 100),
  fecha DATETIME DEFAULT CURRENT_TIMESTAMP,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(estudianteId) REFERENCES Estudiantes(id) ON DELETE CASCADE
);
```

---

## 🔌 API REST Endpoints

### **Estudiantes**

| Método | Endpoint               | Descripción                  |
| ------ | ---------------------- | ---------------------------- |
| GET    | `/api/estudiantes`     | Listar todos los estudiantes |
| GET    | `/api/estudiantes/:id` | Obtener estudiante por ID    |
| POST   | `/api/estudiantes`     | Crear nuevo estudiante       |
| PUT    | `/api/estudiantes/:id` | Actualizar estudiante        |
| DELETE | `/api/estudiantes/:id` | Eliminar estudiante          |

### **Notas**

| Método | Endpoint                    | Descripción            |
| ------ | --------------------------- | ---------------------- |
| GET    | `/api/notas`                | Listar todas las notas |
| GET    | `/api/notas/estudiante/:id` | Notas de un estudiante |
| POST   | `/api/notas`                | Registrar nueva nota   |
| PUT    | `/api/notas/:id`            | Actualizar nota        |
| DELETE | `/api/notas/:id`            | Eliminar nota          |

### **Reportes**

| Método | Endpoint                       | Descripción                                         |
| ------ | ------------------------------ | --------------------------------------------------- |
| GET    | `/api/reportes/general`        | Reporte general de todos los estudiantes            |
| GET    | `/api/reportes/estudiante/:id` | Reporte individual de estudiante                    |
| GET    | `/api/reportes/estadisticas`   | Estadísticas generales (promedios, mejores, peores) |

---

## 📱 Páginas y Rutas del Frontend

### **Navegación Principal**

```
/                           → Landing Page (Información del Colegio)
/dashboard                  → Panel de Control
/estudiantes                → Gestión de Estudiantes (CRUD)
/notas                      → Registro de Notas
/reportes                   → Reportes y Estadísticas
```

### **Descripciones**

1. **Landing Page** (`/`)
   - Página de bienvenida
   - Información del colegio
   - Navegación a módulos
   - Sección "Acerca de" (Misión, Visión)
   - Contacto

2. **Dashboard** (`/dashboard`)
   - Resumen de estadísticas
   - Tarjetas con: Total estudiantes, Total notas registradas, Promedio general
   - Acceso rápido a otras secciones

3. **Estudiantes** (`/estudiantes`)
   - Tabla de estudiantes
   - Formulario para agregar nuevo estudiante
   - Botones de editar y eliminar
   - Búsqueda por nombre/ID

4. **Notas** (`/notas`)
   - Tabla de notas registradas
   - Formulario para agregar nueva nota
   - Selector de estudiante y materia
   - Botones de editar y eliminar

5. **Reportes** (`/reportes`)
   - Gráficos de desempeño
   - Tabla de estudiantes con promedios
   - Estadísticas por materia
   - Identificación de estudiantes con bajo desempeño

---

## 🏫 Información del Colegio (Ficticio)

### **Datos del Colegio**

- **Nombre:** UNM Ricardo Morales Avilés
- **Ubicación:** VQ76+P3M, Diriamba, Carazo – Nicaragua.
- **Teléfono:** +505 2298-8580
- **Facebook:** https://www.facebook.com/unmrma/
- **Años de Fundación:** 4 años
- **Lema:** "Después del primer paso, no pararemos de andar jamas"

### **Misión**

Formar profesionales integrales con competencias científicas, técnicas y compromiso social humanístico; generar conocimientos desde una perspectiva multi, inter y transdiciplinaria en correspondencia con las demandas de las personas, a las familias y comunidades del País, en el contexto político, social, ambiental y económico.

### **Visión**

La Universidad Nacional Multidisciplinaria Ricardo Morales Avilés, es una Universidad pública acreditada, de referencia nacional en la formación de profesionales de pregrado, grado y posgrado, sustentada en los principios éticos y en un modelo educativo centrado en la persona, la familia y la comunidad, que aporta al desarrollo humano, social, ambiental, económico, tecnológico y multi e intercultural por medio de la generación de conocimiento y en correspondencia con las necesidades nacionales y regionales.

### **Colores del Colegio**

- Principal: #009dd5
- Secundario: #ffffff
- Acento: #34aba1

---

## 🛠️ Stack Tecnológico

### **Frontend**

- **React** 18+
- **React Router** (Navegación)
- **Axios** (Peticiones HTTP)
- **Tailwind CSS** o **Bootstrap** (Estilos)
- **Chart.js** (Gráficos para reportes)

### **Backend**

- **Node.js** 16+
- **Express.js** (Framework web)
- **Sequelize** (ORM)
- **SQLite3** (Base de datos)
- **CORS** (Comunicación frontend-backend)
- **Dotenv** (Variables de entorno)

---

## 📦 Instalación y Ejecución

### **Requisitos Previos**

- Node.js 16+ instalado
- npm o pnpm
- Git

### **Pasos de Instalación**

#### **1. Clonar o descargar el proyecto**

```bash
cd note-management-system
```

#### **2. Instalar y ejecutar Backend**

```bash
cd backend
npm install
npm start
# El servidor correrá en http://localhost:5000
```

#### **3. En otra terminal, instalar y ejecutar Frontend**

```bash
cd frontend
npm install
npm start
# La aplicación se abrirá en http://localhost:3000
```

#### **4. Acceder a la aplicación**

```
http://localhost:3000
```

---

## 📊 Flujo de Uso

1. **Visitar Landing Page** → Información del colegio
2. **Ir a Dashboard** → Ver resumen general
3. **Registrar Estudiantes** → Crear lista de estudiantes
4. **Ingresar Notas** → Registrar calificaciones
5. **Consultar Reportes** → Ver análisis y estadísticas

---

## 🎨 Características de la Interfaz

- Diseño responsivo (funciona en móvil, tablet, desktop)
- Interfaz intuitiva y amigable
- Validación de formularios
- Mensajes de éxito/error
- Tabla de datos con paginación
- Búsqueda y filtrado
- Gráficos para visualizar datos

---

## 📝 Notas Técnicas

- **Puerto Backend:** 5000
- **Puerto Frontend:** 3000
- **Base de Datos:** SQLite (archivo local `database.sqlite`)
- **Estructura:** REST API
- **Manejo de Errores:** Middleware centralizado
- **Validación:** Frontend + Backend

---

## ✅ Checklist de Desarrollo

- [ ] Crear estructura de carpetas
- [ ] Configurar backend (Express, Sequelize, SQLite)
- [ ] Crear modelos de datos (Estudiante, Nota)
- [ ] Implementar rutas y controladores
- [ ] Crear componentes React
- [ ] Implementar servicios (llamadas a API)
- [ ] Diseñar Landing Page
- [ ] Implementar módulo de Estudiantes
- [ ] Implementar módulo de Notas
- [ ] Implementar módulo de Reportes
- [ ] Estilos y diseño responsivo
- [ ] Pruebas básicas
- [ ] Documentación README
- [ ] Empacar en ZIP para entrega

---

## 📞 Soporte

En caso de dudas sobre la implementación, revisar:

- README.md (instrucciones de ejecución)
- Comentarios en el código
- Documentación de librerías utilizadas

---

**Versión:** 1.0  
**Fecha:** 26 de Junio, 2026  
**Estado:** Guía de Proyecto Inicial
