import { computed, inject, Injectable, signal } from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged, startWith, Subject } from 'rxjs';
import { ApiError, toApiError } from '../../../../core/http/api-error';
import { TemplatesApiService } from '../../data/templates-api.service';
import { ListTemplatesParams, TemplateSort, TemplateStatus } from '../../models/template';

export type TemplateStatusFilter = TemplateStatus | 'ALL';

const DEFAULT_SORT: TemplateSort = 'createdAt,desc';
const DEFAULT_SIZE = 10;
const NAME_DEBOUNCE_MS = 300;

/**
 * Estado del listado de plantillas: filtros, orden, paginación y petición.
 */
@Injectable()
export class TemplateListStore {
  private readonly api = inject(TemplatesApiService);

  private readonly nameInput$ = new Subject<string>();
  private readonly debouncedName = toSignal(
    this.nameInput$.pipe(debounceTime(NAME_DEBOUNCE_MS), distinctUntilChanged(), startWith('')),
    { initialValue: '' },
  );

  /** Valor visible del campo de búsqueda (inmediato, sin debounce). */
  readonly nameInput = signal('');
  readonly status = signal<TemplateStatusFilter>('ALL');
  readonly sort = signal<TemplateSort>(DEFAULT_SORT);
  readonly page = signal(0);
  readonly size = signal(DEFAULT_SIZE);

  readonly hasFilters = computed(
    () => this.nameInput().trim().length > 0 || this.status() !== 'ALL',
  );

  private readonly query = computed<ListTemplatesParams>(() => {
    const status = this.status();
    return {
      name: this.debouncedName().trim() || undefined,
      status: status === 'ALL' ? undefined : status,
      page: this.page(),
      size: this.size(),
      sort: this.sort(),
    };
  });

  private readonly result = rxResource({
    params: () => this.query(),
    stream: ({ params }) => this.api.list(params),
  });

  private readonly pageData = computed(() =>
    this.result.hasValue() ? this.result.value() : undefined,
  );

  readonly templates = computed(() => this.pageData()?.content ?? []);
  readonly totalElements = computed(() => this.pageData()?.totalElements ?? 0);
  readonly totalPages = computed(() => this.pageData()?.totalPages ?? 0);
  readonly isLoading = computed(() => this.result.isLoading());
  readonly error = computed<ApiError | null>(() => {
    const error = this.result.error();
    return error ? toApiError(error) : null;
  });
  readonly isEmpty = computed(
    () => !this.isLoading() && !this.error() && this.totalElements() === 0,
  );

  setName(value: string): void {
    this.nameInput.set(value);
    this.nameInput$.next(value);
    this.page.set(0);
  }

  setStatus(value: TemplateStatusFilter): void {
    this.status.set(value);
    this.page.set(0);
  }

  setSort(value: TemplateSort): void {
    this.sort.set(value);
    this.page.set(0);
  }

  setSize(value: number): void {
    this.size.set(value);
    this.page.set(0);
  }

  goToPage(page: number): void {
    this.page.set(Math.max(0, page));
  }

  clearFilters(): void {
    this.nameInput.set('');
    this.nameInput$.next('');
    this.status.set('ALL');
    this.page.set(0);
  }

  reload(): void {
    this.result.reload();
  }
}
