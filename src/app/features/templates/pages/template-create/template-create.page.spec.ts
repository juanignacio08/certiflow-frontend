import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { ApiError } from '../../../../core/http/api-error';
import { TemplatesApiService } from '../../data/templates-api.service';
import { TemplatesUiStateService } from '../../data/templates-ui-state.service';
import {
  CreateTemplateRequest,
  TemplateDetail,
  TemplatePageSide,
  UploadedTemplatePage,
} from '../../models/template';
import { TemplateCreatePage } from './template-create.page';
import { TemplateCreateStore } from './template-create.store';

const versionId = '3b53bfcf-3683-4eea-951c-930ddd0c8306';

const templateDetail: TemplateDetail = {
  id: '4320de2e-b3d1-40bf-ba7b-ff783d5a44b8',
  name: 'Diploma 2024',
  description: 'Plantilla base para entrega de diplomas',
  status: 'ACTIVE',
  createdAt: '2026-12-01T23:11:48.346641Z',
  updatedAt: '2026-12-01T23:11:48.346641Z',
  version: {
    id: versionId,
    versionNumber: 1,
    status: 'DRAFT',
    sourceType: 'IMAGE',
    pageCount: 1,
    changeNotes: null,
    createdAt: '2026-12-01T23:11:48.346641Z',
    publishedAt: null,
  },
};

function uploadedPage(side: TemplatePageSide, filename: string): UploadedTemplatePage {
  return {
    id: `page-${side.toLowerCase()}`,
    templateVersionId: versionId,
    pageNumber: side === 'FRONT' ? 1 : 2,
    side,
    sourcePageNumber: side === 'FRONT' ? 1 : 2,
    widthPt: 2000,
    heightPt: 1414,
    createdAt: '2026-12-01T23:18:55.465945Z',
    sourceFile: {
      id: `file-${side.toLowerCase()}`,
      originalFilename: filename,
      mimeType: filename.endsWith('.pdf') ? 'application/pdf' : 'image/png',
      sizeBytes: 1024,
    },
  };
}

function imageFile(name = 'anverso.png'): File {
  return new File([new Uint8Array([1, 2, 3])], name, { type: 'image/png' });
}

function pdfFile(name = 'plantilla.pdf'): File {
  return new File([new Uint8Array([1, 2, 3])], name, { type: 'application/pdf' });
}

class TemplatesApiStub {
  create = vi.fn((_request: CreateTemplateRequest) => of(templateDetail));
  uploadPage = vi.fn((_versionId: string, file: File, side: TemplatePageSide) =>
    of(uploadedPage(side, file.name)),
  );
}

