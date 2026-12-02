# Modus — Gestor Académico (MVP)

Modus es un gestor académico para estudiantes: permite registrar asignaturas y
tareas, y verlas ordenadas por urgencia y dificultad. Este repositorio es el MVP
académico de Desarrollo Web, desarrollado en pareja.

- **Backend:** FastAPI, SQLModel + SQLite, JWT (`PyJWT`), `bcrypt`.
- **Frontend:** React 19, Vite, Tailwind CSS v4, `axios`.
- **Pruebas:** `pytest` + `TestClient` sobre SQLite en memoria.

## Estructura

```text
modus/
├── Backend/
│   ├── main.py              # App, CORS, manejo de validación y routers
│   ├── database.py          # Engine de SQLite y get_session
│   ├── models.py            # Tablas: User, Subject, Task
│   ├── schemas.py           # Validación de entrada/salida
│   ├── security.py          # bcrypt, JWT y get_current_user
│   ├── seed.py              # Datos demo idempotentes
│   ├── routers/             # auth.py, subjects.py, tasks.py
│   └── tests/               # Pruebas del contrato de la API
├── Frontend/
│   └── modus-app/
│       └── src/
│           ├── pages/       # Pantallas completas
│           ├── components/  # Piezas reutilizables (ui/, auth/, tasks/…)
│           ├── context/     # Sesión y rutas protegidas
│           ├── services/    # api.js: única salida HTTP
│           └── utils/       # Fechas y validación
└── docs/
    ├── api-contract.md      # Contrato de endpoints (fuente de verdad)
    └── sessions.md          # Alcance de cada sesión paralela
```

Cada worktree necesita su propio entorno virtual, su propio `npm install` y su
propia base `mvp.db`.

## Requisitos

- Python 3.12 o superior (probado con 3.14).
- Node.js 20 o superior.

## Backend

```powershell
cd Backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt -r requirements-dev.txt
uvicorn main:app --reload --port 8000
```

- API: `http://127.0.0.1:8000/api`
- Swagger: `http://127.0.0.1:8000/docs`
- La base `mvp.db` se crea sola en el primer arranque (está en `.gitignore`).

### Datos demo

```powershell
cd Backend
python seed.py
```

El seed es idempotente: se puede ejecutar varias veces y siempre deja el mismo
estado. Crea el usuario `demo@modus.edu` / `demo1234`, 3 asignaturas y 6 tareas
con fechas y dificultades variadas (incluye una tarea vencida).

### Pruebas

```powershell
cd Backend
python -m pytest
```

Las pruebas usan SQLite en memoria y sustituyen `get_session`, así que no tocan
`mvp.db`. Validan el contrato descrito en `docs/api-contract.md`: correo
inválido, contraseña corta, correo duplicado, credenciales inválidas, campos
obligatorios, orden por fecha y desempate por dificultad, y aislamiento entre
usuarios.

Mientras un router siga en Fase 0 (responde `501`), sus pruebas se omiten con un
motivo explícito; al integrar la rama correspondiente se ejecutan solas.

## Frontend

```powershell
cd Frontend/modus-app
npm install
npm run dev -- --port 5173
```

- App: `http://localhost:5173`
- Verificación: `npm run lint` y `npm run build`

## Puertos por sesión

| Sesión | Rama | Backend | Frontend |
| --- | --- | --- | --- |
| base | `main` | 8000 | 5173 |
| S1 · Autenticación | `feat/auth` | 8001 | 5174 |
| S2 · Tareas y tablero | `feat/tareas` | 8002 | 5175 |
| S3 · Asignaturas | `feat/asignaturas` | 8003 | 5176 |
| S4 · Pruebas y docs | `feat/pruebas` | 8004 | — |

## Flujo de uso

1. **Registro o acceso** (`/register`, `/login`): correo con `@` y dominio, y
   contraseña de mínimo 8 caracteres. Tras el registro hay auto-login y se
   redirige a `/board`.
2. **Asignaturas** (`/subjects`): lista de solo lectura y creación rápida desde
   el selector de tareas.
3. **Nueva tarea** (`/tasks/new`): título, asignatura, fecha `DD/MM/AAAA` y
   dificultad baja, media o alta.
4. **Tablero** (`/board`): tareas ordenadas por fecha límite ascendente y, en
   caso de empate, por dificultad (`high` > `medium` > `low`). Cada tarea
   muestra cuántos días quedan y si está atrasada.
5. **Perfil** (`/profile`): correo del usuario y cierre de sesión.

## API

`docs/api-contract.md` es la fuente de verdad de endpoints, JSON, errores y
servicios del frontend. Los errores siempre tienen la forma:

```json
{ "detail": "Mensaje en español." }
```

Códigos: `401` sesión inválida, `404` recurso inexistente o de otro usuario,
`409` conflicto (correo o asignatura duplicada) y `422` validación.

## Estado del proyecto

La base (Fase 0) está integrada en `main`. El MVP se construye en cuatro ramas
paralelas —`feat/auth`, `feat/tareas`, `feat/asignaturas` y `feat/pruebas`— y se
integra en el orden **S3 → S1 → S2 → S4** sobre la rama `integracion`. El
alcance detallado de cada una está en `docs/sessions.md`.

Mientras una rama no esté integrada, sus endpoints responden
`501 { "detail": "Endpoint pendiente" }`.
