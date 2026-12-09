# Plan de migración de Exome-Web: Angular 14 → Angular 22

> Documento de referencia (el **qué** y el **cómo**). El estado de cada paso se registra en
> [PROGRESO.md](PROGRESO.md), que es el fichero que hay que leer primero al retomar el trabajo.
>
> Análisis realizado el 07/12/2026 sobre `master` @ `0eae623` (con cambios sin commitear en
> `home-sidebar.service.ts` y `deploy/exome-web.war`).
> Guía del backend migrado: [FRONTEND_INTEGRACION.md](../../FRONTEND_INTEGRACION.md).

---

## 1. Resumen ejecutivo

| | Hoy | Objetivo |
|---|---|---|
| Angular | 14.2.12 (CLI 14.0.7) | **22.x** (último estable en npm a 07/12/2026: 22.3.2) |
| TypeScript | 4.7.4 | 6.0.x |
| Builder | webpack (`browser`) | esbuild (`application`) |
| Node | 26.14 instalado (en `C:\Program Files\nodejs`, **no está en el PATH**) | 26.x vale para todo el camino; Node 22.22.3+ también |
| Backend | Spring Boot viejo en `:8080/exome-Service` | Spring Boot 3.5 migrado en `:9090` (local) |

**Estrategia:** subir **una versión mayor cada vez** (14→15→…→22) con `ng update`, porque Angular solo
garantiza migraciones automáticas entre mayores consecutivas. Antes de subir:
1. Preparar el entorno y una red de seguridad (build + tests verdes + checklist manual).
2. Quitar o sustituir las dependencias que bloquearían el camino.
3. Adaptar el front al backend migrado **aún en Angular 14**, para tener una versión funcional contra el back
   nuevo con la que comparar después de cada salto.

Cada paso termina en un commit (y cada versión mayor en un tag), así que se puede parar y retomar en cualquier punto.

---

## 2. Análisis del repositorio

### 2.1 Estructura

```
src/app
├── app.module.ts / app-routing.module.ts   (raíz: register, message, pass-request, reset-password, 404)
├── security/        LoginModule (lazy en /login) + AuthGuard
├── app-home/        Layout (header + sidebar con MatSidenav) (lazy en /app, protegido)
│   ├── dashboard/   GraphicComponent (pantalla casi vacía: solo filtro de fechas)   (/app/dashboard)
│   └── administration/  (lazy en /app/admin) 9 pantallas:
│        employees (usuarios), white, black, keywords, uploads, filters,
│        generated (filtros realizados), confront (oculta en el menú), uguide
├── commons/         paginator, server-error, press-key-action, load-image
├── services/        admin-users (363 líneas, TODA la API), login, register, message, sidebar, prefs,
│                    confirmation-modal, interceptors/authorization
├── models/          interfaces a mano (ids como string, status como string)
└── ngb/             AppNgbModule (re-exporta módulos de ng-bootstrap)
```

- ~60 ficheros TS de aplicación (~5.100 líneas) + ~1.800 líneas de HTML. Proyecto pequeño: la migración es asumible.
- Todo con **NgModules** (sin standalone), formularios reactivos y template-driven mezclados,
  suscripciones manuales con `unsubscribe` en `ngOnDestroy`, `subscribe(next, error)` con callbacks
  separados (37 sitios; deprecado en RxJS 7 pero funciona).
- Black list y White list son copias casi idénticas (candidato a refactor, **no** necesario para migrar).

### 2.2 Dependencias y su futuro

