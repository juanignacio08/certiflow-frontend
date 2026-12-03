import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

/**
 * Selector de un archivo con vista previa para imágenes y ficha para PDF.
 */
@Component({
  selector: 'app-template-file-field',
  template: `
    <div
      class="rounded-2xl border border-dashed px-4 py-4 transition"
      [class.border-slate-300]="!file()"
      [class.bg-slate-50]="!file()"
      [class.bg-white]="!!file()"
      [class.border-red-300]="!!error()"
    >
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p class="text-sm font-semibold text-slate-800">{{ label() }}</p>
          @if (hint()) {
            <p class="mt-1 text-xs text-slate-500">{{ hint() }}</p>
          }
        </div>
        <label
          class="inline-flex cursor-pointer items-center gap-2 rounded-full border border-slate-300 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-700 transition hover:border-brand-300 hover:text-brand-700 focus-within:ring-2 focus-within:ring-brand-200"
          [class.pointer-events-none]="disabled() || locked()"
          [class.opacity-60]="disabled() || locked()"
        >
          <input
            type="file"
            class="sr-only"
            [accept]="accept()"
            [disabled]="disabled() || locked()"
            (change)="onFileChange($event)"
          />
          {{ locked() ? 'Archivo subido' : file() ? 'Cambiar archivo' : 'Seleccionar archivo' }}
        </label>
      </div>

      @if (file(); as selected) {
        <div class="mt-4 flex items-center gap-4">
          @if (previewUrl(); as url) {
            <img
              [src]="url"
              alt=""
              class="size-16 shrink-0 rounded-xl border border-slate-200 object-cover"
            />
          } @else {
            <span
              class="flex size-16 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-500"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" class="size-7">
                <path
                  d="M8 4h6l4 4v12H8z"
                  stroke="currentColor"
                  stroke-width="1.6"
                  stroke-linejoin="round"
                />
                <path
                  d="M14 4v4h4"
                  stroke="currentColor"
                  stroke-width="1.6"
                  stroke-linejoin="round"
                />
              </svg>
            </span>
          }
          <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-medium text-slate-900">{{ selected.name }}</p>
            <p class="mt-0.5 text-xs text-slate-500">{{ formatFileSize(selected.size) }}</p>
          </div>
          @if (locked()) {
            <span
              class="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700"
            >
              Ya subida
            </span>
          } @else {
            <button
              type="button"
              class="rounded-full px-3 py-1 text-xs font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
              (click)="remove.emit()"
            >
              Quitar
            </button>
          }
        </div>
      }

      @if (error(); as message) {
        <p class="mt-3 text-sm text-red-600" role="alert">{{ message }}</p>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TemplateFileField {
  readonly label = input.required<string>();
  readonly hint = input('');
  readonly accept = input('image/jpeg,image/png');
  readonly file = input<File | null>(null);
  readonly previewUrl = input<string | null>(null);
  readonly error = input<string | null>(null);
  readonly disabled = input(false);
  /** El lado ya se subió: no se puede reemplazar mientras dure la sesión. */
  readonly locked = input(false);

  readonly fileSelected = output<File>();
  readonly remove = output<void>();

  protected formatFileSize(bytes: number): string {
    if (bytes < 1024) {
      return `${bytes} B`;
    }
    const kilobytes = bytes / 1024;
    if (kilobytes < 1024) {
      return `${formatNumber(kilobytes)} KB`;
    }
    return `${formatNumber(kilobytes / 1024)} MB`;
  }

  protected onFileChange(event: Event): void {
    const inputElement = event.target as HTMLInputElement;
    const file = inputElement.files?.[0] ?? null;
    inputElement.value = '';
    if (file) {
      this.fileSelected.emit(file);
    }
  }
}

function formatNumber(value: number): string {
  return value >= 10 ? Math.round(value).toString() : value.toFixed(1).replace('.', ',');
}
