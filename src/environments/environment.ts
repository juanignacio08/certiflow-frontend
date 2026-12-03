/**
 * Configuración de producción.
 *
 * Mientras el despliegue no tenga una URL definitiva, apunta al backend local.
 */
export const environment = {
  production: true,
  apiBaseUrl: 'http://localhost:8080/certiflow/api/v1',
};