| Paquete | Versión | Uso real | Problema | Acción |
|---|---|---|---|---|
| `@angular/*` | 14.2.12 | todo | — | subir mayor a mayor |
| `@angular/material` + `cdk` | 14.2.7 | **solo `MatSidenav`** en el layout | migración MDC en v15 (sidenav no afectado) | subir en paralelo a Angular; opcional sustituir por offcanvas de Bootstrap en fase 4 |
| `@ng-bootstrap/ng-bootstrap` | 13.1.1 | modal, tooltip, dropdown, collapse, typeahead | ligado a cada versión de Angular | ver tabla 2.4 |
| `@fortawesome/angular-fontawesome` | 0.11.1 | iconos en todas las pantallas | ligado a cada versión de Angular | ver tabla 2.4 |
| `angular-notifier` | 12.0.0 | notificaciones (solo vía `MessageService`) | **última versión (14.0.0) solo soporta Angular 16**; abandonada | **sustituir en F1** por toasts de ng-bootstrap detrás del mismo `MessageService` |
| `@auth0/angular-jwt` | 5.1.2 | solo `decodeToken` | `JwtModule.tokenGetter` no se usa (el interceptor es propio) | **sustituir en F1** por `jwt-decode` (o decodificación propia) |
| `angular2-draggable` | 2.3.2 | **no se usa** | — | **eliminar en F1** |
| `ng2-file-upload` | 3.0.0 | `FileUploadModule` importado pero **no se usa** en plantillas | — | **eliminar en F1** |
| `xlsx` | 0.18.5 | pantalla *Confront genes* (oculta) | versión de npm con vulnerabilidades conocidas; SheetJS ya no publica en npm | **eliminar en F1.5** junto con la pantalla (decidido 07/12/2026) |
| `file-saver` | 2.0.5 | descargas | CommonJS (warning de build) | sustituir por `URL.createObjectURL` en F2 (lo recomienda el doc del back) |
| `bootstrap` (CSS + JS) | 5.2.3 | estilos; `bootstrap.Tooltip` en Confront | — | subir a 5.3.x cuando convenga |
| `npm`, `i`, `gulp`, `gulp-hub`, `gulp-zip` | — | `npm` e `i` **no deben ser dependencias**; gulp solo generaba el WAR | — | eliminar `npm`/`i` (F1.1); eliminar gulp (F1.2b: el front ya no se despliega como WAR) |
| `rxjs` | 7.5.7 | — | — | 7.8.x (compatible hasta Angular 22) |
| `zone.js` | 0.11.8 | — | — | subir con cada mayor (`ng update` lo hace) |
| `karma` + `jasmine` | 6.3 / 4.1 | 44 specs | — | mantener durante la migración; Vitest opcional en fase 4 |

### 2.3 Estado de partida verificado (07/12/2026)

| Comprobación | Resultado |
|---|---|
| `ng build` en la carpeta actual | ❌ **Falla**: webpack rechaza rutas con `!` (`C:\!!!!Rafa\...`: "contains exclamation mark (!) which is not allowed because it's reserved for loader syntax"). Con `subst` tampoco funciona. |
| `ng build` (dev) en una copia sin `!` en la ruta | ✅ OK con Node 26.14 (warning CommonJS de `file-saver`) |
| `ng build --configuration production` en esa copia | ✅ OK con warning de budget: inicial 776 kB > 500 kB |
| `ng test` (ChromeHeadless) | ❌ 44 specs, **~29 fallan**: specs autogenerados sin providers (`HttpClient`, `NotifierService`, `FormBuilder`, `ActivatedRoute`) |
| Node/npm en el PATH | ❌ No están en el PATH; Node 26.14 está en `C:\Program Files\nodejs` |
| Remoto git | ⚠ **No hay remoto configurado** (`git remote -v` vacío). Solo existe la rama `master` local. |

### 2.4 Matriz de versiones por salto (sacada de los `peerDependencies` de npm)

| Paso | Angular / Material / CDK | TypeScript | ng-bootstrap | angular-fontawesome | Node admitido |
|---|---|---|---|---|---|
| actual | 14 | 4.7 | 13 | 0.11 | — |
| U15 | 15 | ≥4.8 <5.0 | 14 | 0.12 | ^14.20 \|\| ^16.13 \|\| ≥18.10 |
| U16 | 16 | ≥4.9.3 <5.2 | 15 | 0.13 | ^16.14 \|\| ≥18.10 |
| U17 | 17 | ≥5.2 <5.5 | 16 | 0.14 | ^18.13 \|\| ≥20.9 |
| U18 | 18 | ≥5.4 <5.6 | 17 | 0.15 | ^18.19.1 \|\| ^20.11.1 \|\| ≥22 |
| U19 | 19 | ≥5.5 <5.9 | 18 | 1.x | ^18.19.1 \|\| ^20.11.1 \|\| ≥22 |
| U20 | 20 | ≥5.8 <6.0 | 19 | 2.x / 3.x | ^20.19 \|\| ^22.12 \|\| ≥24 |
| U21 | 21 | ≥5.9 <6.1 | 20 | 4.x | ^20.19 \|\| ^22.12 \|\| ≥24 |
| U22 | 22 | ≥6.0 <6.1 | 21 (pide también `@angular/localize` y `@popperjs/core`) | 5.x | ^22.22.3 \|\| ^24.15 \|\| ≥26 |

