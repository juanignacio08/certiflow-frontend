import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../../environments/environment';
import { PageResponse } from '../../../core/models/page-response';
import {
  CreateTemplateRequest,
  TemplateDetail,
  TemplateSummary,
  UploadedTemplatePage,
} from '../models/template';
import { TemplatesApiService } from './templates-api.service';

describe('TemplatesApiService', () => {
  const url = `${environment.apiBaseUrl}/templates`;

  const page: PageResponse<TemplateSummary> = {
    content: [
      {
        id: '4320de2e-b3d1-40bf-ba7b-ff783d5a44b8',
        name: 'Plantilla Diploma de egresados 2024',
        description: 'Plantilla base para entrega de diplomas de la promocion 2024',
        status: 'ACTIVE',
        createdAt: '2026-12-01T23:11:48.346641Z',
        updatedAt: '2026-12-01T23:11:48.346641Z',
      },
    ],
    page: 0,
    size: 10,
    totalElements: 1,
    totalPages: 1,
    hasNext: false,
    hasPrevious: false,
  };

  let service: TemplatesApiService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(TemplatesApiService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('consulta el listado con paginación y orden', () => {
    let received: PageResponse<TemplateSummary> | undefined;
    service.list({ page: 0, size: 10, sort: 'createdAt,desc' }).subscribe((value) => {
      received = value;
    });

    const request = httpTesting.expectOne((candidate) => candidate.url === url);
    expect(request.request.method).toBe('GET');
    expect(request.request.params.get('page')).toBe('0');
    expect(request.request.params.get('size')).toBe('10');
    expect(request.request.params.get('sort')).toBe('createdAt,desc');
    expect(request.request.params.has('name')).toBe(false);
    expect(request.request.params.has('status')).toBe(false);

    request.flush(page);
    expect(received).toEqual(page);
  });

  it('envía los filtros activos y recorta el nombre', () => {
    service.list({ name: '  Diploma  ', status: 'ARCHIVED', page: 2, size: 20 }).subscribe();

    const request = httpTesting.expectOne((candidate) => candidate.url === url);
    expect(request.request.params.get('name')).toBe('Diploma');
    expect(request.request.params.get('status')).toBe('ARCHIVED');
    expect(request.request.params.get('page')).toBe('2');
    expect(request.request.params.get('size')).toBe('20');
    expect(request.request.params.has('sort')).toBe(false);

    request.flush({ ...page, content: [] });
  });

  it('omite el nombre cuando solo contiene espacios', () => {
    service.list({ name: '   ', page: 0, size: 10 }).subscribe();

    const request = httpTesting.expectOne((candidate) => candidate.url === url);
    expect(request.request.params.has('name')).toBe(false);

    request.flush({ ...page, content: [] });
  });

  it('crea una plantilla con POST JSON', () => {
    const body: CreateTemplateRequest = {
      name: 'Plantilla Diploma de egresados 2024',
      description: 'Plantilla base para entrega de diplomas',
      sourceType: 'IMAGE',
      pageCount: 1,
      changeNotes: 'Versión inicial',
    };
    const detail: TemplateDetail = {
      id: '4320de2e-b3d1-40bf-ba7b-ff783d5a44b8',
      name: body.name,
      description: body.description ?? null,
      status: 'ACTIVE',
      createdAt: '2026-12-01T23:11:48.346641Z',
      updatedAt: '2026-12-01T23:11:48.346641Z',
      version: {
        id: '3b53bfcf-3683-4eea-951c-930ddd0c8306',
        versionNumber: 1,
        status: 'DRAFT',
        sourceType: 'IMAGE',
        pageCount: 1,
        changeNotes: body.changeNotes ?? null,
        createdAt: '2026-12-01T23:11:48.346641Z',
        publishedAt: null,
      },
    };
    let received: TemplateDetail | undefined;

    service.create(body).subscribe((value) => {
      received = value;
    });

    const request = httpTesting.expectOne(url);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(body);

    request.flush(detail);
    expect(received).toEqual(detail);
  });

  it('sube una página como formulario multipart', () => {
    const file = new File([new Uint8Array([1, 2, 3])], 'anverso.png', { type: 'image/png' });
    const uploaded: UploadedTemplatePage = {
      id: '0d0aa47c-c5df-4166-9ffa-a88fae8e113f',
      templateVersionId: '3b53bfcf-3683-4eea-951c-930ddd0c8306',
      pageNumber: 1,
      side: 'FRONT',
      sourcePageNumber: 1,
      widthPt: 2000,
      heightPt: 1414,
      createdAt: '2026-12-01T23:18:55.465945Z',
      sourceFile: {
        id: '92e1064b-fdd4-456d-a5fd-332112345680',
        originalFilename: 'anverso.png',
        mimeType: 'image/png',
        sizeBytes: 3,
      },
    };
    let received: UploadedTemplatePage | undefined;

    service.uploadPage('3b53bfcf-3683-4eea-951c-930ddd0c8306', file, 'FRONT').subscribe((value) => {
      received = value;
    });

    const request = httpTesting.expectOne(`${url}/3b53bfcf-3683-4eea-951c-930ddd0c8306/pages`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toBeInstanceOf(FormData);

    const form = request.request.body as FormData;
    expect(form.get('side')).toBe('FRONT');
    expect((form.get('file') as File).name).toBe('anverso.png');
    expect(request.request.headers.has('Content-Type')).toBe(false);

    request.flush(uploaded);
    expect(received).toEqual(uploaded);
  });
});
