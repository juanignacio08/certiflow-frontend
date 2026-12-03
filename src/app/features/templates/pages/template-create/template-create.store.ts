import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { catchError, concatMap, from, of, tap, throwError } from 'rxjs';
import { ApiError, toApiError } from '../../../../core/http/api-error';
import { TemplatesApiService } from '../../data/templates-api.service';
import { TemplatesUiStateService } from '../../data/templates-ui-state.service';
import {
  CreateTemplateRequest,
  TEMPLATE_MAX_FILE_SIZE_BYTES,
  TEMPLATE_NAME_MAX_LENGTH,
  TEMPLATE_PAGE_SIDE_LABELS,
  TEMPLATE_TEXT_MAX_LENGTH,
  TemplateDetail,
  TemplatePageCount,
  TemplatePageSide,
  TemplateSourceType,
  UploadedTemplatePage,
  templateAllowedMimeTypes,
} from '../../models/template';

export type TemplateCreatePhase =
  'idle' | 'creating' | 'uploading-front' | 'uploading-back' | 'partial-error' | 'success';

interface FileError {
  side: TemplatePageSide;
  message: string;
}

/**
 * Estado del alta de plantilla: datos, archivos por lado y progreso del envío.
 *
 * <p>El backend crea la plantilla y su primera versión en borrador; después se
 * suben las páginas a esa versión. Si la subida falla, la plantilla ya existe y
 * se conserva el identificador para reintentar sin volver a crearla.</p>
 */
@Injectable()
export class TemplateCreateStore {
  private readonly api = inject(TemplatesApiService);
  private readonly uiState = inject(TemplatesUiStateService);
  private readonly destroyRef = inject(DestroyRef);

  readonly step = signal<1 | 2>(1);

  readonly name = signal('');
  readonly description = signal('');
  readonly sourceType = signal<TemplateSourceType>('IMAGE');
  readonly pageCount = signal<TemplatePageCount>(1);
  readonly changeNotes = signal('');

  readonly nameTouched = signal(false);
  readonly descriptionTouched = signal(false);
  readonly changeNotesTouched = signal(false);
  readonly step1Submitted = signal(false);

  readonly frontFile = signal<File | null>(null);
  readonly backFile = signal<File | null>(null);
  readonly frontPreviewUrl = signal<string | null>(null);
  readonly backPreviewUrl = signal<string | null>(null);
  readonly fileError = signal<FileError | null>(null);

  readonly phase = signal<TemplateCreatePhase>('idle');
  readonly created = signal<TemplateDetail | null>(null);
  readonly uploadedPages = signal<UploadedTemplatePage[]>([]);
  /** Lados que el backend ya tenía registrados (respuesta perdida y posterior 409). */
  readonly confirmedSides = signal<TemplatePageSide[]>([]);
  readonly error = signal<ApiError | null>(null);
  readonly serverFieldErrors = signal<Readonly<Record<string, string>>>({});

  readonly isPdf = computed(() => this.sourceType() === 'PDF');

  readonly nameError = computed<string | null>(() => {
    const serverError = this.serverFieldErrors()['name'];
    if (serverError) {
      return serverError;
    }
    if (!this.nameTouched() && !this.step1Submitted()) {
      return null;
    }
    const value = this.name().trim();
    if (!value) {
      return 'El nombre de la plantilla es obligatorio';
    }
    if (value.length > TEMPLATE_NAME_MAX_LENGTH) {
      return `El nombre no puede superar los ${TEMPLATE_NAME_MAX_LENGTH} caracteres`;
    }
    return null;
  });

  readonly descriptionError = computed<string | null>(() => {
    const serverError = this.serverFieldErrors()['description'];
    if (serverError) {
      return serverError;
    }
    if (this.description().length > TEMPLATE_TEXT_MAX_LENGTH) {
      return `La descripción no puede superar los ${TEMPLATE_TEXT_MAX_LENGTH} caracteres`;
    }
    return null;
  });

  readonly changeNotesError = computed<string | null>(() => {
    const serverError = this.serverFieldErrors()['changeNotes'];
    if (serverError) {
      return serverError;
    }
    if (this.changeNotes().length > TEMPLATE_TEXT_MAX_LENGTH) {
      return `Las notas no pueden superar los ${TEMPLATE_TEXT_MAX_LENGTH} caracteres`;
    }
    return null;
  });

  readonly step1Valid = computed(
    () =>
      this.name().trim().length > 0 &&
      this.name().trim().length <= TEMPLATE_NAME_MAX_LENGTH &&
      this.description().length <= TEMPLATE_TEXT_MAX_LENGTH &&
      this.changeNotes().length <= TEMPLATE_TEXT_MAX_LENGTH,
  );

  readonly requiredSides = computed<TemplatePageSide[]>(() =>
    this.pageCount() === 2 ? ['FRONT', 'BACK'] : ['FRONT'],
  );

