import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { ApiError } from '../../../../core/http/api-error';
import { PageResponse } from '../../../../core/models/page-response';
import { TemplatesApiService } from '../../data/templates-api.service';
import { TemplatesUiStateService } from '../../data/templates-ui-state.service';
import { ListTemplatesParams, TemplateSummary } from '../../models/template';
import { TemplateListPage } from './template-list.page';
import { TemplateListStore } from './template-list.store';

const templates: TemplateSummary[] = [
  {
    id: '4320de2e-b3d1-40bf-ba7b-ff783d5a44b8',
    name: 'Plantilla Diploma de egresados 2024',
    description: 'Plantilla base para entrega de diplomas',
    status: 'ACTIVE',
    createdAt: '2026-12-01T23:11:48.346641Z',
    updatedAt: '2026-12-02T10:00:00.000000Z',
  },
  {
    id: '8ac1f2e4-0d5b-4c6a-9e7f-1a2b3c4d5e6f',
    name: 'Plantilla Reconocimiento',
    description: null,
    status: 'ARCHIVED',
    createdAt: '2026-11-20T08:00:00.000000Z',
    updatedAt: '2026-11-21T09:30:00.000000Z',
  },
];

function pageOf(content: TemplateSummary[]): PageResponse<TemplateSummary> {
  return {
    content,
    page: 0,
    size: 10,
    totalElements: content.length,
    totalPages: content.length > 0 ? 1 : 0,
    hasNext: false,
    hasPrevious: false,
  };
}

class TemplatesApiStub {
  list = vi.fn((_params: ListTemplatesParams) => of(pageOf(templates)));
}

describe('TemplateListPage', () => {
  let api: TemplatesApiStub;

  beforeEach(async () => {
    api = new TemplatesApiStub();

    await TestBed.configureTestingModule({
      imports: [TemplateListPage],
      providers: [provideRouter([]), { provide: TemplatesApiService, useValue: api }],
    }).compileComponents();
  });

  it('lista las plantillas con los parámetros por defecto', async () => {
    const fixture = TestBed.createComponent(TemplateListPage);
    await fixture.whenStable();

    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Plantilla Diploma de egresados 2024');
    expect(text).toContain('Plantilla Reconocimiento');
    expect(api.list).toHaveBeenCalledWith({
      name: undefined,
      status: undefined,
      page: 0,
      size: 10,
      sort: 'createdAt,desc',
    });
  });

  it('muestra el estado vacío cuando no hay plantillas', async () => {
    api.list.mockReturnValue(of(pageOf([])));

    const fixture = TestBed.createComponent(TemplateListPage);
    await fixture.whenStable();

    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      'Aún no hay plantillas registradas',
    );
  });

  it('muestra el error y permite reintentar', async () => {
    api.list.mockReturnValue(
      throwError(() => new ApiError('No pudimos conectar con el servidor.', { status: 0 })),
    );

    const fixture = TestBed.createComponent(TemplateListPage);
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('No pudimos cargar las plantillas');
    expect(element.textContent).toContain('No pudimos conectar con el servidor.');

    const callsBeforeRetry = api.list.mock.calls.length;
    const retryButton = element.querySelector('p-message p-button button');
    retryButton?.dispatchEvent(new MouseEvent('click'));
    await fixture.whenStable();

    expect(api.list.mock.calls.length).toBeGreaterThan(callsBeforeRetry);
  });

  it('vuelve a consultar al cambiar el filtro de estado', async () => {
    const fixture = TestBed.createComponent(TemplateListPage);
    await fixture.whenStable();

    const store = fixture.debugElement.injector.get(TemplateListStore);
    store.setStatus('ACTIVE');
    await fixture.whenStable();

    expect(api.list).toHaveBeenLastCalledWith({
      name: undefined,
      status: 'ACTIVE',
      page: 0,
      size: 10,
      sort: 'createdAt,desc',
    });
  });

  it('muestra el acceso al alta y el aviso de plantilla creada', async () => {
    TestBed.inject(TemplatesUiStateService).markCreated('Diploma 2024');

    const fixture = TestBed.createComponent(TemplateListPage);
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('Nueva plantilla');
    expect(element.textContent).toContain('La plantilla «Diploma 2024» se creó correctamente.');
  });
});