Node 26 (el instalado) y Node 22.22.3+ cumplen los rangos de todos los pasos. Si alguna versión intermedia de
la CLI diera problemas con Node 26, la alternativa es instalar Node 22 LTS (por ejemplo con nvm-windows).

### 2.5 Puntos del código afectados por la migración de Angular

| Punto | Dónde | Cuándo afecta | Solución |
|---|---|---|---|
| `entryComponents` | `app.module.ts`, `administration.module.ts`, `commons.module.ts` | deprecado desde v13 | quitar en F1 |
| API privada del router `route['_routerState'].url` | `security/auth-guard.service.ts:26` | puede romperse en cualquier versión | usar `state.url` (segundo parámetro de `canActivate`) en F1 |
| Guard de clase `implements CanActivate` | `auth-guard.service.ts` | deprecado en v15.2+ | pasar a guard funcional (`CanActivateFn`) en U16 o fase 4 |
| `HttpClientModule` + `HTTP_INTERCEPTORS` | `app.module.ts`, `interceptors.barrel.ts` | deprecado en v18 | `ng update` v18 lo migra a `provideHttpClient(withInterceptorsFromDi())`; luego interceptor funcional (fase 4) |
| `polyfills.ts` y `test.ts` | `src/` | v15 los simplifica (polyfills en `angular.json`) | `ng update` v15 |
| Componentes no standalone | todos | v19 cambia el valor por defecto a `standalone: true` | `ng update` v19 añade `standalone: false`; migración a standalone opcional en fase 4 |
| Builder `browser` (webpack) | `angular.json` | v18 ofrece migrar a `application` (esbuild) | aceptar la migración en U18; la carpeta de salida pasa a `dist/exome-web/browser` (es la que se copia al servidor) |
| `NotifierModule.withConfig` repetido en 3 módulos con `autoHide` distintos (30 s / 1,5 s) | `app.module`, `app-home.module`, `security.module` | comportamiento incoherente | desaparece al sustituir angular-notifier en F1 |
| `onclick="document.getElementById('fileExome').click()"` en plantilla | `upload-list.component.html:70` | funciona, pero fuera de Angular | usar referencia de plantilla `#fileInput` (F2) |
| `strict` desactivado en `tsconfig.json` (pero `strictTemplates: true`) | — | — | mantener así durante la migración; activar strict es fase 4 |

---

## 3. Cambios necesarios por el backend migrado

Contrastados con [FRONTEND_INTEGRACION.md](../../FRONTEND_INTEGRACION.md). Se hacen en la **fase F2**, aún en Angular 14.

