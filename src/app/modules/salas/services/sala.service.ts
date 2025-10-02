import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs'; 
import { Sala, SalaRequest } from '../models/sala.interface';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { ApiResponse } from '../../../utils/response.interface';

@Injectable({
  providedIn: 'root'
})
export class SalaService {
  private readonly _http = inject(HttpClient);
 
  constructor() { }
 
  createSala(sala: SalaRequest): Observable<ApiResponse> {
    return this._http.post<ApiResponse>(`${environment.API_URL}salas`, sala);
  }

  updateSala(id: string, sala: SalaRequest): Observable<ApiResponse> {
    return this._http.patch<ApiResponse>(`${environment.API_URL}salas/${id}`, sala);
  }

  listSalas(): Observable<Sala[]> {
    return this._http.get<Sala[]>(`${environment.API_URL}salas`);
  }

  getSala(id: string): Observable<Sala> {
    return this._http.get<Sala>(`${environment.API_URL}salas/${id}`);
  }

  inactiveOrActiveSala(id: string, status: boolean): Observable<ApiResponse> {
    return this._http.patch<ApiResponse>(`${environment.API_URL}salas/inactivoOrActivo/${id}`, { status });
  }

  getActiveSalaSelect(): Observable<Sala[]> {
    return this._http.get<Sala[]>(`${environment.API_URL}salas/actives`);
  }
}