import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Noticia } from './news.model';
import { injectApiEndpoint } from '@core/config/api.tokens';

@Injectable({
  providedIn: 'root',
})
export class FeedApiService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = injectApiEndpoint('feed');

  getNoticias(): Observable<Noticia[]> {
    return this.http.get<Noticia[]>(`${this.apiUrl}/all`);
  }

  getNoticiaById(id: number): Observable<Noticia> {
    return this.http.get<Noticia>(`${this.apiUrl}/noticia/${id}`);
  }

  createNoticia(noticia: Omit<Noticia, 'id'>): Observable<Noticia> {
    return this.http.post<Noticia>(`${this.apiUrl}/crear`, noticia);
  }

  deleteNoticia(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
