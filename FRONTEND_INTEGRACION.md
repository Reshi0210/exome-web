# Exome-Service: guia del backend para el frontend

Documento para trabajar **desde el proyecto del frontend** (migracion incluida). Recoge todo lo que el front
necesita saber del backend para conectarse bien: URLs, autenticacion, endpoints, formatos de respuesta y errores,
y los cambios de la migracion del backend que afectan al front.

Todo lo marcado con ✅ se comprobo con la app arrancada el 07/12/2026 (backend en `master`, commit `b051c23`).

---

## 1. Resumen rapido

| Cosa | Valor |
|---|---|
| Backend | Java 25 + Spring Boot 3.5.16 + Spring Security 6 + Hibernate 6, BD MariaDB 10.4 |
| URL base en local | `http://localhost:9090` (sin context path) |
| URL base desplegado en Tomcat externo | `http://<host>:<puerto>/<nombre-del-war>` (el context path es el nombre del WAR) → **confirmar** |
| Formato | JSON (`Content-Type: application/json`), salvo errores y algunos endpoints que devuelven **texto plano** |
| Autenticacion | JWT en cabecera `Authorization: Bearer <token>` |
| Caducidad del token | **24 horas** |
| CORS | Abierto: `Access-Control-Allow-Origin: *` ✅ (sin cookies ni credenciales) |
| Documentacion viva | Swagger UI: `http://localhost:9090/swagger-ui.html` · OpenAPI JSON: `http://localhost:9090/v3/api-docs` |

**URL de produccion:** el front de produccion esta en `http://185.49.184.146:8080/exome-web`. La URL del backend
en ese servidor no aparece en el repo del back: buscarla en el `environment.prod` del front actual y confirmar
el nombre con el que se despliega el WAR. Si se usa Docker, el backend escucha en el puerto **9090** en la raiz (`/`).

---

## 2. ⚠ Cambios de la migracion del backend que afectan al front

Revisar esto primero: son los puntos que pueden romper un front que antes funcionaba.

1. **Una barra final en la URL ya no funciona.** Spring 6 ya no trata `/api/keywords/` como `/api/keywords`.
   ✅ Comprobado: `GET /api/keywords/` → **500**, `GET /api/keywords` → 200.
   → Revisar todas las llamadas del front y **quitar las barras finales** (ojo con URLs montadas como `base + '/'`).
2. **Ahora los tokens caducan a las 24 horas.** Antes, por un bug, no caducaban nunca.
   → El front necesita un **interceptor global**: ante un **401**, borrar el token guardado y llevar al login.
   Se puede leer `exp` del token (segundos Unix) para cerrar la sesion antes de que caduque.
3. **La clave de firma del JWT ha cambiado** (ahora va en la variable de entorno `JWT_SECRET`). Los tokens que
   los usuarios tengan guardados (localStorage/sessionStorage) de la version anterior **ya no valen** → 401 →
   tendran que volver a iniciar sesion. Con el interceptor del punto 2 se resuelve solo.
4. **Swagger:** si algo del front usaba las rutas viejas de springfox (`/v2/api-docs`, `/swagger-resources`), ya
   no existen. Ahora son `/v3/api-docs` y `/swagger-ui.html`.
5. Ni el formato del login, ni la forma de los JSON de respuesta, ni los codigos de error han cambiado con la
   migracion: lo descrito abajo es lo que ya devolvia la version anterior.

---

## 3. Autenticacion

### Login
```
POST /main/login
Content-Type: application/json

{ "email": "admin@prueba.local", "password": "Prueba123!" }
```
| Caso | HTTP | Cuerpo |
|---|---|---|
| OK | 200 | `{ "token": "<jwt>" }` (JSON) |
| Email no existe **o usuario sin activar** | 401 | `El usuario no existe` (**texto plano**) ✅ |
| Contraseña incorrecta | 401 | `Contraseña incorrecta` (**texto plano**) ✅ |
| Otro error | 500 | mensaje de la excepcion (texto plano) |

> Un usuario registrado que todavia no ha activado su cuenta recibe "El usuario no existe" (el login solo busca usuarios activos).

