# Exome-Web

Front Angular de Exome. **Hay una migración en curso de Angular 14 a Angular 22.**

- Antes de hacer nada, leer `docs/migracion/PROGRESO.md` (estado actual y siguiente paso) y, para el detalle del paso, `docs/migracion/PLAN_MIGRACION.md`.
- Marcar el paso como 🔄 en PROGRESO.md al empezarlo; al terminarlo, ✅ con fecha y hash del commit, más una línea en la bitácora.
- Commits con el ID del paso al principio: `[F1.3] ...`, `[U15] ...`.
- Contrato con el backend (Spring Boot 3.5, local en `http://localhost:9090`): `FRONTEND_INTEGRACION.md`.
- Node no está en el PATH: está en `C:\Program Files\nodejs`.
- webpack falla si la ruta del proyecto contiene `!`; ver paso F0.1 del plan.