| # | Tema | Estado actual en el front | Cambio |
|---|---|---|---|
| B1 | URL base | `environment.ts`: `http://localhost:8080/exome-Service`; prod: `http://185.49.184.146:8080/exome-Service` | local `http://localhost:9090` (sin context path); prod **no cambia**: `http://185.49.184.146:8080/exome-Service` (confirmado por el back, Q1) |
| B2 | ~~Plantilla gulp del entorno~~ | Resuelto en F1.2b: gulp eliminado; `environment.prod.ts` es la única fuente | reducir el entorno a `apiUrl` y montar las rutas en los servicios |
| B3 | Barras finales | Las URLs con `/` final (`getUser/`, `black_list/`, `/preupdate/`, `/download/`…) siempre se concatenan con un id, así que hoy no hay barras finales | conservarlo; al refactorizar URLs, ninguna debe terminar en `/` |
| B4 | Token de 24 h | Ya hay interceptor que ante 401 hace logout y lleva a `/login`. `isAuthenticated()` solo mira si existe el token, no `exp` | comprobar `exp` en `isAuthenticated()` / guard y borrar el token caducado |
| B5 | Tokens viejos | Se resuelve con B4 | — |
| B6 | 403 | No se trata | interceptor: mensaje "no tienes permiso" |
| B7 | Errores en texto plano (incluidos 302) | Unas pantallas muestran `error.error` (ok) y otras leen `err.error.message` (activación, reset) → mensaje genérico | helper común: si `error.error` es string, mostrarlo; si es Blob, `await blob.text()` |
| B8 | Registro: email repetido con HTTP 200 | `register.component.ts` ya mira `response.code != 404` | dejarlo; usar el tipo `EmailInUseError` |
| B9 | Activar y reset por query | `register.service.ts` ya manda los parámetros en la query | OK |
| B10 | Rutas de los correos | El router ya tiene `/message` y `/reset-password` | **no renombrarlas** (las pide el back); en prod la base es `/exome-web` |
| B11 | Subida: solo `.xlsx` < 41 MB | `accept=".xlsx,.xls,.csv"`, sin límite de tamaño | `accept=".xlsx"` + validar tamaño antes de enviar |
| B12 | Subida y filtrado en segundo plano | No hay polling: el usuario refresca a mano | polling del listado mientras haya elementos con estado 1/2 (subida) o 1/2 (filtro), y parar al salir de la pantalla |
| B13 | Descargas | `file-saver` con `type: 'application/xlsx'` (MIME incorrecto); los errores de la descarga llegan como Blob y no se leen | MIME `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`, nombre `${fileName}.xlsx` puesto por el front, leer el error con `blob.text()` |
| B14 | Filtros: umbrales | El POST de `filter_exome` envía `depth_1`, `var_depth_1`, `var_depth_2`, `depth_2` dentro de algunos filtros, como string (inputs de texto). Los valores por defecto del formulario coinciden con los del back. | **El back los usa (Q2) → mantener la pantalla.** Ver detalle debajo. |
| B15 | Menú admin según rol | El menú *Users* sí depende de `ROLE_ADMIN`, pero la ruta `/app/admin/employees` no tiene guard de rol | añadir guard de rol (un `ROLE_USER` recibiría 403) |
| B16 | `GET /main/getUser/{id}` | Lo usa `employee-edit` (solo admin). El back propone protegerlo | **sin cambios** (Q3: el back lo deja tal cual) |
| B17 | Modelos | Ids y `status` como `string`; el servicio reescribe `status` numérico a texto | usar los tipos de la sección 7 del doc del back; mapear el estado a texto en la vista, no en el modelo |
| B18 | Swagger viejo | No se usa | — |

**Detalle de B14 (respuesta del back, 07/12/2026).** Los campos van en el mismo objeto del filtro, junto a
`name`, `checked` y `priority`. Se aceptan como número o como string numérico, y los enteros se truncan. Si falta
un campo o no es un número, **se usa el valor por defecto sin avisar**.

| Filtro | Campo | Tipo | Por defecto | Regla en el back |
|---|---|---|---|---|
| `high-var-depth-control` | `depth_1` | entero | 7 | se quita la variante si algún control cumple (var_depth == 1 y depth >= `depth_1`) o (var_depth >= `var_depth_2` y depth >= `depth_2`) |
| | `var_depth_2` | decimal | 0.9 | |
| | `depth_2` | entero | 20 | |
| `heterozigote-simple` | `var_depth_1` | decimal | 0.3 | heterocigoto si `var_depth_1` <= var_depth <= `var_depth_2` y depth >= `depth_1` |
| | `var_depth_2` | decimal | 0.7 | |
| | `depth_1` | entero | 20 | |
| `heterozigote-comp` | `var_depth_1` / `var_depth_2` / `depth_1` | decimal / decimal / entero | 0.2 / 0.9 / 7 | igual que `heterozigote-simple` |

Consecuencias para el front (paso F2.6):
- Validar los umbrales en el formulario (numérico, decimales con punto, enteros sin decimales) y enviarlos como número.
  Hoy, si el usuario escribe `0,9` o deja el campo vacío, el back usa el valor por defecto en silencio.
- Los textos de la pantalla dicen `Depth>`, pero el back compara con `>=`: corregir el texto a `Depth ≥`.
- Los valores quedan guardados en `params` del filtro realizado; se pueden mostrar en *Filter Performed* con `JSON.parse(params)` (opcional).

