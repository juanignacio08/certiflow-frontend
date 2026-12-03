import { HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { toApiError } from './api-error';

/**
 * Normaliza todos los errores HTTP en {@link toApiError ApiError}.
 *
 * Así las pantallas solo se preocupan de mostrar el mensaje y no de interpretar
 * la respuesta de error del backend.
 */
export const apiErrorInterceptor: HttpInterceptorFn = (request, next) =>
  next(request).pipe(catchError((error: unknown) => throwError(() => toApiError(error))));