describe('TemplateCreatePage', () => {
  let api: TemplatesApiStub;
  let uiState: TemplatesUiStateService;

  beforeEach(async () => {
    api = new TemplatesApiStub();

    await TestBed.configureTestingModule({
      imports: [TemplateCreatePage],
      providers: [provideRouter([]), { provide: TemplatesApiService, useValue: api }],
    }).compileComponents();

    uiState = TestBed.inject(TemplatesUiStateService);
    uiState.clearCreated();
  });

  function createFixture() {
    const fixture = TestBed.createComponent(TemplateCreatePage);
    const store = fixture.debugElement.injector.get(TemplateCreateStore);
    return { fixture, store };
  }

  it('no crea la plantilla si el nombre está vacío', async () => {
    const { fixture, store } = createFixture();

    store.setName('   ');
    store.submit();
    await fixture.whenStable();

    expect(api.create).not.toHaveBeenCalled();
    expect(api.uploadPage).not.toHaveBeenCalled();
    expect(store.step()).toBe(1);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      'El nombre de la plantilla es obligatorio',
    );
  });

  it('crea la plantilla y sube el anverso', async () => {
    const { fixture, store } = createFixture();
    const file = imageFile();

    store.setName('  Diploma 2024  ');
    store.setDescription('  Plantilla base  ');
    store.selectFile('FRONT', file);
    store.submit();
    await fixture.whenStable();

    expect(api.create).toHaveBeenCalledWith({
      name: 'Diploma 2024',
      description: 'Plantilla base',
      sourceType: 'IMAGE',
      pageCount: 1,
      changeNotes: undefined,
    });
    expect(api.uploadPage).toHaveBeenCalledTimes(1);
    expect(api.uploadPage).toHaveBeenCalledWith(versionId, file, 'FRONT');

    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Plantilla creada');
    expect(text).toContain('Anverso · página 1');
    expect(text).toContain('2000 × 1414 pt');
    expect(uiState.lastCreatedName()).toBe('Diploma 2024');
  });

  it('sube anverso y reverso cuando la plantilla tiene dos páginas', async () => {
    const { fixture, store } = createFixture();
    const front = imageFile('anverso.png');
    const back = imageFile('reverso.png');

    store.setName('Certificado de dos caras');
    store.setPageCount(2);
    store.selectFile('FRONT', front);
    store.selectFile('BACK', back);
    store.submit();
    await fixture.whenStable();

    expect(api.uploadPage).toHaveBeenCalledTimes(2);
    expect(api.uploadPage).toHaveBeenNthCalledWith(1, versionId, front, 'FRONT');
    expect(api.uploadPage).toHaveBeenNthCalledWith(2, versionId, back, 'BACK');
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Reverso · página 2');
  });

  it('reutiliza el mismo PDF para el anverso y el reverso', async () => {
    const { fixture, store } = createFixture();
    const file = pdfFile();

    api.uploadPage.mockImplementation((_versionId, uploaded, side) =>
      of(uploadedPage(side, uploaded.name)),
    );

    store.setName('Certificado PDF');
    store.setSourceType('PDF');
    store.setPageCount(2);
    store.selectFile('FRONT', file);
    store.submit();
    await fixture.whenStable();

    expect(api.uploadPage).toHaveBeenCalledTimes(2);
    expect(api.uploadPage).toHaveBeenNthCalledWith(1, versionId, file, 'FRONT');
    expect(api.uploadPage).toHaveBeenNthCalledWith(2, versionId, file, 'BACK');
  });

  it('permite reintentar la subida sin volver a crear la plantilla', async () => {
    const { fixture, store } = createFixture();
    const file = imageFile();

    api.uploadPage.mockReturnValueOnce(
      throwError(() => new ApiError('No pudimos conectar con el servidor.', { status: 0 })),
    );

    store.setName('Diploma 2024');
    store.selectFile('FRONT', file);
    store.submit();
    await fixture.whenStable();

    expect(api.create).toHaveBeenCalledTimes(1);
    expect(api.uploadPage).toHaveBeenCalledTimes(1);
    expect(store.partial()).toBe(true);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      'La plantilla se creó, pero faltan páginas',
    );

    store.retryUploads();
    await fixture.whenStable();

    expect(api.create).toHaveBeenCalledTimes(1);
    expect(api.uploadPage).toHaveBeenCalledTimes(2);
    expect(store.success()).toBe(true);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Plantilla creada');
  });

  it('en un reintento solo vuelve a subir el lado pendiente', async () => {
    const { fixture, store } = createFixture();
    const front = imageFile('anverso.png');
    const back = imageFile('reverso.png');

    api.uploadPage
      .mockImplementationOnce((_versionId, file, side) => of(uploadedPage(side, file.name)))
      .mockReturnValueOnce(
        throwError(() => new ApiError('No pudimos conectar con el servidor.', { status: 0 })),
      );

    store.setName('Certificado de dos caras');
    store.setPageCount(2);
    store.selectFile('FRONT', front);
    store.selectFile('BACK', back);
    store.submit();
    await fixture.whenStable();

    expect(api.uploadPage).toHaveBeenCalledTimes(2);
    expect(store.partial()).toBe(true);
    expect(store.isSideUploaded('FRONT')).toBe(true);
    expect(store.isSideUploaded('BACK')).toBe(false);

    store.retryUploads();
    await fixture.whenStable();

    expect(api.uploadPage).toHaveBeenCalledTimes(3);
    expect(api.uploadPage).toHaveBeenNthCalledWith(1, versionId, front, 'FRONT');
    expect(api.uploadPage).toHaveBeenNthCalledWith(2, versionId, back, 'BACK');
    expect(api.uploadPage).toHaveBeenNthCalledWith(3, versionId, back, 'BACK');
    expect(store.success()).toBe(true);
  });

  it('continúa si el backend confirma que el lado ya existía', async () => {
    const { fixture, store } = createFixture();
    const front = imageFile('anverso.png');
    const back = imageFile('reverso.png');

    api.uploadPage
      .mockImplementationOnce((_versionId, file, side) => of(uploadedPage(side, file.name)))
      .mockReturnValueOnce(
        throwError(
          () =>
            new ApiError('Ya existe una página para el lado BACK', {
              status: 409,
              code: 'TEMPLATE_PAGE_ALREADY_EXISTS',
            }),
        ),
      );

    store.setName('Certificado ya subido');
    store.setPageCount(2);
    store.selectFile('FRONT', front);
    store.selectFile('BACK', back);
    store.submit();
    await fixture.whenStable();

    expect(store.success()).toBe(true);
    expect(store.isSideUploaded('FRONT')).toBe(true);
    expect(store.isSideUploaded('BACK')).toBe(true);
    expect(store.confirmedOnlySides()).toEqual(['BACK']);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      'Reverso · ya registrado en la versión',
    );
  });

  it('muestra los errores de validación devueltos por el backend', async () => {
    const { fixture, store } = createFixture();

    api.create.mockReturnValue(
      throwError(
        () =>
          new ApiError('La solicitud contiene datos inválidos', {
            status: 400,
            code: 'VALIDATION_ERROR',
            fieldErrors: { name: 'El nombre de la plantilla ya está en uso' },
          }),
      ),
    );

    store.setName('Duplicada');
    store.selectFile('FRONT', imageFile());
    store.submit();
    await fixture.whenStable();

    expect(api.uploadPage).not.toHaveBeenCalled();
    expect(store.step()).toBe(1);

    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('No pudimos crear la plantilla');
    expect(text).toContain('El nombre de la plantilla ya está en uso');
  });

  it('muestra el paso de archivos con el selector de anverso', async () => {
    const { fixture, store } = createFixture();

    store.setName('Diploma 2024');
    store.goToStep(2);
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    const text = element.textContent ?? '';
    expect(store.step()).toBe(2);
    expect(element.querySelector('app-template-file-field')).toBeTruthy();
    expect(text).toContain('Anverso');
    expect(text).toContain('Crear plantilla');
  });

  it('rechaza archivos que no corresponden al tipo de origen', () => {
    const { store } = createFixture();
    const file = new File(['%PDF'], 'documento.pdf', { type: 'application/pdf' });

    store.selectFile('FRONT', file);

    expect(store.frontFile()).toBeNull();
    expect(store.frontFileError()).toContain('Selecciona una imagen JPG o PNG');
  });

  it('rechaza archivos que superan el tamaño máximo', () => {
    const { store } = createFixture();
    const file = {
      name: 'enorme.png',
      size: 11 * 1024 * 1024,
      type: 'image/png',
    } as File;

    store.selectFile('FRONT', file);

    expect(store.frontFile()).toBeNull();
    expect(store.frontFileError()).toContain('10 MB');
  });
});
