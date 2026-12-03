import { Injectable, signal } from '@angular/core';

/**
 * Estado efímero de la UI de plantillas.
 *
 * <p>Solo vive en memoria: sirve para mostrar un aviso al volver del alta. No
 * sustituye a la persistencia del backend.</p>
 */
@Injectable({ providedIn: 'root' })
export class TemplatesUiStateService {
  private readonly created = signal<string | null>(null);

  /** Nombre de la última plantilla creada, pendiente de anunciar. */
  readonly lastCreatedName = this.created.asReadonly();

  markCreated(name: string): void {
    this.created.set(name);
  }

  clearCreated(): void {
    this.created.set(null);
  }
}