### Contenido del JWT (payload) ✅
```json
{
  "subject": "admin@prueba.local",
  "roles": ["ROLE_ADMIN"],
  "sub": "admin@prueba.local",
  "iat": 1796655352,
  "exp": 1796741752
}
```
- `roles`: `ROLE_ADMIN` y/o `ROLE_USER`. El front puede usarlo para mostrar u ocultar el menu de administracion.
- `subject` / `sub`: email del usuario. `exp`: caducidad (segundos Unix, 24 h despues de `iat`).
- Algoritmo HS256. El front **no** puede ni debe verificar la firma: solo decodificar el payload (p. ej. `jwt-decode`).

### Uso del token
Todas las rutas que no son publicas necesitan esta cabecera:
```
Authorization: Bearer <token>
```
(con la palabra `Bearer` y un espacio). Sin token, con un token caducado o con uno invalido → **401**.

### Rutas publicas (no necesitan token)
`/main/**` (login, getUser), `/register/**`, `/home`, `/test`, `/api/confront_genes`, Swagger.

### Roles
| Rol | id | Acceso |
|---|---|---|
| `ROLE_ADMIN` | 1 | todo, incluido `/admin/**` |
| `ROLE_USER` | 2 | todo menos `/admin/**` (→ 403). Es el rol que reciben los usuarios que se registran solos. |

⚠ `GET /admin/getUserByUserName` (los datos del propio usuario) y `POST /admin/updateUserData` estan bajo `/admin`,
asi que **un usuario normal recibe 403** si los llama. Si el front tiene una pantalla de "mi perfil" para
usuarios normales, no funcionara: hay que hablarlo y cambiarlo en el backend.

### Respuestas 401 / 403 (JSON por defecto de Spring) ✅
```json
{"timestamp":"2026-12-07T14:55:52.364+00:00","status":401,"error":"Unauthorized","path":"/api/keywords"}
{"timestamp":"2026-12-07T14:55:53.419+00:00","status":403,"error":"Forbidden","path":"/admin/getRoles"}
```
Ojo: los 401 del **login** son texto plano (ver tabla de arriba), no este JSON.

---

## 4. Registro, activacion y reseteo de contraseña

### Flujo de registro
1. `POST /register/create` con un JSON `{ "name": "...", "email": "...", "password": "..." }`
   - OK → 200 `{ "message": "user has been created" }`. El usuario se crea **inactivo** con el rol `ROLE_USER`,
     y se le envia un correo con un enlace de activacion.
   - Email repetido → **HTTP 200** (¡no es 4xx!) con este cuerpo ✅:
     ```json
     {"status":"NOT_FOUND","message":"The email x@y.com is already in use.","code":404,"backendMessage":"The email is in use"}
     ```
     → El front tiene que **mirar el cuerpo** (`code === 404` o que exista `backendMessage`) para detectar el error.
2. El correo lleva este enlace: **`{FRONT}/message?token=<uuid>`**
3. El front, en la ruta **`/message`**, lee `token` de la query y llama a:
   `POST /register/activate?token=<uuid>` (**parametro en la query, sin cuerpo**)
   - OK → 200 `{ "message": "user has been activate" }`
   - Token invalido → 500 (texto plano `Invalid token for this user`)

### Flujo de reseteo de contraseña
1. `POST /register/reset-request?email=<email>` (**parametro en la query, sin cuerpo**)
   - OK → 200 `{ "message": "Password reset email sent" }`, y se envia un correo con el enlace.
   - El email no existe o el usuario no esta activo → 500.
2. Enlace del correo: **`{FRONT}/reset-password?token=<uuid>`**
3. El front, en la ruta **`/reset-password`**, pide la nueva contraseña y llama a:
   `POST /register/reset?token=<uuid>&newPassword=<pass>` (**los dos en la query, sin cuerpo**; codificar con `encodeURIComponent`)
   - OK → 200 `{ "message": "Password has been reset successfully" }`
   - Token invalido → 500 (`Invalid token`)

### `{FRONT}`: la URL del front que aparece en los correos
La define el backend en `application.properties`:
```properties
frontend.message.base.url=http://185.49.184.146:8080/exome-web   # enlace de activacion
frontend.pass.base.url=http://185.49.184.146:8080/exome-web      # enlace de reseteo
```
- El front **tiene que tener las rutas `/message` y `/reset-password`** (con base `/exome-web` en produccion).
  Si la migracion del front cambia los nombres de las rutas o la base, hay que cambiar tambien estas propiedades.
- Ahora mismo esas URLs estan fijas y apuntan a produccion, **tambien en local**: un registro hecho en local envia
  un enlace al front de produccion. Para probar en local, cambiar el host a `http://localhost:4200` en el enlace,
  o pedir que se conviertan en variable de entorno (ver seccion 9).