Temas abiertos del backend (sección 9 de su doc): **el back no va a cambiar nada de momento** (respuesta Q4,
07/12/2026). El front se adapta al contrato actual: errores en texto plano, email repetido con HTTP 200, nombre de
descarga puesto por el front, `newPassword` en la query. `GET /main/getUser/{id}` se queda igual (Q3) y
`POST /api/confront_genes` sigue existiendo en el back aunque el front deja de usarlo (Q5).
Si más adelante el back cambia algo, el front se adapta **en el mismo paso** (anotarlo en PROGRESO.md).

---

## 4. Plan por fases

Convenciones:
- **ID de paso** (`F0.1`, `U15`…): es la clave que se usa en PROGRESO.md y en los mensajes de commit
  (`[F1.3] Sustituir angular-notifier por toasts ng-bootstrap`).
- **Criterios de "hecho"** comunes (`DoD`), salvo que el paso diga otra cosa:
  1. `ng build` (dev) y `ng build --configuration production` sin errores.
  2. `ng test --watch=false --browsers=ChromeHeadless` en verde (a partir de F0.6).
  3. Smoke test manual de la sección 6 contra el back local (a partir de F2; en los saltos de versión, como mínimo los puntos marcados ★).
  4. Commit en la rama de migración y PROGRESO.md actualizado (estado, commit, notas).
- Si un paso se complica, se registra como 🔄 o ⛔ con el motivo en la bitácora antes de parar.

### Fase F0 — Preparación (sin cambiar comportamiento)

| ID | Paso | Detalle |
|---|---|---|
| F0.1 | Mover el proyecto a una ruta sin `!` | Ej.: `C:\Rafa\proyectos\Exome-Web`. Es **obligatorio**: webpack (builds hasta U17 y karma) no acepta `!`. Mover la carpeta entera (con `.git`); después borrar `.angular/cache`. |
| F0.2 | Node en el PATH | Añadir `C:\Program Files\nodejs` al PATH (o instalar nvm-windows). Comprobar `node -v` y `npm -v` en una terminal nueva. |
| F0.3 | Guardar los cambios pendientes | Revisar y commitear (o descartar) los cambios actuales en `master`: `home-sidebar.service.ts` (oculta *Confront Genes* del menú) y `deploy/exome-web.war`. |
| F0.4 | Copia de seguridad del repo | No hay remoto: crear uno (GitHub/GitLab/Azure) y hacer push de `master`, o como mínimo un `git bundle create ../exome-web-backup.bundle --all`. |
| F0.5 | Rama y tag de partida | `git tag pre-migracion-ng14` en `master`; `git switch -c migracion/angular-22`. Todo el trabajo va en esa rama. |
| F0.6 | Tests en verde | Arreglar los ~29 specs rotos añadiendo providers (`HttpClientTestingModule`, `RouterTestingModule`, `ReactiveFormsModule`, `NgbActiveModal`, un *stub* de `NotifierService`…). Son tests "should create": sirven de detector de roturas en cada salto. Si alguno no merece la pena, borrarlo y anotarlo. |
| F0.7 | Línea base | Anotar en PROGRESO.md: tamaño de los bundles de prod, nº de tests, warnings. ~~Capturas de pantalla~~: descartadas el 09/12/2026; se aceptan cambios visuales menores, la funcionalidad se verifica con el smoke test (§6). |
| F0.8 | Arrancar el back local | Según la sección "Arrancar el backend en local" del doc del back (MariaDB XAMPP, `JWT_SECRET`, usuarios `admin@prueba.local` / `user@prueba.local`). Comprobar `GET http://localhost:9090/home`. |

### Fase F1 — Limpieza previa en Angular 14 (reducir riesgo)

