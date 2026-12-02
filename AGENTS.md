# MODUS — Reglas para sesiones de OpenCode

MVP académico de Desarrollo Web en pareja. Backend FastAPI + SQLModel/SQLite,
frontend React 19 + Vite + Tailwind v4. `origin` es el fork personal
(Mitamx55/modus); `upstream` es el repositorio de la pareja (Inesc28/modus).

## 1. Idioma

- Código, archivos, ramas, variables y funciones: inglés.
- Textos de interfaz, mensajes de error/validación y comentarios: español.
- Commits: español, conventional commit con alcance.

## 2. Organización

### Backend

| Archivo | Responsabilidad |
| --- | --- |
| `main.py` | App, CORS, manejador de validación y registro de routers |
| `database.py` | Engine y `get_session` |
| `models.py` | Tablas SQLModel |
| `schemas.py` | Esquemas de entrada/salida |
| `security.py` | Hash de contraseña, JWT y `get_current_user` |
| `routers/` | Un archivo por recurso |

- Las rutas se registran en `main.py`; no crear apps FastAPI paralelas.
- La lógica de token vive solo en `security.py`.
- Toda consulta se filtra por `current_user.id`.
- Los errores de validación ya salen en español con `{ "detail": "..." }`.

### Frontend

- `pages/` = pantallas completas. `components/` = piezas reutilizables.
- `components/ui/` = primitivas sin lógica de negocio ni llamadas HTTP.
- Toda petición HTTP vive en `services/api.js`; ninguna página importa axios.
- Lógica pura (fechas, validación) en `utils/`.

## 3. Comandos y puertos

```powershell
# Backend
cd Backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt -r requirements-dev.txt
uvicorn main:app --reload --port 8000
python -m pytest

# Frontend
cd Frontend/modus-app
npm install
npm run dev
npm run lint
npm run build
```

| Sesión | Backend | Frontend |
| --- | --- | --- |
| base | 8000 | 5173 |
| auth | 8001 | 5174 |
| tareas | 8002 | 5175 |
| asignaturas | 8003 | 5176 |
| pruebas | 8004 | — |

Cada worktree necesita su propio `npm install` y su propia `mvp.db`.

## 4. Propiedad de archivos (solo si se trabaja en paralelo)

La base ya está integrada en `main`. Si se vuelve a dividir el trabajo en varias
sesiones, cada una edita únicamente lo listado en su fila. Los demás archivos
son ajenos.

| Rama | Archivos propios |
| --- | --- |
| `feat/auth` | `Backend/routers/auth.py`, `src/pages/Login.jsx`, `src/pages/Register.jsx`, `src/components/auth/**` (excepto `RequireAuth.jsx`) |
| `feat/tareas` | `Backend/routers/tasks.py`, `src/pages/Board.jsx`, `src/pages/NewTask.jsx`, `src/components/tasks/**` |
| `feat/asignaturas` | `Backend/routers/subjects.py`, `src/pages/Subjects.jsx`, `src/pages/Profile.jsx`, `src/components/subjects/**` |
| `feat/pruebas` | `Backend/tests/**`, `Backend/seed.py`, `README.md` |

## 5. Archivos base

La Fase 0 ya está integrada. Estos archivos se editan con commits atómicos; si
se trabaja en paralelo, coordinar para no chocar:

```text
.gitignore
AGENTS.md
docs/api-contract.md
Backend/database.py
Backend/models.py
Backend/schemas.py
Backend/security.py
Backend/main.py
Backend/requirements.txt
Backend/requirements-dev.txt
Backend/.env.example
Frontend/modus-app/package.json
Frontend/modus-app/package-lock.json
Frontend/modus-app/index.html
Frontend/modus-app/vite.config.js
Frontend/modus-app/src/index.css
Frontend/modus-app/src/main.jsx
Frontend/modus-app/src/App.jsx
Frontend/modus-app/src/services/api.js
Frontend/modus-app/src/utils/**
Frontend/modus-app/src/context/auth.js
Frontend/modus-app/src/context/AuthProvider.jsx
Frontend/modus-app/src/components/auth/RequireAuth.jsx
Frontend/modus-app/src/components/layout/**
Frontend/modus-app/src/components/Sidebar.jsx
Frontend/modus-app/src/components/Header.jsx
Frontend/modus-app/src/components/ui/**
```

**Cambio de contrato:** commit chico en `main` con prefijo `fix(contrato):`,
luego `git rebase main` en cada rama activa antes de seguir.

## 6. Convivencia entre sesiones

- No editar archivos de otra sesión ni archivos congelados.
- No agregar dependencias ni tocar `package-lock.json` / `requirements*.txt`.
- No formatear archivos completos ajenos ni reordenar imports masivamente.
- No commitear `mvp.db`, `dist/`, `venv/`, `node_modules/`, `.env`.
- No hacer push a `upstream`. A `origin` solo ramas propias, nunca `main` sin revisar.
- Un cambio transversal se reporta, no se improvisa.

## 7. Definición de terminado

- `npm run lint` y `npm run build` en verde (y `python -m pytest` si tocó backend).
- Pantalla revisada a 390 px y 1440 px con estados vacío, error y cargando.
- Commits atómicos en español; `git status` limpio salvo archivos propios.
- Sin mensajes nuevos de consola en el navegador.

## 8. Contrato

`docs/api-contract.md` es la fuente de verdad de endpoints, JSON, errores y
servicios del frontend. `docs/sessions.md` describe el alcance de cada sesión
paralela.

El estado actual del MVP está integrado en `main`: autenticación, tablero,
tareas, asignaturas, horario con horas libres, detalle con método y perfil.