---

## 5. Convenciones comunes de la API

### Listados paginados
Todos los `GET` de listado de `/api/*` aceptan estos parametros en la query:

| Parametro | Por defecto | Notas |
|---|---|---|
| `filterValue` | `""` | texto de busqueda |
| `page` | `0` | empieza en 0 |
| `size` | `-1` | **`-1` = todos**, `0` = 10 |
| `order` | `asc` | `asc` / `desc` (en `filter_exome` se ignora: siempre `desc` por id) |
| `property` | segun el endpoint | **se ignora**: cada endpoint ordena siempre por un campo fijo |

Respuesta: `{ "total": <n>, "<clave>": [ ... ] }`. **El nombre de la clave cambia segun el endpoint** (ver tabla de la seccion 6).

### Resultado de un borrado
`{ "result": true }`

### Errores de negocio: texto plano
La mayoria de los errores del backend devuelven **un texto plano** (no JSON) con un codigo en mayusculas:

| HTTP | Cuando | Ejemplos de cuerpo |
|---|---|---|
| 404 | dato que falta o que no existe | `FILDS NULL ERROR`, `GENE NOT EXIST ERROR`, `KEYWORD NOT EXIST ERROR`, `UPLOADEXOME NOT FINISH ERROR` |
| **302** | el elemento ya existe | `KEYWORD EXIST ERROR` ✅, `BLACKLIST EXIST ERROR`, `WHITELIST EXIST ERROR` |
| 405 | metodo HTTP equivocado | mensaje de Spring |
| 500 | cualquier otro error | mensaje de la excepcion |

⚠ **El 302 no es una redireccion de verdad** (no trae cabecera `Location`): el navegador lo entrega tal cual y
Angular `HttpClient` / axios / fetch lo tratan como error. El front tiene que leer el **texto** del cuerpo; en
Angular, el cuerpo de un error en texto llega en `error.error` como string.

Recomendacion para el front: un interceptor de errores que haga
- 401 → cerrar sesion y llevar al login;
- 403 → "no tienes permiso";
- otro error → mostrar `error.error` si es un string (o traducir los codigos `... ERROR` a mensajes para el usuario).

---

## 6. Endpoints

`[A]` = solo admin · `[U]` = necesita token · `[P]` = publico.

### Autenticacion y usuarios
| Metodo | Ruta | Acceso | Entrada | Respuesta |
|---|---|---|---|---|
| POST | `/main/login` | P | JSON `{email, password}` | `{token}` |
| GET | `/main/getUser/{id}` | P (⚠) | — | `Usuario` o 404 `USERNOTEXISTERROR` |
| GET | `/admin/getUserByUserName?email=` | A | `email` opcional (si falta, el del token) | `Usuario` |
| POST | `/admin/updateUserData` | A | JSON `Usuario` (`id` y `email` obligatorios; `password` vacia = no cambiarla) | `Usuario` |
| POST | `/admin/updateUser` | A | JSON `Usuario` con `roles` (sin `id` = crear; con `id` = editar) | `Usuario` |
| GET | `/admin/getFilterUsers` | A | `filterValue, order, property (id/name/email), page, size` | `{users: Usuario[], total}` |
| POST | `/admin/deleteUserList` | A | JSON `[id, id, ...]` | `{result: true}` |
| GET | `/admin/getRoles` | A | — | `Rol[]` ✅ |
| GET | `/admin/getRol/{id}` | A | — | `Rol` o 404 `ROLNOTEXISTERROR` |
| GET | `/admin/testConnection` | A | — | `true` |

Errores de `/admin/update*` (texto plano): `FILDSNULLERROR` (404), `USEREXISTERROR` (302 o 404),
`USERNOTEXISTERROR` (404), `ROLNOTEXISTERROR` (404), `WRONG_USER_ERROR_MSG` (404).

### Registro (todo publico, ver seccion 4)
| Metodo | Ruta | Entrada |
|---|---|---|
| POST | `/register/create` | JSON `{name, email, password}` |
| POST | `/register/activate?token=` | query |
| POST | `/register/reset-request?email=` | query |
| POST | `/register/reset?token=&newPassword=` | query |