| ID | Paso | Detalle |
|---|---|---|
| F1.1 | Quitar dependencias sin uso | `npm uninstall angular2-draggable ng2-file-upload npm i`; quitar `FileUploadModule` de `commons.module.ts`. |
| F1.2 | Ordenar `package.json` | `gulp`, `gulp-hub`, `gulp-zip` a `devDependencies`. Fijar versiones exactas de lo que se toca. |
| F1.2b | Eliminar gulp y el WAR | El back (09/12/2026) despliega el front con nginx como estáticos en `/var/www/exome-web/` (ver `FRONTEND_INTEGRACION.md` §1). Borrar `gulpfile.js/` (WAR, `web.xml`, plantilla de entorno) y `deploy/`; `npm uninstall gulp gulp-hub gulp-zip`; script `build-prod-tomcat-dev` → `build:prod` = `ng build --configuration production --base-href /exome-web/`. |
| F1.3 | Sustituir `angular-notifier` | Implementar el aviso con `NgbToast` (ng-bootstrap, ya instalado) o con un componente propio, **manteniendo la API de `MessageService`** (`correctOperation`, `wrongOperation`, `generalMessage`) para no tocar las pantallas. Quitar `NotifierModule.withConfig` de los 3 módulos, `<notifier-container>` de `app.component.html` y los estilos de `angular.json`. |
| F1.4 | Sustituir `@auth0/angular-jwt` | Usar `jwt-decode` (o una función propia de 10 líneas con `atob`) en `LoginService`. Quitar `JwtModule.forRoot` de `app.module.ts`. |
| F1.5 | Eliminar *Confront genes* (**decidido**) | Borrar la carpeta `administration/admin-confront-confront-genes/`; quitarla de `administration.module.ts` y la ruta `confront` de `administration-routing.module.ts`; quitar la entrada comentada del menú en `home-sidebar.service.ts`; quitar `getConfrontedGenes()` de `admin-users.service.ts`; quitar `getConfrontGenesList` de `environment.ts` y `environment.prod.ts`; borrar los modelos `Request.model.ts`, `genesConfrontResponse.model.ts` y `page.ts` (y `page.spec.ts`) tras comprobar con grep que nada más los usa; `npm uninstall xlsx`. Comprobar que nada más importa `bootstrap` (JS). |
| F1.6 | Quitar `entryComponents` | En los 3 módulos. |
| F1.7 | Arreglar el `AuthGuard` | Usar `state.url` en lugar de `route['_routerState'].url`. |
| F1.8 | Subir dentro de la 14 | `ng update @angular/core@14 @angular/cli@14` (14.3.x / CLI 14.2.x) para empezar U15 desde la última 14. |

### Fase F2 — Adaptación al backend migrado (aún en Angular 14)

| ID | Paso | Detalle (ver sección 3) |
|---|---|---|
| F2.1 | Entorno y URLs | B1 + B2 + B3: `environment.apiUrl`, rutas montadas en los servicios (o un `api-urls.ts`). Prod sigue en `http://185.49.184.146:8080/exome-Service`. |
| F2.2 | Sesión | B4 + B5: comprobar `exp` en `isAuthenticated()`; cerrar sesión con token caducado. |
| F2.3 | Interceptor de errores | B6 + B7: 401 (ya existe), 403, helper de mensaje para texto plano / Blob. Aplicarlo en activación, reset y descargas. |
| F2.4 | Guard de rol | B15: `/app/admin/employees` solo para `ROLE_ADMIN`. |
| F2.5 | Subida de exomas | B11 + polling (B12) + quitar `onclick` inline. |
| F2.6 | Filtros | B12 (polling en *Filter Performed*) + B14: validación numérica de umbrales, envío como número, texto `Depth ≥`. |
| F2.7 | Descargas | B13: quitar `file-saver`, MIME y nombre correctos, error legible. |
| F2.8 | Modelos tipados | B17: tipos de la sección 7 del doc del back (`UploadExome`, `FilterExome`, `Patient`…). |
| F2.9 | Validación completa | Smoke test completo (sección 6) contra el back local. **Tag `mig-ng14-backend-ok`.** Opcional: desplegar esta versión en el servidor si el back nuevo ya está en producción. |

### Fase U — Saltos de versión (uno por paso)

Procedimiento **igual para cada salto** `UNN` (NN = versión destino):

1. Árbol limpio (`git status` vacío) y PROGRESO.md con el paso marcado 🔄.
2. Leer la guía oficial: `https://angular.dev/update-guide?v=<NN-1>.0-<NN>.0&l=2` (nivel medio).
3. `npx ng update @angular/core@NN @angular/cli@NN` → commit "[UNN] ng update core/cli".
4. `npx ng update @angular/material@NN` (arrastra `cdk`) → commit.
5. Subir ng-bootstrap y fontawesome a la versión de la tabla 2.4: `npm i @ng-bootstrap/ng-bootstrap@X @fortawesome/angular-fontawesome@Y` → commit.
6. Corregir errores de compilación y de tests.
7. DoD (build dev + prod, tests, smoke ★) → commit final, **tag `mig-ngNN`**, PROGRESO.md ✅.

