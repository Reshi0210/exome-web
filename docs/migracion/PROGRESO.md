# Progreso de la migración Angular 14 → 22

> **Leer esto primero al retomar.** El detalle de cada paso está en [PLAN_MIGRACION.md](PLAN_MIGRACION.md).
> Actualizar este fichero **al empezar** un paso (🔄) y **al terminarlo** (✅ + commit), y añadir una línea a la bitácora.

Leyenda: ⬜ pendiente · 🔄 en curso · ✅ hecho · ⏭ omitido (explicar por qué) · ⛔ bloqueado (explicar por qué)

---

## Estado actual

| | |
|---|---|
| Fase / paso actual | **Prueba manual (F2.9) y F3** — saltos de versión terminados |
| Siguiente paso | Prueba manual completa (PLAN §6) en Angular 22; después F3.1 |
| Rama de trabajo | `migracion/angular-22` |
| Versión de Angular en la rama | **22.3.3** |
| Último tag de migración | `mig-ng22` (7a564d9) |
| Ruta del proyecto | `C:\Exome-Web` |
| Bloqueos abiertos | Ninguno |

---

## Pasos

### F0 — Preparación
| ID | Paso | Estado | Fecha | Commit | Notas |
|---|---|---|---|---|---|
| F0.1 | Mover el proyecto a una ruta sin `!` | ✅ | 07/12/2026 | — | Movido a `C:\Exome-Web` (sin commit: es la carpeta) |
| F0.2 | Node en el PATH | ✅ | 07/12/2026 | — | Ya estaba en el PATH del sistema (node 26.14.0, npm 11.21.3). Si una terminal no lo encuentra, reiniciar VS Code. Borrado `.angular/cache` (pendiente de F0.1) |
| F0.3 | Guardar los cambios pendientes de `master` | ✅ | 07/12/2026 | 06c8da0 | `home-sidebar.service.ts`, `deploy/exome-web.war` + docs de migración |
| F0.4 | Copia de seguridad / remoto git | ✅ | 07/12/2026 | 96d2dcf | `origin` = https://github.com/Reshi0210/exome-web (rama `master`) |
| F0.5 | Tag `pre-migracion-ng14` + rama `migracion/angular-22` | ✅ | 07/12/2026 | 9d09b7f | Tag sobre `master`; tag y rama subidos a `origin` |
| F0.6 | Tests en verde | ✅ | 07/12/2026 | dbf0c65 | 43/43 (partida: 28 de 44 fallaban). Helper común `src/testing/test-helpers.ts`; `async`→`waitForAsync`, `TestBed.get`→`inject`; borrado el test obsoleto *should render title* de `AppComponent` |
| F0.7 | Línea base registrada | ✅ | 09/12/2026 | — (solo docs) | Métricas de build y tests (ver "Métricas"). Sin capturas: ver "Decisiones" 09/12/2026 |
| F0.8 | Back local arrancado y accesible | ✅ | 07/12/2026 | 51256f7 | `/home` → 200; login `admin@`/`user@prueba.local` → 200; contraseña mala → 401. CORS `*`. `environment.ts` (dev) apunta a `http://localhost:9090` |