### Subida de exomas (Excel)
| Metodo | Ruta | Acceso | Entrada | Respuesta |
|---|---|---|---|---|
| GET | `/api/upload_exome` | U | paginacion | `{uploadexome: UploadExome[], total}` ✅ |
| POST | `/api/upload_exome/preupdate/{genoma}` | U | **multipart/form-data**, campo **`file`**; `{genoma}` numerico (p. ej. `37`) | `{}` |
| GET | `/api/upload_exome/download/{id}` | U | — | fichero (binario) |
| GET | `/api/upload_exome/saveupload?name_file=` | U | — | `{result: true}` (no hace nada, se puede ignorar) |

Subida:
- Solo **`.xlsx`**, maximo **41 MB** (42 991 616 bytes; Spring rechaza a partir de 43 MB).
- El fichero se procesa **en segundo plano**: la respuesta llega enseguida y el front tiene que **consultar el
  listado cada cierto tiempo** (polling) para ver el `status`:

  | status | significado |
  |---|---|
  | 1 | subido |
  | 2 | procesando |
  | 3 | **terminado** (se puede descargar) |
  | 4 | error |
- Errores (404, texto plano): `PREVIOUS UPLOADEXOME IN INITIATED STATE` (el usuario ya tiene otra subida
  procesandose), `UPLOAPEXOME EXIST ERROR` (ya subio un fichero con ese nombre), `UPLOAPEXOME SIZE ERROR`,
  `FORMAT FILE ERROR`, `FILDS NULL ERROR`.
- En Angular: `FormData` con `formData.append('file', file)` y **sin** fijar `Content-Type` a mano (lo pone el navegador con el `boundary`).

### Filtrado de exomas
| Metodo | Ruta | Acceso | Entrada | Respuesta |
|---|---|---|---|---|
| GET | `/api/filter_exome` | U | paginacion | `{filterexome: FilterExome[], total}` ✅ |
| POST | `/api/filter_exome` | U | JSON (ver abajo) | `{result: true}` |
| GET | `/api/filter_exome/download/{id}` | U | — | Excel (binario) |

Cuerpo del POST (`controls`, `patients`, `parents` y `filters` son **obligatorios**, aunque sea con listas vacias):
```json
{
  "title": "prueba-migracion",
  "controls": [],
  "patients": [1, 2],
  "parents": [],
  "filters": [
    { "name": "synonymous-variant", "checked": true, "priority": 1 },
    { "name": "prime-utr-variant",  "checked": true, "priority": 2 },
    { "name": "var-depth-0",        "checked": true, "priority": 3 }
  ]
}
```
- `title` es opcional; sin el, el nombre se genera con la fecha. No puede tener `\ / : * ? " < > |`.
  Si ya existe uno con ese titulo → 404 `FILTEREXOME EXIST ERROR`.
- `filters[].name` admitidos: `blacklist-filter`, `whitelist-filter`, `consanguineous-hypotesis`,
  `prime-utr-variant`, `synonymous-variant`, `var-depth-0`, `high-var-depth-control`, `heterozigote-simple`,
  `heterozigote-comp`, `genecards`, `mousemine`. Solo se aplican los `checked: true`, ordenados por `priority`.
- `priority` tiene que ser un **numero entero** (no un string).
- Tambien se procesa **en segundo plano** → polling del listado:

  | status | significado |
  |---|---|
  | 1 | en espera |
  | 2 | procesando (`pendingFilters` = nombre del filtro que esta pendiente) |
  | 3 | error |
  | 4 | **terminado** (se puede descargar) |
- `params` en el listado es un **string con JSON dentro** (hay que hacer `JSON.parse(params)`).

### Pacientes
| Metodo | Ruta | Acceso | Entrada | Respuesta |
|---|---|---|---|---|
| GET | `/api/patient?genome=37` | U | **`genome` obligatorio** (si falta → 404 `FILDS NULL ERROR`); `all=true` = los de todos los usuarios; paginacion | `{patients: Patient[], total}` ✅ |