  readonly frontFileError = computed(() =>
    this.fileError()?.side === 'FRONT' ? (this.fileError()?.message ?? null) : null,
  );

  readonly backFileError = computed(() =>
    this.fileError()?.side === 'BACK' ? (this.fileError()?.message ?? null) : null,
  );

  readonly busy = computed(
    () =>
      this.phase() === 'creating' ||
      this.phase() === 'uploading-front' ||
      this.phase() === 'uploading-back',
  );

  readonly success = computed(() => this.phase() === 'success');
  readonly partial = computed(() => this.phase() === 'partial-error');

  readonly canSubmit = computed(
    () =>
      this.step1Valid() &&
      !this.busy() &&
      this.requiredSides().every((side) => this.fileFor(side) !== null),
  );

  readonly progressLabel = computed<string | null>(() => {
    switch (this.phase()) {
      case 'creating':
        return 'Creando la plantilla…';
      case 'uploading-front':
        return 'Subiendo el anverso…';
      case 'uploading-back':
        return 'Subiendo el reverso…';
      default:
        return null;
    }
  });

  constructor() {
    this.destroyRef.onDestroy(() => this.revokePreviews());
  }

  setName(value: string): void {
    this.name.set(value);
    this.clearServerField('name');
  }

  setDescription(value: string): void {
    this.description.set(value);
    this.clearServerField('description');
  }

  setChangeNotes(value: string): void {
    this.changeNotes.set(value);
    this.clearServerField('changeNotes');
  }

  setSourceType(value: TemplateSourceType): void {
    if (value === this.sourceType()) {
      return;
    }
    this.clearFile('FRONT');
    this.clearFile('BACK');
    this.sourceType.set(value);
    this.clearServerField('sourceType');
  }

  setPageCount(value: TemplatePageCount): void {
    if (value === this.pageCount()) {
      return;
    }
    if (value === 1) {
      this.clearFile('BACK');
    }
    this.pageCount.set(value);
    this.clearServerField('pageCount');
  }

  markNameTouched(): void {
    this.nameTouched.set(true);
  }

  markDescriptionTouched(): void {
    this.descriptionTouched.set(true);
  }

  markChangeNotesTouched(): void {
    this.changeNotesTouched.set(true);
  }

  goToStep(value: number): void {
    if (value === 1) {
      this.step.set(1);
      return;
    }
    this.step1Submitted.set(true);
    if (!this.step1Valid()) {
      this.step.set(1);
      return;
    }
    this.step.set(2);
  }

  selectFile(side: TemplatePageSide, file: File | null): void {
    if (!file) {
      this.clearFile(side);
      return;
    }

    const allowed = templateAllowedMimeTypes(this.sourceType());
    const typeIsAllowed = file.type === '' || allowed.includes(file.type);
    if (!typeIsAllowed) {
      this.clearFile(side);
      this.fileError.set({
        side,
        message:
          this.sourceType() === 'PDF'
            ? 'Selecciona un archivo PDF.'
            : 'Selecciona una imagen JPG o PNG.',
      });
      return;
    }

    if (file.size <= 0) {
      this.clearFile(side);
      this.fileError.set({ side, message: 'El archivo está vacío.' });
      return;
    }

    if (file.size > TEMPLATE_MAX_FILE_SIZE_BYTES) {
      this.clearFile(side);
      this.fileError.set({ side, message: 'El archivo no puede superar los 10 MB.' });
      return;
    }

    const previewUrl = this.createPreviewUrl(file);
    if (side === 'FRONT') {
      this.revokeUrl(this.frontPreviewUrl());
      this.frontFile.set(file);
      this.frontPreviewUrl.set(previewUrl);
    } else {
      this.revokeUrl(this.backPreviewUrl());
      this.backFile.set(file);
      this.backPreviewUrl.set(previewUrl);
    }
    this.fileError.set(null);
  }

  clearFile(side: TemplatePageSide): void {
    if (side === 'FRONT') {
      this.revokeUrl(this.frontPreviewUrl());
      this.frontFile.set(null);
      this.frontPreviewUrl.set(null);
    } else {
      this.revokeUrl(this.backPreviewUrl());
      this.backFile.set(null);
      this.backPreviewUrl.set(null);
    }
    this.fileError.set(null);
  }

  /**
   * Archivo que se enviará para cada lado. Con PDF y dos páginas se reutiliza
   * el mismo archivo: el backend toma la página 1 para el anverso y la 2 para
   * el reverso.
   */
  fileFor(side: TemplatePageSide): File | null {
    if (side === 'FRONT') {
      return this.frontFile();
    }
    return this.isPdf() ? this.frontFile() : this.backFile();
  }

  /** Indica si el lado ya se subió correctamente en esta sesión. */
  isSideUploaded(side: TemplatePageSide): boolean {
    return (
      this.uploadedPages().some((page) => page.side === side) ||
      this.confirmedSides().includes(side)
    );
  }

