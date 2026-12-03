/**
 * Estado de una plantilla lógica. Coincide con el enum del backend.
 */
export type TemplateStatus = 'ACTIVE' | 'ARCHIVED';

/**
 * Resumen de plantilla devuelto por el listado paginado.
 */
export interface TemplateSummary {
  id: string;
  name: string;
  description: string | null;
  status: TemplateStatus;
  createdAt: string;
  updatedAt: string;
}

/**
 * Origen del archivo con el que se construye una versión de plantilla.
 */
export type TemplateSourceType = 'IMAGE' | 'PDF';

/**
 * Estado de una versión de plantilla.
 */
export type TemplateVersionStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';

/**
 * Lado físico de una página de plantilla.
 */
export type TemplatePageSide = 'FRONT' | 'BACK';

/**
 * Cantidad de páginas admitida por el backend.
 */
export type TemplatePageCount = 1 | 2;

/**
 * Versión de una plantilla devuelta al crearla.
 */
export interface TemplateVersion {
  id: string;
  versionNumber: number;
  status: TemplateVersionStatus;
  sourceType: TemplateSourceType;
  pageCount: number;
  changeNotes: string | null;
  createdAt: string;
  publishedAt: string | null;
}

/**
 * Plantilla recién creada, con su primera versión en borrador.
 */
export interface TemplateDetail extends TemplateSummary {
  version: TemplateVersion;
}

/**
 * Cuerpo de `POST /templates`.
 */
export interface CreateTemplateRequest {
  name: string;
  description?: string;
  sourceType: TemplateSourceType;
  pageCount: TemplatePageCount;
  changeNotes?: string;
}

/**
 * Metadatos del archivo origen de una página.
 */
export interface StoredFileInfo {
  id: string;
  originalFilename: string;
  mimeType: string;
  sizeBytes: number;
}

/**
 * Página de plantilla creada por `POST /templates/{versionId}/pages`.
 */
export interface UploadedTemplatePage {
  id: string;
  templateVersionId: string;
  pageNumber: number;
  side: TemplatePageSide;
  sourcePageNumber: number;
  widthPt: number;
  heightPt: number;
  createdAt: string;
  sourceFile: StoredFileInfo;
}

export type TemplateSortField = 'name' | 'status' | 'createdAt' | 'updatedAt';

export type SortDirection = 'asc' | 'desc';

/**
 * Formato de orden admitido por el backend: `campo[,asc|desc]`.
 */
export type TemplateSort = `${TemplateSortField},${SortDirection}`;

/**
 * Parámetros de `GET /templates`. Los opcionales vacíos no se envían.
 */
export interface ListTemplatesParams {
  name?: string;
  status?: TemplateStatus;
  page?: number;
  size?: number;
  sort?: TemplateSort;
}

export const TEMPLATE_STATUS_LABELS: Record<TemplateStatus, string> = {
  ACTIVE: 'Activa',
  ARCHIVED: 'Archivada',
};

export const TEMPLATE_STATUS_SEVERITIES: Record<TemplateStatus, 'success' | 'secondary'> = {
  ACTIVE: 'success',
  ARCHIVED: 'secondary',
};

export const TEMPLATE_SORT_OPTIONS: { label: string; value: TemplateSort }[] = [
  { label: 'Más recientes primero', value: 'createdAt,desc' },
  { label: 'Más antiguas primero', value: 'createdAt,asc' },
  { label: 'Nombre (A-Z)', value: 'name,asc' },
  { label: 'Nombre (Z-A)', value: 'name,desc' },
  { label: 'Actualizadas recientemente', value: 'updatedAt,desc' },
  { label: 'Estado', value: 'status,asc' },
];

/** Límites compartidos con el backend. */
export const TEMPLATE_NAME_MAX_LENGTH = 150;
export const TEMPLATE_TEXT_MAX_LENGTH = 2000;
export const TEMPLATE_MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;

export const TEMPLATE_SOURCE_TYPE_LABELS: Record<TemplateSourceType, string> = {
  IMAGE: 'Imagen (JPG o PNG)',
  PDF: 'PDF',
};

export const TEMPLATE_SOURCE_TYPE_OPTIONS: { label: string; value: TemplateSourceType }[] = [
  { label: 'Imagen (JPG o PNG)', value: 'IMAGE' },
  { label: 'PDF', value: 'PDF' },
];

export const TEMPLATE_PAGE_COUNT_OPTIONS: { label: string; value: TemplatePageCount }[] = [
  { label: 'Solo anverso', value: 1 },
  { label: 'Anverso y reverso', value: 2 },
];

export const TEMPLATE_PAGE_SIDE_LABELS: Record<TemplatePageSide, string> = {
  FRONT: 'Anverso',
  BACK: 'Reverso',
};

export const TEMPLATE_VERSION_STATUS_LABELS: Record<TemplateVersionStatus, string> = {
  DRAFT: 'Borrador',
  PUBLISHED: 'Publicada',
  ARCHIVED: 'Archivada',
};

/** MIME aceptados por el selector de archivos según el tipo de origen. */
export function templateAcceptedMimeTypes(sourceType: TemplateSourceType): string {
  return sourceType === 'PDF' ? 'application/pdf' : 'image/jpeg,image/png';
}

/** MIME que el backend admite para cada tipo de origen. */
export function templateAllowedMimeTypes(sourceType: TemplateSourceType): readonly string[] {
  return sourceType === 'PDF' ? ['application/pdf'] : ['image/jpeg', 'image/png'];
}
