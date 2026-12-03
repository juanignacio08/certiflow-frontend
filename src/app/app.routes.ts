import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'CertiFlow | Certificados digitales',
    loadComponent: () => import('./features/home/home.page').then((m) => m.HomePage),
  },
  {
    path: 'plantillas/nueva',
    title: 'Nueva plantilla | CertiFlow',
    loadComponent: () =>
      import('./features/templates/pages/template-create/template-create.page').then(
        (m) => m.TemplateCreatePage,
      ),
  },
  {
    path: 'plantillas',
    title: 'Plantillas | CertiFlow',
    loadComponent: () =>
      import('./features/templates/pages/template-list/template-list.page').then(
        (m) => m.TemplateListPage,
      ),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
