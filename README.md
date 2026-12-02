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
│           ├── pages/       # auth, tablero, horario, asignaturas, detalle y perfil
│           ├── components/  # ui/, layout/, auth/, tasks/, subjects/, schedule/
│           ├── context/     # sesión y rutas protegidas
│           ├── services/    # api.js: única salida HTTP
│           └── utils/       # fechas, validación, horario y métodos de estudio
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
obligatorios, orden por fecha y desempate por dificultad, aislamiento entre
usuarios, detalle de tarea y cálculo de horas libres.

## Frontend

```powershell
cd Frontend/modus-app
npm install
npm run dev
```

- App: `http://localhost:5173`
- Verificación: `npm run lint` y `npm run build`

## Flujo de uso

1. **Registro o acceso** (`/register`, `/login`): correo con `@` y dominio, y
   contraseña de mínimo 8 caracteres. Tras el registro hay auto-login y se
   redirige a `/board` con una confirmación.
2. **Tablero** (`/board`): tareas ordenadas por fecha límite ascendente y, en
   caso de empate, por dificultad (`high` > `medium` > `low`). Se puede filtrar
   por dificultad y asignatura, y buscar desde el encabezado.
3. **Registrar tarea**: modal en escritorio y bottom sheet en móvil, con título,
   asignatura, fecha `DD/MM/AAAA` y dificultad baja, media o alta.
4. **Asignaturas** (`/subjects`): lista de materias y alta desde el botón
   “Nueva asignatura”.
5. **Horario** (`/schedule`): bloques de clase, trabajo u otros por día, con
   validación de solapamientos. Las horas libres se calculan sobre la ventana
   `07:00–22:00` de lunes a domingo y alimentan el tablero.
6. **Detalle y método** (`/tasks/:id`, `/method`): datos de la tarea y técnica
   recomendada según el tipo de materia (Active Recall, Pomodoro o Feynman).
7. **Perfil** (`/profile`): correo del usuario y cierre de sesión.

## Estado del proyecto

El MVP está integrado en `main`: registro, acceso, tablero de prioridades,
registro de tareas, asignaturas, horario con horas libres, detalle con método
sugerido y perfil. La API cubre los flujos de las siete vistas del brief y las
pruebas de backend se ejecutan con `pytest`.

## API

`docs/api-contract.md` es la fuente de verdad de endpoints, JSON, errores y
servicios del frontend. Los errores siempre tienen la forma:

```json
{ "detail": "Mensaje en español." }
```

Códigos: `401` sesión inválida, `404` recurso inexistente o de otro usuario,
`409` conflicto (correo o asignatura duplicada) y `422` validación.
