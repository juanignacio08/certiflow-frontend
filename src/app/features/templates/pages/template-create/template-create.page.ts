import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Button } from '@openng/optimus-ui/button';
import { InputText } from '@openng/optimus-ui/inputtext';
import { Message } from '@openng/optimus-ui/message';
import { Select } from '@openng/optimus-ui/select';
import { Step, StepList, StepPanel, StepPanels, Stepper } from '@openng/optimus-ui/stepper';
import { Tag } from '@openng/optimus-ui/tag';
import { Textarea } from '@openng/optimus-ui/textarea';
import {
  TEMPLATE_NAME_MAX_LENGTH,
  TEMPLATE_PAGE_COUNT_OPTIONS,
  TEMPLATE_PAGE_SIDE_LABELS,
  TEMPLATE_SOURCE_TYPE_LABELS,
  TEMPLATE_SOURCE_TYPE_OPTIONS,
  TEMPLATE_STATUS_LABELS,
  TEMPLATE_TEXT_MAX_LENGTH,
  TEMPLATE_VERSION_STATUS_LABELS,
  TemplatePageCount,
  TemplatePageSide,
  TemplateSourceType,
  templateAcceptedMimeTypes,
} from '../../models/template';
import { TemplateCreateStore } from './template-create.store';
import { TemplateFileField } from './template-file-field';

@Component({
  selector: 'app-template-create-page',
  imports: [
    FormsModule,
    RouterLink,
    Button,
    InputText,
    Message,
    Select,
    Step,
    StepList,
    StepPanel,
    StepPanels,
    Stepper,
    Tag,
    Textarea,
    TemplateFileField,
  ],
  templateUrl: './template-create.page.html',
  styleUrl: './template-create.page.css',
  providers: [TemplateCreateStore],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TemplateCreatePage {
  protected readonly store = inject(TemplateCreateStore);
  private readonly router = inject(Router);

  protected readonly sourceTypeOptions = TEMPLATE_SOURCE_TYPE_OPTIONS;
  protected readonly pageCountOptions = TEMPLATE_PAGE_COUNT_OPTIONS;
  protected readonly sourceTypeLabels = TEMPLATE_SOURCE_TYPE_LABELS;
  protected readonly versionStatusLabels = TEMPLATE_VERSION_STATUS_LABELS;
  protected readonly pageSideLabels = TEMPLATE_PAGE_SIDE_LABELS;
  protected readonly templateStatusLabels = TEMPLATE_STATUS_LABELS;

  protected readonly nameMaxLength = TEMPLATE_NAME_MAX_LENGTH;
  protected readonly textMaxLength = TEMPLATE_TEXT_MAX_LENGTH;

  protected readonly acceptedMimeTypes = computed(() =>
    templateAcceptedMimeTypes(this.store.sourceType()),
  );

  protected onNameInput(event: Event): void {
    this.store.setName((event.target as HTMLInputElement).value);
  }

  protected onDescriptionInput(event: Event): void {
    this.store.setDescription((event.target as HTMLTextAreaElement).value);
  }

  protected onChangeNotesInput(event: Event): void {
    this.store.setChangeNotes((event.target as HTMLTextAreaElement).value);
  }

  protected onSourceTypeChange(value: TemplateSourceType): void {
    this.store.setSourceType(value);
  }

  protected onPageCountChange(value: TemplatePageCount): void {
    this.store.setPageCount(value);
  }

  protected onStepChange(value: number | undefined): void {
    if (value !== undefined) {
      this.store.goToStep(value);
    }
  }

  protected onFileSelected(side: TemplatePageSide, file: File): void {
    this.store.selectFile(side, file);
  }

  protected onRemoveFile(side: TemplatePageSide): void {
    this.store.clearFile(side);
  }

  protected submit(): void {
    this.store.submit();
  }

  protected retry(): void {
    this.store.retryUploads();
  }

  protected reset(): void {
    this.store.reset();
  }

  protected goToList(): void {
    void this.router.navigateByUrl('/plantillas');
  }
}