### F1 — Limpieza previa (Angular 14)
| ID | Paso | Estado | Fecha | Commit | Notas |
|---|---|---|---|---|---|
| F1.1 | Quitar `angular2-draggable`, `ng2-file-upload`, `npm`, `i` | ✅ | 09/12/2026 | 5f0ae25 | 234 entradas menos en el lock, ninguna versión cambiada. 43/43, 776 kB. npm 11 no ejecuta scripts de instalación por defecto (`npm install-scripts`): ojo en instalaciones limpias (esbuild) |
| F1.2 | Ordenar `package.json` (gulp a devDependencies) | ✅ | 09/12/2026 | 6035cc5 | gulp 4.0.2, gulp-hub 4.2.0, gulp-zip 5.1.0 fijadas. `gulp --tasks` OK |
| F1.2b | Eliminar gulp y el WAR (el front se despliega como estáticos en nginx) | ✅ | 09/12/2026 | d1461ec | Borrados `gulpfile.js/` y `deploy/`; 370 entradas menos en el lock. Script nuevo `npm run build:prod`. 43/43, 776 kB, `<base href="/exome-web/">` |
| F1.3 | Sustituir `angular-notifier` (mantener API de `MessageService`) | ✅ | 09/12/2026 | 44510fa | `NgbToast` + `ToastContainerComponent`. Añadido `@angular/localize` (peer de ng-bootstrap, faltaba). 52/52, 765 kB. Avisos verificados por el usuario en el navegador |
| F1.4 | Sustituir `@auth0/angular-jwt` | ✅ | 09/12/2026 | bde334e | Función propia `decodeJwt` (`services/jwt.ts`), comprobada con un token real. El interceptor de `JwtModule` era redundante. 57/57, 761 kB |
| F1.5 | Eliminar pantalla *Confront genes*, su servicio, modelos y `xlsx` | ✅ | 09/12/2026 | 779acc2 | 559 líneas menos. 55/55 (se van 2 specs), 756 kB |
| F1.6 | Quitar `entryComponents` | ✅ | 09/12/2026 | e7d5a39 | 3 módulos. 55/55 |
| F1.7 | `AuthGuard` con `state.url` | ✅ | 09/12/2026 | 43b2bad | + 2 tests del guard. 57/57 |
| F1.8 | Última 14.x (core 14.3 / CLI 14.2) | ✅ | 09/12/2026 | 2159b4f | core 14.3.0, CLI/build-angular 14.2.13, localize 14.3.0. Sin migraciones. 57/57, 755 kB |
| F1.9 | Login: enlaces de registro y contraseña con `routerLink` | ✅ | 09/12/2026 | 85957ac | Fallo previo (en local daban `/login/register` → 404). No estaba en el plan; detectado por el usuario. 59/59 |

### F2 — Adaptación al backend migrado (Angular 14)
| ID | Paso | Estado | Fecha | Commit | Notas |
|---|---|---|---|---|---|
| F2.1 | Entorno `apiUrl` + rutas (B1–B3) | ✅ | 09/12/2026 | baba5df | `api-urls.ts`; prod sigue en `http://185.49.184.146:8080/exome-Service` (comprobado en el bundle). 64/64 |
| F2.2 | Sesión: caducidad `exp` (B4–B5) | ✅ | 09/12/2026 | 3b9378a | Token caducado/manipulado → se borra y al login. Guard también `canActivateChild`. 71/71 |
| F2.3 | Interceptor de errores 401/403/texto/Blob (B6–B7) | ✅ | 09/12/2026 | 1519934 | `ErrorMessageInterceptor`; comprobado con errores reales del back. 81/81 |
| F2.4 | Guard de rol para *Users* (B15) | ✅ | 09/12/2026 | 6877aa3 | `RoleGuard` con `data.role`. 84/84 |
| F2.5 | Subida: `.xlsx`, tamaño, polling, sin `onclick` (B11–B12) | ✅ | 09/12/2026 | 186108e | Polling cada 5 s mientras haya estado 1/2. 92/92 |
| F2.6 | Filtros: polling + validación numérica de umbrales (B12, B14) | ✅ | 09/12/2026 | c3d3eac | Coma decimal aceptada y convertida; solo se validan filtros marcados. 101/101 |
| F2.7 | Descargas sin `file-saver` (B13) | ✅ | 09/12/2026 | 3cd09e4 | `saveXlsx`; fuera el warning CommonJS. 108/108 |
| F2.8 | Modelos tipados (B17) | ⏭ | 09/12/2026 | — | Pasa a F4 (F4.11): no cambia nada de cara al usuario; propuesto y aceptado el 09/12/2026 |
| F2.9 | Smoke test completo + tag `mig-ng14-backend-ok` | 🔄 | 12/12/2026 | 1fed001 | Tag puesto **sin prueba manual**; la prueba manual se aplaza al final (antes de F3). Si falla algo, comparar con este tag |