### Palabras clave, lista negra y lista blanca
| Metodo | Ruta | Entrada | Respuesta |
|---|---|---|---|
| GET | `/api/keywords` | paginacion | `{keywords: Keyword[], total}` |
| GET | `/api/keywords/{id}` | — | `Keyword` |
| POST | `/api/keywords` | JSON `{keyword}` | `Keyword` ✅ (302 `KEYWORD EXIST ERROR` si ya existe ✅) |
| DELETE | `/api/keywords/{id}` | — | `{result: true}` ✅ |
| GET | `/api/black_list` | paginacion | `{blacklist: Gene[], total}` ✅ |
| GET | `/api/black_list/{id}` | — | `Gene` |
| POST | `/api/black_list` | JSON `{geneNumber}` **o** `{geneName}` (simbolo) | `Gene` |
| DELETE | `/api/black_list/{id}` | — | `{result: true}` |
| GET / POST / DELETE | `/api/white_list[/{id}]` | igual que `black_list` | listado con la clave `whitelist` |

Todas necesitan token. Las listas son **de cada usuario**; al crear un usuario desde el admin se copian las listas del administrador.

### Genes y otros
| Metodo | Ruta | Acceso | Entrada | Respuesta |
|---|---|---|---|---|
| POST | `/api/confront_genes` | P | JSON `{sources: string[], targets: string[]}` | `GeneRecord[]` |
| GET | `/home` | P | — | texto `Servicio Activo` (sirve para comprobar que el back responde) |
| GET | `/test` | P | — | texto `Api is runing` |

---

## 7. Modelos (TypeScript)

```ts
export interface LoginRequest { email: string; password: string; }
export interface LoginResponse { token: string; }

export interface JwtPayload {
  subject: string; sub: string;
  roles: ('ROLE_ADMIN' | 'ROLE_USER')[];
  iat: number; exp: number;          // segundos Unix
}

export interface Rol { id: number; name: string; description: string; }

export interface Usuario {
  id?: number;
  name: string;
  email: string;
  password?: string;                 // el back siempre lo devuelve como "" (o null)
  roles: Rol[];
  token?: string | null;             // token de activacion/reseteo, siempre null en las respuestas
}

export interface MessageResponse { message: string; }

export interface EmailInUseError {   // llega con HTTP 200 en /register/create
  status: string; message: string; code: number; backendMessage: string;
}

// Listados: siempre { total, <clave> }; la clave cambia segun el endpoint
export type UploadExomePage = { total: number; uploadexome: UploadExome[] };
export type FilterExomePage = { total: number; filterexome: FilterExome[] };
export type PatientPage     = { total: number; patients: Patient[] };
export type KeywordPage     = { total: number; keywords: Keyword[] };
export type BlacklistPage   = { total: number; blacklist: Gene[] };
export type WhitelistPage   = { total: number; whitelist: Gene[] };
export type UsersPage       = { total: number; users: Usuario[] };

export interface UploadExome { id: number; name: string; status: 1 | 2 | 3 | 4; genoma: number; }

export interface FilterExome {
  id: number;
  params: string;                    // JSON en texto: JSON.parse -> FilterRequest
  pendingFilters: string;            // nombre del filtro pendiente o ""
  status: 1 | 2 | 3 | 4;
  fileName: string;
  filePath: string;                  // ruta interna del servidor, no usar en el front
  partFilePath: string;              // idem
}

export interface FilterItem { name: string; checked: boolean; priority: number; }
export interface FilterRequest {
  title?: string;
  controls: number[]; patients: number[]; parents: number[];
  filters: FilterItem[];
}

export interface Patient { id: number; code: string; genome: number; userName: string; }
export interface Keyword { id: number; keyword: string; }
export interface Gene { id: number; geneNumber: number; geneName: string; }   // black/white list

export interface GeneRecord { source: string; target: string; distance: string; pvalue: string; medianRatio: string; }
```

---

## 8. Descargas de ficheros

`GET /api/upload_exome/download/{id}` y `GET /api/filter_exome/download/{id}` (con token) ✅:
```
Content-Type: application/force-download
Content-disposition: attachment;fileName=Admin Pruebaprueba-migracion
```
- Con token **no se puede usar un `<a href>` directo**: hay que pedirlo por HTTP con `responseType: 'blob'`
  y crear el enlace con `URL.createObjectURL`.
- ⚠ **El front no puede leer `Content-Disposition`**: el back no la expone por CORS (`Access-Control-Expose-Headers`),
  y ademas **el nombre no trae `.xlsx`**. → El front tiene que **poner el nombre** el mismo, p. ej.
  `${fileName}.xlsx` sacado del listado, con el tipo
  `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`.
- Si el proceso no ha terminado → 404 con el texto `UPLOADEXOME NOT FINISH ERROR` / `FILTEREXOME NOT FINISH ERROR`.
  Con `responseType: 'blob'`, el cuerpo de error tambien llega como `Blob`: para mostrarlo, `await blob.text()`.

