import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface PdfRequest {
  title: string;
  content: string;
}

@Injectable({
  providedIn: 'root',
})
export class PdfApi {
  private readonly url = `${environment.apiBaseUrl}/api/pdf/generate`;

  constructor(private http: HttpClient) {}

  generatePdf(req: PdfRequest): Observable<Blob> {
    return this.http.post(this.url, req, { responseType: 'blob' });
  }
}
