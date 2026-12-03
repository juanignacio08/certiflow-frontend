# AGENTS.md

Frontend Angular 22 de CertiFlow (certificados digitales). La landing pública vive en `src/app/features/home` y el listado de plantillas en `src/app/features/templates`; el layout y la navegación están en `src/app/app.html`. La especificación funcional está en `README.md`; léela antes de implementar pantallas. Todo se habla y escribe en español (UI, docs, comentarios y respuestas).

## Comandos

- `npm start`: dev server.
- `npm run build`: build de producción (configuración por defecto) y único chequeo completo de tipos, incluidos templates. No hay lint ni script de typecheck.
- `npm test`: Vitest vía `ng test`; **no** ejecutar `vitest` directamente. En TTY entra en watch: usa `npm test -- --watch=false`.
- Un archivo: `npm test -- --watch=false --include=app/app.spec.ts` (ruta relativa a `src/`).
- Por nombre: `npm test -- --watch=false --filter="^App"`.
- Formatear: `npx prettier --write .` (100 columnas, comillas simples, parser angular para HTML).
- Probar SSR local: `npm run build` y luego `npm run serve:ssr:certiflow-frontend` (Express, `PORT`, por defecto 4000).

## Arquitectura

- Componentes standalone, sin NgModules. Bootstrap en `src/main.ts`; providers globales en `src/app/app.config.ts`; tema de la librería en `src/app/theme.ts`.
- App **zoneless** (zone.js no está instalado): usa signals y no cuentes con re-render automático tras callbacks async. En tests, `await fixture.whenStable()`.
- SSR con prerender de las rutas estáticas (`src/app/app.routes.server.ts`, `RenderMode.Prerender` para `**`). Las rutas `plantillas` y `plantillas/nueva` usan `RenderMode.Client` porque dependen del backend o de APIs del navegador. No uses `window`/`document`/`localStorage` a nivel de módulo o constructor; guárdalos con `isPlatformBrowser` o `afterNextRender` o el build falla.
- Capa HTTP en `src/app/core/http` (`ApiError` y `apiErrorInterceptor`) y `src/app/core/models` (`PageResponse`). Los servicios REST de cada feature viven en `features/<feature>/data` y los tipos en `features/<feature>/models`.
- Environments en `src/environments/`: `apiBaseUrl` apunta a `http://localhost:8080/certiflow/api/v1`. `environment.development.ts` sustituye a `environment.ts` en `ng serve` vía `fileReplacements` de `angular.json`. El CORS lo habilita el backend (`CorsConfig.java`).
- Estado con signals. Los listados usan `rxResource` en un store provisto por la página (`template-list.store.ts`), que expone datos, filtros, carga y error. Las altas usan un store con signals y validaciones espejo del backend; `template-create.store.ts` encadena la creación y la subida de páginas, y conserva el `versionId` en memoria para reintentar la subida sin duplicar la plantilla. No añadas `zone.js`.
- Datos y operaciones de negocio siempre vía API REST del backend. No simular persistencia local ni implementar generación de PDF/QR o validación final en el frontend (README §6).
- Editor de certificados: las posiciones se guardan en coordenadas del documento, nunca de pantalla (README §3.3 y §8).

## UI

- Tailwind CSS 4 vía PostCSS (`.postcssrc.json`). Se configura en CSS con `@theme` en `src/styles.css`; **no** existe `tailwind.config.js`.
- Optimus UI, no PrimeNG. Imports por componente: `import { Button } from '@openng/optimus-ui/button'`; selectores `p-*`; providers con `provideOptimus` en `app.config.ts`.
- La paleta está duplicada a propósito: `--color-brand-*` / `--color-accent-*` en `styles.css` y `CertiFlowPreset` en `theme.ts`. Si cambias colores, actualiza ambos; `accent` solo existe como token de Tailwind.
- `ng build` ya avisa que el bundle inicial supera el presupuesto (≈550 kB vs 500 kB). Es warning, no error.
- En tablas, la API de plantillas de Optimus 2.x es `<ng-template #header>`, `<ng-template #body let-row>` y `<ng-template #emptymessage>`. `p-table` no es standalone: importa `TableModule`.
- Asistentes con `p-stepper`: `StepList`, `Step`, `StepPanels` y `StepPanel` son standalone y el contenido de cada panel va en `<ng-template #content>`. Los selectores de archivo usan un `<input type="file">` estilizado (`template-file-field.ts`), no `p-fileupload`.
- Tests: `*.spec.ts` junto al código, con TestBed y globals de Vitest disponibles sin importarlos.