Ejemplo (Angular):
```ts
this.http.get(`${api}/api/filter_exome/download/${f.id}`, { responseType: 'blob' })
  .subscribe(blob => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `${f.fileName}.xlsx`; a.click();
    URL.revokeObjectURL(url);
  });
```

---

## 9. Temas abiertos en el backend (se pueden cambiar si el front lo necesita)

Pendientes de decidir, **no estan hechos**:
1. **Rutas del front en los correos fijas en el codigo** (`frontend.message.base.url` / `frontend.pass.base.url`):
   pasarlas a una variable de entorno (p. ej. `FRONTEND_URL`) para que en local apunten a `localhost:4200`.
2. **Exponer `Content-Disposition`** por CORS y añadir `.xlsx` al nombre del fichero descargado.
3. **Barra final en las rutas**: se puede hacer que el back vuelva a aceptarla. Lo recomendable es corregirla en el front.
4. **`GET /main/getUser/{id}` es publico**: cualquiera puede consultar los datos (nombre, email, roles) de un
   usuario por id, sin token. Recomendado: protegerlo. Comprobar antes si el front lo usa sin estar logueado.
5. **Perfil de usuario normal**: `getUserByUserName` / `updateUserData` estan bajo `/admin` (403 para `ROLE_USER`).
6. **Email repetido con HTTP 200** y errores en texto plano con 302/404/500 para todo: si el front nuevo prefiere
   errores JSON uniformes (p. ej. `{code, message}` con 409 para "ya existe"), se cambia en el back, pero entonces
   hay que hacerlo **a la vez en el front**.
7. **`newPassword` viaja en la URL** (`/register/reset?...&newPassword=`): queda en los logs del servidor.
   Mejor moverlo al cuerpo de la peticion (cambio coordinado con el front).
8. **Contrato de la API generado automaticamente:** desde `/v3/api-docs` se pueden generar modelos/servicios
   TypeScript (p. ej. `openapi-generator` u `ng-openapi-gen`). Aviso: muchos endpoints devuelven
   `ResponseEntity<?>` o `Map`, asi que el esquema sale generico; los tipos de la seccion 7 son mas precisos.

---

## 10. Checklist para conectar el front migrado

- [ ] `environment.ts` → `apiUrl = 'http://localhost:9090'`; `environment.prod.ts` → URL real del back (confirmar context path).
- [ ] Ninguna URL de la API termina en `/`.
- [ ] Interceptor que añade `Authorization: Bearer <token>` a todas las peticiones menos login y registro.
- [ ] Interceptor de errores: 401 → logout + login; 403 → aviso; errores en texto plano → `error.error`.
- [ ] Tras desplegar el back nuevo, los usuarios tienen que volver a iniciar sesion (los tokens viejos no valen).
- [ ] Rutas `/message?token=` (activacion) y `/reset-password?token=` (reseteo) en el router del front.
- [ ] Registro: detectar el error de email repetido mirando el cuerpo (llega con 200).
- [ ] Activar y resetear mandan los parametros **en la query**, no en el cuerpo.
- [ ] Subida: `FormData` con el campo `file`, solo `.xlsx` < 41 MB, y polling del `status` (1→2→3; 4 = error).
- [ ] Filtrado: `controls/patients/parents/filters` siempre presentes; `priority` numerico; polling (4 = terminado, 3 = error).
- [ ] Descargas con `responseType: 'blob'` y nombre `${fileName}.xlsx` puesto por el front.
- [ ] Listados: leer la clave correcta de cada endpoint (`uploadexome`, `filterexome`, `patients`, ...) y `total`.
- [ ] Menu de admin segun `roles` del JWT.
- [ ] Probarlo todo con Swagger abierto al lado: `http://localhost:9090/swagger-ui.html`.

### Arrancar el backend en local
- MariaDB de XAMPP arrancada (BD `exome`, usuario `root` sin contraseña).
- Variables de entorno: `JWT_SECRET` (minimo 32 caracteres, obligatoria) y, para enviar correos,
  `MAIL_USERNAME` / `MAIL_PASSWORD`. Ya estan en la run configuration de IntelliJ del back.
- Usuarios de prueba: `admin@prueba.local` (admin) y `user@prueba.local` (usuario), los dos con `Prueba123!`.