### U — Saltos de versión
| ID | Salto | Estado | Fecha | Commit / tag | Notas |
|---|---|---|---|---|---|
| U15 | 14 → 15 (ngb 14, fa 0.12) | ✅ | 12/12/2026 | 1667d25 / `mig-ng15` | core 15.2.10, Material/CDK 15.2.9, ngb 14.2.0, fa 0.12.1, TS 4.9.5. Sin cambios de código. 108/108. Bundle +99 kB (ver Métricas) |
| U16 | 15 → 16 (ngb 15, fa 0.13) | ✅ | 12/12/2026 | ce810c5 / `mig-ng16` | core 16.2.12, Material/CDK 16.2.14, ngb 15.1.2, fa 0.13.0, TS 4.9.5. Guards sin interfaces deprecadas. 108/108 |
| U17 | 16 → 17 (ngb 16, fa 0.14) | ✅ | 12/12/2026 | 640f268 / `mig-ng17` | core 17.3.12, Material/CDK 17.3.10, ngb 16.0.0, fa 0.14.1, TS 5.4.5. Solo `buildTarget` en angular.json. 108/108 |
| U18 | 17 → 18 (ngb 17, fa 0.15, builder esbuild) | ✅ | 12/12/2026 | 016f4b7 / `mig-ng18` | core 18.2.14, builder `@angular/build:application` (salida `dist/exome-web/browser/`), ngb 17.0.1, fa 0.15.0. Tests aún con `@angular-devkit/build-angular:karma` (en la 18 no hay `@angular/build:karma`): quitarlo en U19. `[classes]` de fa-icon → `class`. 108/108 |
| U19 | 18 → 19 (ngb 18, fa 1.x, `standalone: false`) | ✅ | 12/12/2026 | 4973f4d / `mig-ng19` | core 19.2.25, Material/CDK 19.2.19, ngb 18.0.0, fa 1.0.0, TS 5.8.3. `standalone: false` en 30 componentes. Tests con `@angular/build:karma`; fuera build-angular. 108/108 |
| U20 | 19 → 20 (ngb 19, fa 2.x/3.x) | ✅ | 12/12/2026 | 0e0d341 / `mig-ng20` | core 20.3.36, Material/CDK 20.2.14, ngb 19.0.1, fa 3.0.0 + Font Awesome 7.3.1 (núcleo e iconos). 108/108. Bundle +50 kB |
| U21 | 20 → 21 (ngb 20, fa 4.x) | ✅ | 12/12/2026 | c09bc39 / `mig-ng21` | core 21.2.27, ngb 20.0.0, fa 4.0.0, TS 5.9.3. Sigue con zone.js (`provideZoneChangeDetection` en main.ts y en test.ts). Control flow migrado (F4.1). 108/108 |
| U22 | 21 → 22 (ngb 21, fa 5.x) | ✅ | 12/12/2026 | 7a564d9 / `mig-ng22` | core 22.3.3, Material/CDK 22.3.3, ngb 21.0.0, fa 5.1.0, Popper 2.11.8, TS 6.0.3 (`strict: false` explícito, `paths` en vez de `baseUrl`). Change detection `Eager` en todos los componentes. 108/108 |

### F3 — Cierre y despliegue
| ID | Paso | Estado | Fecha | Commit | Notas |
|---|---|---|---|---|---|
| F3.1 | Build de producción (`npm run build:prod`) | ⬜ | | | |
| F3.2 | Prueba en el servidor (nginx) + enlaces de correo | ⬜ | | | |
| F3.3 | Merge a `master` + tag `v2.0.0-angular22` | ⬜ | | | |
| F3.4 | README actualizado | ⬜ | | | |

### F4 — Modernización (opcional)
| ID | Paso | Estado | Fecha | Commit | Notas |
|---|---|---|---|---|---|
| F4.1 | Control flow `@if/@for` | ✅ | 12/12/2026 | c09bc39 | Lo hizo la migración obligatoria de U21 (23 plantillas) |
| F4.2 | Standalone + `bootstrapApplication` | ⬜ | | | |
| F4.3 | Interceptores/guards funcionales, `inject()` | ⬜ | | | |
| F4.4 | Partir `AdminUsersService`, unificar black/white list | ⬜ | | | |
| F4.5 | Lista paginada genérica | ⬜ | | | Incluye arreglar el cálculo de páginas: con un total múltiplo del tamaño de página sale una página vacía de más (decidido 12/12/2026) |
| F4.6 | `takeUntilDestroyed` / signals | ⬜ | | | |
| F4.7 | `strict` en tsconfig | ⬜ | | | |
| F4.8 | Quitar Angular Material (sidenav → offcanvas) | ⬜ | | | |
| F4.9 | Vitest + tests de servicios | ⬜ | | | |
| F4.10 | Cliente generado desde OpenAPI | ⬜ | | | |
| F4.11 | Modelos tipados (B17, antes F2.8) | ⬜ | | | Tipos de la sección 7 de `FRONTEND_INTEGRACION.md`; estado como número en el modelo y texto en la vista |

---

## Métricas (para comparar en cada salto)

