import { HttpErrorResponse } from '@angular/common/http';
import { ApiError, toApiError } from './api-error';

describe('toApiError', () => {
  it('usa el mensaje devuelto por el backend', () => {
    const error = new HttpErrorResponse({
      status: 400,
      error: {
        code: 'INVALID_TEMPLATE',
        message: 'El nombre no puede superar los 150 caracteres',
      },
    });

    const result = toApiError(error);

    expect(result).toBeInstanceOf(ApiError);
    expect(result.message).toBe('El nombre no puede superar los 150 caracteres');
    expect(result.status).toBe(400);
    expect(result.code).toBe('INVALID_TEMPLATE');
  });

  it('usa ProblemDetail cuando el backend lo devuelve', () => {
    const error = new HttpErrorResponse({
      status: 404,
      error: { title: 'Not Found', detail: 'La plantilla no existe' },
    });

    expect(toApiError(error).message).toBe('La plantilla no existe');
  });

  it('cae en el mensaje por estado cuando no hay cuerpo útil', () => {
    const error = new HttpErrorResponse({ status: 0 });

    expect(toApiError(error).message).toContain('No pudimos conectar con el servidor');
  });

  it('devuelve el mismo ApiError si ya está normalizado', () => {
    const apiError = new ApiError('Fallo controlado');

    expect(toApiError(apiError)).toBe(apiError);
  });
});
