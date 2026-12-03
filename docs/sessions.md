# Sesiones paralelas

Cada sesión trabaja en su worktree y su rama, y solo toca los archivos de su
alcance. La base (Fase 0) ya está en `main`; no se modifica.

| Sesión | Rama | Worktree | Backend | Frontend |
| --- | --- | --- | --- | --- |
| S1 · Autenticación | `feat/auth` | `../modus-worktrees/auth` | 8001 | 5174 |
| S2 · Tareas y tablero | `feat/tareas` | `../modus-worktrees/tareas` | 8002 | 5175 |
| S3 · Asignaturas | `feat/asignaturas` | `../modus-worktrees/asignaturas` | 8003 | 5176 |
| S4 · Pruebas y docs | `feat/pruebas` | `../modus-worktrees/pruebas` | 8004 | — |

Antes de empezar en cada worktree:

```powershell
cd Frontend/modus-app; npm install
cd Backend; python -m venv venv; .\venv\Scripts\Activate.ps1
pip install -r requirements.txt -r requirements-dev.txt
```

## S1 — Autenticación (HU-01, HU-02)

**Edita solo:** `Backend/routers/auth.py`, `src/pages/Login.jsx`,
`src/pages/Register.jsx`, `src/components/auth/**`
(excepto `RequireAuth.jsx`).

**Implementa**

- `POST /api/auth/register`: correo con `@` y dominio, contraseña de mínimo 8,
  hash con `bcrypt`, token JWT y respuesta `201` con `user`.
- Correo duplicado: `409` con `Este correo ya está registrado.`
- `POST /api/auth/login`: `200` con token o `401` `Credenciales inválidas.`
- `GET /api/auth/me`: usuario autenticado.
- Auto-login después del registro y redirección a `/board`.
- Estados: vacío, error por campo, correo duplicado, cargando y éxito.
- Foco visible y objetivos táctiles de 48 px.

**No hagas:** tocar archivos congelados, agregar dependencias ni usar axios
fuera de `services/api.js`.

## S2 — Tareas y tablero (HU-05, HU-06)

**Edita solo:** `Backend/routers/tasks.py`, `src/pages/Board.jsx`,
`src/pages/NewTask.jsx`, `src/components/tasks/**`.

**Implementa**

- `POST /api/tasks` con título, asignatura, fecha y dificultad; `201` con
  `TaskOut` (incluye `days_left`, `is_overdue` y `subject`).
- Validación: campos obligatorios, asignatura del usuario y fecha válida.
- `GET /api/tasks/prioritized?subject_id=`: orden por `due_date` ascendente y
  desempate por dificultad (`high` > `medium` > `low`).
- Formulario V-04 con fecha `DD/MM/AAAA` y dificultad baja/media/alta.
- Tablero V-06: lista vertical numerada, badges de urgencia y dificultad,
  filtro por asignatura, búsqueda del Header (`useOutletContext`).
- Estados: vacío, sin conexión, cargando, error y confirmación de guardado.

**No hagas:** tocar archivos congelados, agregar dependencias ni reimplementar
el selector de asignaturas (vive en `components/subjects/`).

## S3 — Asignaturas (soporte de HU-04 y HU-05)

**Edita solo:** `Backend/routers/subjects.py`, `src/pages/Subjects.jsx`,
`src/pages/Profile.jsx`, `src/components/subjects/**`.

**Implementa**

- `GET /api/subjects`: lista del usuario ordenada por nombre.
- `POST /api/subjects`: nombre de 2–80 caracteres y tipo; `409` si el nombre
  se repite para el mismo usuario.
- Selector reutilizable `components/subjects/SubjectSelect.jsx` con la firma
  descrita en `docs/api-contract.md`, más creación rápida en un `Modal`.
- `Subjects.jsx`: lista mínima de solo lectura (el CRUD completo de V-05 es de
  la pareja).
- `Profile.jsx`: correo del usuario y cierre de sesión.

**No hagas:** tocar archivos congelados ni construir la pantalla completa de
V-05.

## S4 — Pruebas y documentación

**Edita solo:** `Backend/tests/**`, `Backend/seed.py`, `README.md`.

**Implementa**

- Pruebas contra `docs/api-contract.md` con `TestClient` y SQLite en memoria:
  correo inválido, contraseña corta, correo duplicado, credenciales inválidas,
  campos obligatorios, orden por fecha y desempate, aislamiento entre usuarios.
- `seed.py` idempotente: `demo@modus.edu` / `demo1234`, 3 asignaturas y 6
  tareas con fechas y dificultades variadas.
- `README.md` actualizado con estructura, comandos y flujo de uso.

**No hagas:** modificar código de producción ni agregar dependencias fuera de
`requirements-dev.txt` (ya incluye `pytest` y `httpx2`).

## Integración

1. Cada rama hace sus commits y avisa al terminar.
2. Se mergean en `integracion` en orden: **S3 → S1 → S2 → S4**.
3. Se corre la verificación completa y, si todo pasa, `integracion` → `main`.