| Momento | Angular | Build dev | Build prod | Bundle inicial prod | Tests (ok/total) | Warnings relevantes |
|---|---|---|---|---|---|---|
| Análisis 07/12/2026 (copia en ruta sin `!`) | 14.2.12 | ✅ | ✅ | 776 kB (173 kB transferidos) | ~15/44 | budget inicial > 500 kB; `file-saver` CommonJS |
| **Línea base F0** 09/12/2026 (`C:\Exome-Web`, tras F0.6) | 14.2.12 | ✅ | ✅ | 776 kB (173 kB transferidos) | 43/43 | los mismos |
| Fin de F1 09/12/2026 | 14.3.0 | ✅ | ✅ | 755 kB (169 kB transferidos) | 57/57 | budget > 500 kB; `file-saver` CommonJS |
| Fin de F2 09/12/2026 | 14.3.0 | ✅ | ✅ | 759 kB (170 kB transferidos) | 108/108 | budget > 500 kB |
| U15 12/12/2026 | 15.2.10 | ✅ | ✅ | 858 kB (191 kB transferidos; main 632 kB) | 108/108 | budget > 500 kB. +99 kB en main respecto a F2: revisar en U18 (esbuild) |
| U16 12/12/2026 | 16.2.12 | ✅ | ✅ | 771 kB (173 kB transferidos; main 545 kB) | 108/108 | budget > 500 kB |
| U17 12/12/2026 | 17.3.12 | ✅ | ✅ | 789 kB (main 562 kB) | 108/108 | budget > 500 kB |
| U18 12/12/2026 | 18.2.14 | ✅ (esbuild) | ✅ (~6 s) | 778 kB (173 kB transferidos) | 108/108 | budget > 512 kB |
| U19 12/12/2026 | 19.2.25 | ✅ | ✅ | 777 kB (175 kB transferidos) | 108/108 | budget; aviso CSS `.btn-group>+.btn` de Bootstrap 5.2.3 (inofensivo) |
| U20 12/12/2026 | 20.3.36 | ✅ | ✅ | 827 kB (183 kB transferidos) | 108/108 | budget (sin el aviso CSS de Bootstrap) |
| U21 12/12/2026 | 21.2.27 | ✅ | ✅ | 830 kB (184 kB transferidos) | 108/108 | budget |
| U22 12/12/2026 | 22.3.3 | ✅ | ✅ (~5 s) | 859 kB (188 kB transferidos) | 108/108 | budget |

---

## Decisiones

| Fecha | Decisión | Motivo |
|---|---|---|
| 07/12/2026 | Versión destino: Angular 22 (último estable en npm: 22.3.2) | Petición de "versión más reciente" |
| 07/12/2026 | Adaptar al back nuevo (F2) **antes** de subir versiones | Tener una versión funcional contra el back nuevo con la que comparar cada salto |
| 07/12/2026 | Un salto de versión mayor por paso, con tag por versión | `ng update` solo migra entre mayores consecutivas; permite parar y retomar |
| 07/12/2026 | Versión destino Angular 22 **confirmada** por el usuario | — |
| 07/12/2026 | **Eliminar la pantalla *Confront genes*** (`admin-confront-confront-genes/`, ruta `confront`, entrada comentada del menú, `getConfrontedGenes` y URL `getConfrontGenesList` en entornos y plantilla gulp, modelos `Request`, `GenesConfrontResponse`, `Page`, dependencia `xlsx` y el `import * as bootstrap`) | Pantalla oculta, endpoint público y `xlsx` 0.18.5 vulnerable |
| 07/12/2026 | Mantener la pantalla de umbrales de filtros | El back usa `depth_1`, `var_depth_1`, `var_depth_2`, `depth_2` (Q2) |
| 09/12/2026 | **El front ya no se despliega como WAR**: nginx sirve estáticos en `/var/www/exome-web/` (back en Spring Boot 4.2.0, misma API). Se eliminan gulp y el WAR (F1.2b) | Cambio de despliegue del back (`FRONTEND_INTEGRACION.md` §1) |
| 09/12/2026 | **El back no cambia hasta que termine la migración del front.** Se trabaja en local contra `http://localhost:9090` | Indicado por el usuario |
| 09/12/2026 | **Sin capturas de pantalla.** Se aceptan cambios visuales menores (forma de botones, colores, espaciados) por las nuevas versiones de Material/ng-bootstrap/iconos. La **funcionalidad debe ser exacta** y se verifica con el smoke test (PLAN §6) | Decisión del usuario: importa la funcionalidad, no el aspecto idéntico |
| 12/12/2026 | **Prueba manual (smoke test) aplazada al final**, antes de F3. Cada salto se cierra con tests + build + tag | Decisión del usuario. Para localizar un fallo, comparar entre tags |
| 12/12/2026 | Arreglo de la paginación (página vacía de más) en F4.5 | No bloquea la migración |
| 12/12/2026 | **El build de producción es obligatorio en cada salto**, no basta con los tests | Los specs usan `NO_ERRORS_SCHEMA` y no detectan errores de plantilla (en U18 solo el build vio que `[classes]` de fa-icon ya no existe) |
| 12/12/2026 | **Los tests se ejecutan desde PowerShell, cmd o la terminal de VS Code**, no desde Git Bash | Con Angular 22 el builder de Karma no encuentra los specs si la ruta viene de Git Bash (`/c/Exome-Web`) |

