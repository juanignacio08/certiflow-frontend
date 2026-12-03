import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Button } from '@openng/optimus-ui/button';
import { IconField } from '@openng/optimus-ui/iconfield';
import { InputIcon } from '@openng/optimus-ui/inputicon';
import { InputText } from '@openng/optimus-ui/inputtext';
import { Message } from '@openng/optimus-ui/message';
import { Paginator } from '@openng/optimus-ui/paginator';
import { Select } from '@openng/optimus-ui/select';
import { Skeleton } from '@openng/optimus-ui/skeleton';
import { TableModule } from '@openng/optimus-ui/table';
import { Tag } from '@openng/optimus-ui/tag';
import { TemplatesUiStateService } from '../../data/templates-ui-state.service';
import {
  TEMPLATE_SORT_OPTIONS,
  TEMPLATE_STATUS_LABELS,
  TEMPLATE_STATUS_SEVERITIES,
  TemplateSort,
  TemplateStatus,
} from '../../models/template';
import { TemplateListStore, TemplateStatusFilter } from './template-list.store';

interface PaginatorPageEvent {
  first?: number;
  rows?: number;
}

interface SelectOption<T> {
  label: string;
  value: T;
}

@Component({
  selector: 'app-template-list-page',
  imports: [
    DatePipe,
    FormsModule,
    Button,
    IconField,
    InputIcon,
    InputText,
    Message,
    Paginator,
    Select,
    Skeleton,
    TableModule,
    Tag,
  ],
  templateUrl: './template-list.page.html',
  styleUrl: './template-list.page.css',
  providers: [TemplateListStore],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TemplateListPage {
  protected readonly store = inject(TemplateListStore);
  protected readonly uiState = inject(TemplatesUiStateService);
  private readonly router = inject(Router);

  protected readonly skeletonRows = [1, 2, 3, 4, 5];

  protected readonly sortOptions = TEMPLATE_SORT_OPTIONS;

  protected readonly statusOptions: SelectOption<TemplateStatusFilter>[] = [
    { label: 'Todas', value: 'ALL' },
    { label: 'Activas', value: 'ACTIVE' },
    { label: 'Archivadas', value: 'ARCHIVED' },
  ];

  protected readonly sizeOptions: SelectOption<number>[] = [
    { label: '10 por página', value: 10 },
    { label: '20 por página', value: 20 },
    { label: '50 por página', value: 50 },
    { label: '100 por página', value: 100 },
  ];

  protected statusLabel(status: TemplateStatus): string {
    return TEMPLATE_STATUS_LABELS[status];
  }

  protected statusSeverity(status: TemplateStatus): 'success' | 'secondary' {
    return TEMPLATE_STATUS_SEVERITIES[status];
  }

  protected onNameInput(event: Event): void {
    this.store.setName((event.target as HTMLInputElement).value);
  }

  protected onStatusChange(status: TemplateStatusFilter): void {
    this.store.setStatus(status);
  }

  protected onSortChange(sort: TemplateSort): void {
    this.store.setSort(sort);
  }

  protected onSizeChange(size: number): void {
    this.store.setSize(size);
  }

  protected onPageChange(event: PaginatorPageEvent): void {
    const size = event.rows ?? this.store.size();
    if (size !== this.store.size()) {
      this.store.setSize(size);
      return;
    }
    this.store.goToPage(Math.floor((event.first ?? 0) / size));
  }

  protected openCreate(): void {
    void this.router.navigateByUrl('/plantillas/nueva');
  }

  protected dismissCreated(): void {
    this.uiState.clearCreated();
  }
}