Si `ng update` se queja de peer dependencies de terceros, **no** usar `--force` a ciegas: primero subir la librería
que bloquea, y solo si no hay otra salida `--force`, anotándolo en la bitácora.

| ID | Salto | Puntos específicos a vigilar |
|---|---|---|
| U15 | 14 → 15 | `ng update` elimina `polyfills.ts`/`test.ts` y mueve los polyfills a `angular.json`. Material 15 = MDC: `MatSidenav` no cambia; si `ng update` propone componentes *legacy*, no hacen falta. ngb 14 / fa 0.12. TS 4.8–4.9. |
| U16 | 15 → 16 | TS 4.9.3–5.1. Guards de clase deprecados (siguen funcionando); se pueden pasar a funcionales aquí. `@angular/platform-browser-dynamic` sigue igual. ngb 15 / fa 0.13. |
| U17 | 16 → 17 | TS 5.2–5.4. Nuevo control flow (`@if`, `@for`): migración **opcional** con `ng g @angular/core:control-flow` (mejor dejarla para la fase 4 para no mezclar cambios). ngb 16 / fa 0.14. |
| U18 | 17 → 18 | `ng update` cambia `HttpClientModule` por `provideHttpClient(withInterceptorsFromDi())`. Ofrece la migración `use-application-builder` (esbuild): **aceptarla**. La salida pasa a `dist/exome-web/browser/` (comprobar `index.html` y `<base href="/exome-web/">`). ngb 17 / fa 0.15. TS 5.4–5.5. |
| U19 | 18 → 19 | `ng update` añade `standalone: false` a todos los componentes/directivas/pipes declarados en módulos. TS 5.5–5.8. ngb 18 / fa 1.x. |
| U20 | 19 → 20 | Node ≥20.19 (cumple). TS 5.8–5.9. Revisar deprecaciones que avise `ng update` (p. ej. `platform-browser-dynamic`, directivas estructurales antiguas). ngb 19 / fa 2.x o 3.x. |
| U21 | 20 → 21 | TS 5.9–6.0. Las apps nuevas son *zoneless* por defecto; **esta app sigue con zone.js** (no cambiar en este paso). ngb 20 / fa 4.x. Revisar estado de Karma (seguir con él si funciona). |
| U22 | 21 → 22 | Node ^22.22.3 \|\| ^24.15 \|\| ≥26. TS 6.0. ngb 21 pide `@angular/localize` y `@popperjs/core` como peers. fa 5.x. zone.js 0.15/0.16. **Tag `mig-ng22`.** |

### Fase F3 — Cierre y despliegue

| ID | Paso | Detalle |
|---|---|---|
| F3.1 | Build de producción | `npm run build:prod`; comprobar `<base href="/exome-web/">` y la URL del back en el bundle. Se despliega copiando el contenido de `dist/exome-web/browser/` a `/var/www/exome-web/` (nginx). |
| F3.2 | Prueba en el servidor (nginx) | Smoke test completo contra el back. Comprobar enlaces directos y recarga: `/exome-web/message?token=x` y `/exome-web/reset-password?token=x` en pestaña nueva cargan el front (no 404). |
| F3.3 | Merge | PR/merge de `migracion/angular-22` a `master` (o `main`). Tag `v2.0.0-angular22`. |
| F3.4 | Documentación | Actualizar `README.md` (versión de Node/Angular, comandos, cómo arrancar contra el back). |

### Fase F4 — Modernización (opcional, después de U22; cada punto es independiente)

