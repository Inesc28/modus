# Contrato de API — MODUS

Base: `http://127.0.0.1:8000/api`. Frontend en `http://localhost:5173`.

## Convenciones

- Autenticación: `Authorization: Bearer <token>` en todo endpoint protegido.
- Token: JWT guardado en `localStorage` bajo `modus_token`.
- Fechas: `YYYY-MM-DD` en la API; `DD/MM/AAAA` en la interfaz.
- Errores: siempre `{ "detail": "<mensaje en español>" }`.
  - `401` sin token o token inválido.
  - `404` recurso inexistente o de otro usuario.
  - `409` conflicto (correo o asignatura duplicada).
  - `422` validación (el backend ya traduce el mensaje).
- `difficulty`: `low` | `medium` | `high`.
- `subject.type`: `theoretical` | `practical` | `numerical`.

## Autenticación

### `POST /api/auth/register`

```json
{ "email": "ana@uni.edu", "password": "12345678" }
```

- `201`:

```json
{
  "access_token": "<jwt>",
  "token_type": "bearer",
  "user": { "id": 1, "email": "ana@uni.edu", "created_at": "2026-12-02T10:00:00" }
}
```

- `409`: `{ "detail": "Este correo ya está registrado." }`
- `422`: `{ "detail": "El correo no es válido." }` o
  `{ "detail": "La contraseña debe tener al menos 8 caracteres." }`

### `POST /api/auth/login`

Mismo cuerpo. `200` con la misma forma que registro.
`401`: `{ "detail": "Credenciales inválidas." }`

### `GET /api/auth/me`

`200`: `{ "id": 1, "email": "ana@uni.edu", "created_at": "..." }`
`401`: `{ "detail": "Sesión no válida o expirada." }`

## Asignaturas

### `GET /api/subjects`

`200`, ordenadas por nombre:

```json
[{ "id": 1, "name": "Cálculo I", "type": "numerical", "created_at": "..." }]
```

### `POST /api/subjects`

```json
{ "name": "Cálculo I", "type": "numerical" }
```

- `201`: asignatura creada.
- `409`: `{ "detail": "Ya tienes una asignatura con ese nombre." }`
- `422`: nombre fuera de 2–80 caracteres o tipo inválido.

## Tareas

### `POST /api/tasks`

```json
{
  "title": "Taller 3",
  "subject_id": 1,
  "due_date": "2026-12-05",
  "difficulty": "high"
}
```

- `201`:

```json
{
  "id": 7,
  "title": "Taller 3",
  "due_date": "2026-12-05",
  "difficulty": "high",
  "days_left": 3,
  "is_overdue": false,
  "subject": { "id": 1, "name": "Cálculo I", "type": "numerical" }
}
```

- `422`: `{ "detail": "Completa todos los campos obligatorios." }` o el mensaje
  específico del campo (por ejemplo el título vacío).
- `404`: `{ "detail": "La asignatura no existe." }`

### `GET /api/tasks/prioritized?subject_id=1`

`200`: lista de tareas del usuario ordenada por la regla de prioridad.
`subject_id` es opcional (filtro por materia).

## Regla de prioridad

1. `due_date` ascendente (la fecha límite más cercana primero).
2. Empate de fecha: `high` > `medium` > `low`.
3. `days_left = due_date − hoy` (0 = vence hoy, negativo = atrasada).

Ejemplo: A (03/12, high), B (03/12, low), C (05/12, medium) → **A, B, C**.

## Servicios del frontend (`src/services/api.js`)

```js
export const authApi = { register, login, me }
export const subjectsApi = { list, create }
export const tasksApi = { create, prioritized }
```

Nadie fuera de `api.js` importa axios. El interceptor agrega el token desde
`modus_token` y emite `modus:unauthorized` ante un `401`.

## Utilidades compartidas

`src/utils/date.js`

```js
maskDateInput(value)             // "05122026" -> "05/12/2026"
parseMaskedDate("05/12/2026")    // -> "2026-12-05" | null
formatDisplayDate("2026-12-05")  // -> "05/12/2026"
daysUntil("2026-12-05")          // -> número (negativo si atrasada)
```

`src/utils/validation.js`

```js
isValidEmail(value)     // exige @ y dominio
getErrorMessage(error)  // detail string | primer 422 | mensaje de red
```

## Rutas y layout

| Ruta | Pantalla | Protegida |
| --- | --- | --- |
| `/login` | V-02 | no |
| `/register` | V-01 | no |
| `/board` | V-03 / HU-06 | sí |
| `/tasks/new` | V-04 / HU-05 | sí |
| `/subjects` | V-05 mínima (solo lectura) | sí |
| `/profile` | correo + cerrar sesión | sí |
| `/` | redirige según sesión | — |

`AppLayout` renderiza Sidebar, Header, MobileNav y `<Outlet />`.
La búsqueda del Header se comparte con las páginas vía
`useOutletContext()` → `{ searchQuery }`.

## Primitivas (`src/components/ui/`)

```text
Button({ variant, size, loading, disabled, fullWidth })
Input({ label, error, hint, icon })
Select({ label, error, hint, options, placeholder })
Badge({ tone })
Card, Modal({ open, onClose, title, footer }), EmptyState, Spinner
```

`Modal` se comporta como bottom sheet en móvil y centrado en escritorio.

### Selector de asignaturas

`src/components/subjects/SubjectSelect.jsx` carga las asignaturas, permite alta
rápida y avisa al formulario cuando se crea una:

```jsx
<SubjectSelect
  id="subjectId"
  name="subjectId"
  label="Asignatura"
  value={subjectId}          // string, '' cuando no hay selección
  onChange={(id) => ...}     // recibe el id como string
  error={errors.subjectId}
  hint="..."
  allowCreate
  onCreated={(subject) => ...}
/>
```

## Pruebas

`Backend/tests/` valida este contrato con `pytest` y SQLite en memoria.

