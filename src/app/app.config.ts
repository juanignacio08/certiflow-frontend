import { registerLocaleData } from '@angular/common';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import localeEs from '@angular/common/locales/es';
import { ApplicationConfig, LOCALE_ID, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideClientHydration } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { provideOptimus } from '@openng/optimus-ui/config';
import { routes } from './app.routes';
import { apiErrorInterceptor } from './core/http/api-error.interceptor';
import { CertiFlowPreset } from './theme';

registerLocaleData(localeEs);

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideClientHydration(),
    provideHttpClient(withInterceptors([apiErrorInterceptor])),
    { provide: LOCALE_ID, useValue: 'es' },
    provideOptimus({
      theme: {
        preset: CertiFlowPreset,
        options: {
          cssLayer: {
            name: 'optimus',
            order: 'theme, base, optimus',
          },
          // La interfaz de CertiFlow es solo clara: evita que los componentes
          // cambien a la variante oscura cuando el sistema operativo la usa.
          darkModeSelector: 'none',
        },
      },
    }),
  ],
};