  /** Lados confirmados por el backend sin detalle de página disponible. */
  readonly confirmedOnlySides = computed(() =>
    this.confirmedSides().filter(
      (side) => !this.uploadedPages().some((page) => page.side === side),
    ),
  );

  submit(): void {
    if (this.busy()) {
      return;
    }
    this.step1Submitted.set(true);
    if (!this.step1Valid()) {
      this.step.set(1);
      return;
    }
    if (!this.canSubmit()) {
      return;
    }

    this.error.set(null);
    this.serverFieldErrors.set({});
    this.uploadedPages.set([]);
    this.confirmedSides.set([]);
    this.phase.set('creating');

    this.api.create(this.buildRequest()).subscribe({
      next: (template) => this.created.set(template),
      error: (error: unknown) => this.handleFailure(error),
      complete: () => this.uploadMissingPages(),
    });
  }

  retryUploads(): void {
    if (!this.created()) {
      this.submit();
      return;
    }
    if (this.busy()) {
      return;
    }
    this.error.set(null);
    this.uploadMissingPages();
  }

  reset(): void {
    this.revokePreviews();
    this.step.set(1);
    this.name.set('');
    this.description.set('');
    this.sourceType.set('IMAGE');
    this.pageCount.set(1);
    this.changeNotes.set('');
    this.nameTouched.set(false);
    this.descriptionTouched.set(false);
    this.changeNotesTouched.set(false);
    this.step1Submitted.set(false);
    this.frontFile.set(null);
    this.backFile.set(null);
    this.fileError.set(null);
    this.phase.set('idle');
    this.created.set(null);
    this.uploadedPages.set([]);
    this.confirmedSides.set([]);
    this.error.set(null);
    this.serverFieldErrors.set({});
  }

  private uploadMissingPages(): void {
    const template = this.created();
    if (!template) {
      this.phase.set('idle');
      return;
    }

    const pending = this.requiredSides().filter((side) => !this.isSideUploaded(side));
    if (pending.length === 0) {
      this.finish();
      return;
    }

    from(pending)
      .pipe(
        concatMap((side) => {
          const file = this.fileFor(side);
          if (!file) {
            return throwError(
              () => new Error(`No se encontró el archivo del ${TEMPLATE_PAGE_SIDE_LABELS[side]}`),
            );
          }
          this.phase.set(side === 'FRONT' ? 'uploading-front' : 'uploading-back');
          return this.api.uploadPage(template.version.id, file, side).pipe(
            tap((page) => this.uploadedPages.update((pages) => [...pages, page])),
            catchError((error: unknown) => {
              // Si el servidor ya tenía la página (por ejemplo, se perdió la
              // respuesta de un intento anterior), el lado queda confirmado.
              if (toApiError(error).code === 'TEMPLATE_PAGE_ALREADY_EXISTS') {
                this.confirmedSides.update((sides) => [...sides, side]);
                return of(null);
              }
              return throwError(() => error);
            }),
          );
        }),
      )
      .subscribe({
        error: (error: unknown) => this.handleFailure(error),
        complete: () => this.finish(),
      });
  }

  private finish(): void {
    this.phase.set('success');
    const template = this.created();
    if (template) {
      this.uiState.markCreated(template.name);
    }
  }

  private handleFailure(error: unknown): void {
    const apiError = toApiError(error);
    this.error.set(apiError);
    this.serverFieldErrors.set(apiError.fieldErrors);
    if (!this.created() && Object.keys(apiError.fieldErrors).length > 0) {
      this.step.set(1);
    }
    this.phase.set(this.created() ? 'partial-error' : 'idle');
  }

  private buildRequest(): CreateTemplateRequest {
    const description = this.description().trim();
    const changeNotes = this.changeNotes().trim();
    return {
      name: this.name().trim(),
      description: description || undefined,
      sourceType: this.sourceType(),
      pageCount: this.pageCount(),
      changeNotes: changeNotes || undefined,
    };
  }

  private clearServerField(field: string): void {
    this.serverFieldErrors.update((errors) => {
      if (!(field in errors)) {
        return errors;
      }
      const next = { ...errors };
      delete next[field];
      return next;
    });
  }

  private createPreviewUrl(file: File): string | null {
    if (!file.type.startsWith('image/')) {
      return null;
    }
    if (typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') {
      return null;
    }
    return URL.createObjectURL(file);
  }

  private revokePreviews(): void {
    this.revokeUrl(this.frontPreviewUrl());
    this.revokeUrl(this.backPreviewUrl());
    this.frontPreviewUrl.set(null);
    this.backPreviewUrl.set(null);
  }

  private revokeUrl(url: string | null): void {
    if (url && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
      URL.revokeObjectURL(url);
    }
  }
}
