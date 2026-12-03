import { HttpErrorResponse } from '@angular/common/http';

/**
 * Cuerpo de error uniforme de la API.
 *
 * El backend devuelve `{ code, message, timestamp, errors }`; `detail` y `title`
 * se contemplan por si algún endpoint usa ProblemDetail de Spring.
 */
interface ApiErrorBody {
  code?: string;
  message?: string;
  detail?: string;
  title?: string;
  errors?: Record<string, string>;
}

const DEFAULT_MESSAGE = 'Ocurrió un error inesperado. Inténtalo de nuevo.';

const STATUS_MESSAGES: Record<number, string> = {
  0: 'No pudimos conectar con el servidor. Comprueba que el backend esté disponible.',
  400: 'La solicitud no es válida. Revisa los datos e inténtalo de nuevo.',
  401: 'No tienes autorización para realizar esta operación.',
  403: 'No tienes permisos para acceder a este recurso.',
  404: 'El recurso solicitado no existe.',
  409: 'La operación entra en conflicto con el estado actual de los datos.',
  413: 'El archivo supera el tamaño máximo permitido.',
  422: 'Los datos enviados no son válidos.',
  500: 'Ocurrió un error inesperado en el servidor.',
  502: 'El servidor no está disponible en este momento.',
  503: 'El servidor no está disponible en este momento.',
};

/**
 * Error normalizado de la API, listo para mostrarse en la interfaz.
 */
export class ApiError extends Error {
  readonly status: number | null;
  readonly code: string | null;
  readonly fieldErrors: Readonly<Record<string, string>>;

  constructor(
    message: string,
    options: {
      status?: number | null;
      code?: string | null;
      fieldErrors?: Record<string, string>;
    } = {},
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = options.status ?? null;
    this.code = options.code ?? null;
    this.fieldErrors = options.fieldErrors ?? {};
  }
}

/**
 * Convierte cualquier fallo HTTP en un {@link ApiError} con un mensaje legible.
 */
export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }
  if (!(error instanceof HttpErrorResponse)) {
    return new ApiError(DEFAULT_MESSAGE);
  }

  const body = asErrorBody(error.error);
  const message =
    normalizeMessage(body?.message) ??
    normalizeMessage(body?.detail) ??
    normalizeMessage(body?.title) ??
    STATUS_MESSAGES[error.status] ??
    DEFAULT_MESSAGE;

  return new ApiError(message, {
    status: error.status,
    code: body?.code ?? null,
    fieldErrors: body?.errors,
  });
}

function asErrorBody(value: unknown): ApiErrorBody | null {
  return typeof value === 'object' && value !== null ? (value as ApiErrorBody) : null;
}

function normalizeMessage(value: string | undefined): string | null {
  const message = value?.trim();
  return message ? message : null;
}
