# AGENTS.md

Frontend Angular 22 de CertiFlow (certificados digitales). El repo es todavía el esqueleto: landing en `src/app/app.html` y `app.routes.ts` vacío. La especificación funcional está en `README.md`; léela antes de implementar pantallas. Todo se habla y escribe en español (UI, docs, comentarios y respuestas).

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
- SSR con prerender de todas las rutas (`src/app/app.routes.server.ts`, `RenderMode.Prerender` para `**`). No uses `window`/`document`/`localStorage` a nivel de módulo o constructor; guárdalos con `isPlatformBrowser` o `afterNextRender` o el build falla. Una ruta de verificación con datos dinámicos probablemente necesite otro `renderMode`.
- No hay todavía capa HTTP, `environments/`, manejo de estado ni carpetas de features. Al crearlas, sigue README §5 (servicios para REST, tipos, separación presentación/negocio).
- Datos y operaciones de negocio siempre vía API REST del backend. No simular persistencia local ni implementar generación de PDF/QR o validación final en el frontend (README §6).
- Editor de certificados: las posiciones se guardan en coordenadas del documento, nunca de pantalla (README §3.3 y §8).

## UI

- Tailwind CSS 4 vía PostCSS (`.postcssrc.json`). Se configura en CSS con `@theme` en `src/styles.css`; **no** existe `tailwind.config.js`.
- Optimus UI, no PrimeNG. Imports por componente: `import { Button } from '@openng/optimus-ui/button'`; selectores `p-*`; providers con `provideOptimus` en `app.config.ts`.
- La paleta está duplicada a propósito: `--color-brand-*` / `--color-accent-*` en `styles.css` y `CertiFlowPreset` en `theme.ts`. Si cambias colores, actualiza ambos; `accent` solo existe como token de Tailwind.
- `ng build` ya avisa que el bundle inicial supera el presupuesto (≈505 kB vs 500 kB). Es warning, no error.
- Tests: `*.spec.ts` junto al código, con TestBed y globals de Vitest disponibles sin importarlos.