---

## Preguntas abiertas al backend

| # | Pregunta | Respuesta | Fecha |
|---|---|---|---|
| Q1 | URL y context path del back en producción | **No cambia:** `http://185.49.184.146:8080/exome-Service` (mismo Tomcat, WAR `exome-Service.war`, sin Docker). Local: `http://localhost:9090` sin context path. | 07/12/2026 |
| Q2 | ¿Usa el back `depth_1`, `var_depth_1`, `var_depth_2`, `depth_2`? | **Sí**, dentro del mismo objeto del filtro. Número o string numérico; los enteros se truncan; si falta o no es número → valor por defecto. Detalle en PLAN §3, B14. | 07/12/2026 |
| Q3 | ¿Se protege o se mueve `GET /main/getUser/{id}`? (lo usa la edición de usuarios) | **Se deja tal cual por ahora.** El front sigue usando `/main/getUser/{id}`. | 07/12/2026 |
| Q4 | ¿Se harán los temas abiertos de la sección 9 del doc del back (URL del front por variable, `Content-Disposition`, errores JSON, `newPassword` en el cuerpo)? | **No cambia nada en el back de momento.** El front trabaja con el contrato actual: errores en texto plano (302/404/500), email repetido con HTTP 200, nombre de descarga puesto por el front, `newPassword` en la query, URLs de los correos fijas a prod. | 07/12/2026 |
| Q5 | Como el front elimina *Confront genes*, ¿se elimina `POST /api/confront_genes` (público) en el back? | **El back lo mantiene por ahora**; el front lo elimina igualmente (F1.5). | 07/12/2026 |

---

## Bitácora

Añadir una línea por sesión o por paso (lo más reciente al final).

