import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { PageResponse } from '../../../core/models/page-response';
import {
  CreateTemplateRequest,
  ListTemplatesParams,
  TemplateDetail,
  TemplatePageSide,
  TemplateSummary,
  UploadedTemplatePage,
} from '../models/template';

/**
 * Cliente HTTP del recurso de plantillas.
 */
@Injectable({ providedIn: 'root' })
export class TemplatesApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/templates`;

  /**
   * Lista plantillas con filtros dinámicos y paginación.
   */
  list(params: ListTemplatesParams = {}): Observable<PageResponse<TemplateSummary>> {
    let httpParams = new HttpParams();

    const name = params.name?.trim();
    if (name) {
      httpParams = httpParams.set('name', name);
    }
    if (params.status) {
      httpParams = httpParams.set('status', params.status);
    }
    if (params.page !== undefined) {
      httpParams = httpParams.set('page', params.page);
    }
    if (params.size !== undefined) {
      httpParams = httpParams.set('size', params.size);
    }
    if (params.sort) {
      httpParams = httpParams.set('sort', params.sort);
    }

    return this.http.get<PageResponse<TemplateSummary>>(this.baseUrl, { params: httpParams });
  }

  /**
   * Crea una plantilla con su primera versión en borrador.
   */
  create(request: CreateTemplateRequest): Observable<TemplateDetail> {
    return this.http.post<TemplateDetail>(this.baseUrl, request);
  }

  /**
   * Sube el archivo origen de una página de la versión.
   *
   * <p>No se fija `Content-Type`: el navegador debe añadir el boundary del
   * formulario multipart.</p>
   */
  uploadPage(
    versionId: string,
    file: File,
    side: TemplatePageSide,
  ): Observable<UploadedTemplatePage> {
    const body = new FormData();
    body.append('file', file, file.name);
    body.append('side', side);

    return this.http.post<UploadedTemplatePage>(`${this.baseUrl}/${versionId}/pages`, body);
  }
}
