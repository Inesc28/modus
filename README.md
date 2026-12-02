# 📚 Modus — Gestor Académico (MVP)

Este repositorio contiene la estructura base y el entorno configurado para el desarrollo del MVP de **Modus**. El proyecto sigue una arquitectura desacoplada con un backend en **FastAPI + SQLite** y un frontend en **React + Tailwind CSS**.

---

## 🗂️ Estructura del Proyecto

```text
mi-mvp/
├── .gitignore                 # Archivos ignorados en Git (venv, node_modules, *.db)
├── backend/                   # API REST y Base de Datos
│   ├── database.py            # Configuración de SQLite y sesiones de SQLModel
│   ├── models.py              # Definición de tablas y esquemas de validación
│   ├── main.py                # Punto de entrada de FastAPI, rutas y CORS
│   └── requirements.txt       # Dependencias de Python
└── frontend/                  # Interfaz de usuario
    ├── src/
    │   ├── components/        # Piezas reutilizables de UI (Sidebar, Header, etc.)
    │   ├── pages/             # Pantallas principales que se renderizan en el centro
    │   ├── services/          # Configuración de Axios y llamadas a la API
    │   ├── App.jsx            # Componente raíz
    │   └── index.css          # Importación de Tailwind v4 y paleta de colores
    ├── package.json
    └── vite.config.js
```

---

## 🚀 Guía de Instalación y Arranque Local

Para levantar el proyecto completo necesitas abrir **dos terminales** (una para el backend y otra para el frontend).

### 1. Levantar el Backend (FastAPI + SQLite)

1. Entra a la carpeta del backend:
   ```bash
   cd backend
   ```
2. Crea y activa el entorno virtual:
   ```bash
   python -m venv venv

   # En Windows (PowerShell):
   .\venv\Scripts\Activate.ps1

   # En Linux / macOS:
   source venv/bin/activate
   ```
3. Instala las dependencias:
   ```bash
   pip install -r requirements.txt -r requirements-dev.txt
   ```
4. Inicia el servidor de desarrollo:
   ```bash
   uvicorn main:app --reload --port 8000
   ```
   * **API disponible en:** `http://127.0.0.1:8000`
   * **Documentación interactiva (Swagger):** `http://127.0.0.1:8000/docs`
   * *Nota:* Al arrancar por primera vez, se creará automáticamente el archivo `mvp.db` (SQLite). Este archivo está en el `.gitignore` para evitar conflictos entre entornos locales.

---

### 2. Levantar el Frontend (React + Vite + Tailwind CSS)

1. En una segunda terminal, entra a la carpeta del frontend:
   ```bash
   cd frontend
   ```
2. Instala los paquetes de Node:
   ```bash
   npm install
   ```
3. Inicia el servidor de desarrollo:
   ```bash
   npm run dev
   ```
   * **Aplicación web disponible en:** `http://localhost:5173`

---

## 🎨 Guía de Arquitectura del Frontend

### Regla de organización de carpetas (`pages/` vs `components/`)
No utilizamos carpeta `views/`. Todo se divide bajo dos conceptos claros:

* **`src/pages/` (Vistas principales):** Aquí va cada pantalla completa que corresponde a una opción del menú lateral o a una ruta independiente (ej. `Asignaturas.jsx`, `Prioridades.jsx`, `Horario.jsx`, `Login.jsx`). Son las vistas que se renderizan dentro del área central (`<main>`) de la aplicación.
* **`src/components/` (Componentes reutilizables):** Aquí van piezas más pequeñas o secciones que se repiten o ayudan a modularizar una página para no tener archivos gigantes (ej. `Sidebar.jsx`, `Header.jsx`, `ModalRegistrarAsignatura.jsx`, `TablaAsignaturas.jsx`).
* **`src/services/api.js`:** Centraliza la instancia de `axios` apuntando a `http://127.0.0.1:8000/api`. Todas las peticiones HTTP al backend deben declararse aquí.

### Paleta de Colores Institucional (Tailwind v4)
En `src/index.css` ya están registradas las variables de color del sistema para usarlas directamente como clases de utilidad (ej. `bg-modus-prusia`, `text-modus-francia`, `border-modus-aciano`):

| Token Tailwind | Código Hex | Uso Principal |
| :--- | :--- | :--- |
| `modus-prusia` | `#0B2C48` | Fondo del Sidebar y textos/badges oscuros |
| `modus-oceano` | `#215185` | Acentos secundarios y degradados |
| `modus-francia` | `#4473B9` | Botón activo en menú, acciones principales |
| `modus-aciano` | `#85A8EC` | Bordes suaves, subtítulos sobre fondo oscuro |
| `modus-pervinca` | `#C3D4FF` | Etiquetas/badges suaves, logo y resaltados |

---

## 🛠️ Estado Actual del Desarrollo

* [x] Estructura monorepo (`backend/` + `frontend/`).
* [x] Backend configurado con FastAPI, CORS habilitado para Vite y conexión lista con SQLite vía `SQLModel`.
* [x] Frontend configurado con Vite, React, Tailwind CSS v4 y `lucide-react`.
* [x] Layout base construido (`Sidebar.jsx` + `Header.jsx` + contenedor `<main>` despejado).
* [ ] **Siguiente paso:** Crear las páginas individuales en `src/pages/` (empezando por *Mis Asignaturas*) y definir los modelos reales de negocio en `backend/models.py`.