| Fecha | Paso | Qué se hizo / dónde se quedó |
|---|---|---|
| 07/12/2026 | — | Análisis del repo y redacción del plan (`docs/migracion/`). Comprobado: build falla por `!` en la ruta; en una copia sin `!` compila (dev y prod) con Node 26; ~29 de 44 tests fallan por falta de providers. Ningún cambio en el código. |
| 07/12/2026 | — | Usuario confirma Angular 22 y eliminar *Confront genes*. Back responde Q1 (URL prod sin cambios) y Q2 (umbrales sí se usan). Solo documentación actualizada. |
| 07/12/2026 | — | Back responde Q3 (getUser sin cambios), Q4 (sin cambios en el back de momento) y Q5 (mantiene `/api/confront_genes`; el front lo elimina). Sin bloqueos. Solo documentación. |
| 07/12/2026 | F0.1, F0.3 | Proyecto ya en `C:\Exome-Web`. Commit 06c8da0 en `master` con los cambios pendientes (menú *Confront genes* comentado, WAR) y la documentación. Siguiente: F0.2. |
| 07/12/2026 | F0.4 | Commits reescritos con autor Rafa. Remoto `origin` añadido y `master` subido a GitHub (Reshi0210/exome-web). |
| 07/12/2026 | F0.2, F0.5 | Node ya estaba en el PATH del sistema. Tag `pre-migracion-ng14` en `master` (9d09b7f) y rama `migracion/angular-22` creada; a partir de aquí todo va en esa rama. Siguiente: F0.6. |
| 07/12/2026 | F0.6 | Tests en verde: 43/43 con `ng test --watch=false --browsers=ChromeHeadless`. Build prod sin cambios (776 kB). Siguiente: F0.7. |
| 07/12/2026 | F0.8 | Back local OK en :9090. Entorno dev del front cambiado a `http://localhost:9090` (el resto de B1–B3 sigue en F2.1). `ng serve` compila. Pendiente F0.7: capturas. |
| 07/12/2026 | F0.7 | Fin de sesión. App abierta en el navegador contra el back local. Al retomar: arrancar el back (:9090) y `ng serve`, hacer las capturas en `docs/migracion/capturas/ng14/`, cerrar F0.7 y seguir con F1.1. |
| 09/12/2026 | F0.7 | Sin capturas por decisión del usuario (solo importa la funcionalidad). Línea base: 776 kB, 43/43 tests. **F0 completa.** Siguiente: F1.1. |
| 09/12/2026 | F1.1 | Dependencias sin uso eliminadas (5f0ae25). Tests 43/43, build prod 776 kB. Siguiente: F1.2. |
| 09/12/2026 | F1.2 | gulp a devDependencies con versión exacta (6035cc5). Siguiente: F1.3. |
| 09/12/2026 | F1.2b | Revisado el cambio del back (Boot 4.2.0, nginx; API igual). Gulp y WAR eliminados (d1461ec); plan actualizado (B2, U18, F3.1, F3.2, riesgos). Siguiente: F1.3. |
| 09/12/2026 | F1.3 | angular-notifier sustituido por NgbToast (44510fa). Tests 52/52 (9 nuevos de comportamiento), build 765 kB. Pendiente: que el usuario vea los avisos en el navegador. |
| 09/12/2026 | F1.3, F1.4 | Usuario confirma los avisos en el navegador. angular-jwt sustituido por `decodeJwt` (bde334e). Tests 57/57, build 761 kB. Siguiente: F1.5. |
| 09/12/2026 | F1.5–F1.7 | Confront genes eliminada, entryComponents fuera, AuthGuard con state.url. Tests 57/57, build 756 kB. Siguiente: F1.8. |
| 09/12/2026 | F1.8 | Angular 14.3.0 / CLI 14.2.13 (2159b4f). **F1 completa.** Siguiente: F2.1. |
| 09/12/2026 | F1.9 | Arreglados los enlaces *Register here* / *You forgot your pass?* del login en local (85957ac). Siguiente: F2.1. |
| 09/12/2026 | F2.1–F2.7 | Adaptación al back nuevo: rutas en `api-urls.ts`, caducidad del token, errores legibles, guard de rol, subida y filtros con validación y refresco, descargas sin file-saver. 108/108 tests, 759 kB. F2.8 pasa a F4.11. Pendiente F2.9: prueba manual del usuario. |
| 09/12/2026 | F2.9 | Fin de sesión. F2.1–F2.7 hechos; el usuario aún no ha probado nada en el navegador. Al retomar: arrancar back (:9090) y `ng serve`, hacer la prueba manual de F2.9 (lista en el último mensaje de la sesión y PLAN §6), poner el tag `mig-ng14-backend-ok` y empezar U15. Decidir lo de la paginación. |
| 12/12/2026 | F2.9, U15 | Tag `mig-ng14-backend-ok` sin prueba manual (aplazada al final). Empieza U15. |
| 12/12/2026 | U15 | Angular 15 sin cambios de código (1667d25, tag `mig-ng15`). `ng update` tarda ~10 min en instalar. Siguiente: U16. |
| 12/12/2026 | U16 | Angular 16 (ce810c5, tag `mig-ng16`). El bundle vuelve a 771 kB. Siguiente: U17. |
| 12/12/2026 | U17 | Angular 17 (640f268, tag `mig-ng17`). Siguiente: U18 (builder esbuild). |
| 12/12/2026 | U18 | Angular 18 + builder esbuild (016f4b7, tag `mig-ng18`). La migración del builder la hizo el CLI 22 temporal: puso `@angular/build:karma` (no existe en la 18) → tests con build-angular 18 hasta U19. Siguiente: U19. |
| 12/12/2026 | U19 | Angular 19 (4973f4d, tag `mig-ng19`). Tests ya con el builder nuevo. Siguiente: U20. |
| 12/12/2026 | U20 | Angular 20 + Font Awesome 7 (0e0d341, tag `mig-ng20`). Siguiente: U21. |
| 12/12/2026 | U21 | Angular 21 (c09bc39, tag `mig-ng21`). Control flow migrado. TestBed con zone.js como la app. Siguiente: U22. |
| 12/12/2026 | U22 | **Angular 22.3.3** (7a564d9, tag `mig-ng22`). Saltos de versión terminados en una sesión (U15–U22). Pendiente: prueba manual completa (F2.9, aplazada) y F3 (build, despliegue en nginx, merge). |
| 12/12/2026 | — | Fin de sesión. Al retomar: arrancar back (:9090) y `ng serve` (o `npm start`) desde la terminal de VS Code, hacer la prueba manual completa (PLAN §6) en Angular 22 y, si va bien, cerrar F2.9 y empezar F3. |