Ordenado de más a menos rentable:
1. `ng g @angular/core:control-flow` (sintaxis `@if`/`@for`).
2. `ng g @angular/core:standalone` (componentes standalone, sin NgModules) y `bootstrapApplication`.
3. Interceptores y guards funcionales (`HttpInterceptorFn`, `CanActivateFn`), `inject()`.
4. Partir `AdminUsersService` por dominio (usuarios, listas, exomas, filtros) y unificar black/white list.
5. Lista paginada genérica (las 6 pantallas de listado repiten paginación y cálculo de `totalPages`).
6. `takeUntilDestroyed()` en lugar de las suscripciones manuales; signals en estado local.
7. Activar `strict` en `tsconfig.json` progresivamente.
8. Sustituir `MatSidenav` por el offcanvas de Bootstrap y quitar Angular Material (si no se usa nada más).
9. Tests: migrar de Karma a Vitest (el *runner* por defecto en las versiones recientes) y añadir tests de servicios con `HttpTestingController`.
10. Generar el cliente de la API desde `/v3/api-docs` (con la advertencia del doc del back sobre tipos genéricos).

---

## 5. Riesgos

| Riesgo | Prob. | Impacto | Mitigación |
|---|---|---|---|
| Ruta con `!` | segura | bloquea builds | F0.1 |
| Sin remoto git | — | pérdida de trabajo | F0.4 |
| Librería de terceros sin versión compatible | media | bloquea un salto | F1 elimina las conocidas; si aparece otra, sustituirla antes del salto |
| Umbrales de filtros mal escritos (coma decimal, vacío) → el back usa el valor por defecto sin avisar | media | resultados distintos a lo que el usuario cree | validación numérica en F2.6 |
| Cambio de builder (U18) cambia la carpeta de salida | baja | despliegue | comprobar `dist/exome-web/browser/index.html` y `base href` en U18 |
| Pocos tests reales | alta | roturas silenciosas | smoke test manual en cada salto + F0.6 |
| Cambios de estilos (Bootstrap/Material) | baja | visual | revisar pantallas en el smoke test |

---

## 6. Smoke test manual

Contra el back local (`http://localhost:9090`) con `admin@prueba.local` y `user@prueba.local` (`Prueba123!`).
★ = mínimo obligatorio tras cada salto de versión.

1. ★ Login admin correcto → dashboard. Login con contraseña mala → "Contraseña incorrecta". Email inexistente → "El usuario no existe".
2. ★ Logout. Acceder a `/app/dashboard` sin sesión → redirige a `/login?redirect=…` y tras el login vuelve.
3. Token caducado/manipulado en `localStorage` (`usertoken`) → al navegar, vuelve al login.
4. ★ Menú lateral: admin ve *Users*; `user@prueba.local` no lo ve y no puede entrar por URL.
5. ★ Users: listar, paginar, filtrar, crear, editar (rol), borrar.
6. ★ Black list / White list / Keywords: listar, crear, editar, borrar; crear duplicado → mensaje `... EXIST ERROR`.
7. ★ Uploads: subir `.xlsx` (genoma 37), ver estados 1→2→3, descargar el fichero; subir un fichero no `.xlsx` → error.
8. ★ Filters: elegir pacientes (genoma 37/38, "Only mine/All"), marcar filtros, enviar; título repetido → error.
9. ★ Filter Performed: estados 1→2→4, descargar `.xlsx`; error al descargar uno sin terminar.
10. Register → mensaje; email repetido → `backendMessage`. Enlace `/message?token=…` activa la cuenta.
11. `/pass-request` → correo; `/reset-password?token=…` cambia la contraseña.
12. User Guide se muestra. 404 en una ruta inexistente.
13. `/app/admin/confront` ya no existe (pantalla eliminada en F1.5).
14. Filters con umbrales cambiados (p. ej. `depth_1 = 10`): el valor aparece en `params` del filtro realizado. Un umbral no numérico no deja enviar.

---

## 7. Cómo trabajar con este plan (también en sesiones con Claude)

1. Al empezar una sesión: leer **PROGRESO.md** → sección "Estado actual" → siguiente paso.
2. Comprobar que el repo coincide con lo registrado: `git status`, `git log --oneline -5`, rama actual.
3. Marcar el paso como 🔄 en PROGRESO.md **antes** de empezar.
4. Al terminar: DoD, commit con el ID del paso, actualizar PROGRESO.md (✅, fecha, hash del commit, notas) y añadir una línea a la bitácora.
5. Si se corta la sesión con un paso 🔄: `git status` y `git diff` dicen qué quedó a medias; o se termina, o se descarta con `git restore .` y se repite el paso.
6. Cualquier desviación del plan (paso omitido, decisión nueva, cambio del backend) se anota en la sección "Decisiones" de PROGRESO.md.
