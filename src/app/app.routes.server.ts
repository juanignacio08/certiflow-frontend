import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  {
    // Formulario con APIs del navegador: se renderiza en el cliente.
    path: 'plantillas/nueva',
    renderMode: RenderMode.Client,
  },
  {
    // Depende de datos del backend: se renderiza en el navegador.
    path: 'plantillas',
    renderMode: RenderMode.Client,
  },
  {
    path: '**',
    renderMode: RenderMode.Prerender,
  },
];
