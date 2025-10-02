import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { Reserva, ReservaRequest } from "../models/reserva.interface";
import { ApiResponse } from "../../../utils/response.interface";
import { environment } from "../../../../environments/environment";
import { Observable } from "rxjs";

@Injectable({
  providedIn: 'root'
})
export class ReservaService {
  private readonly _http = inject(HttpClient);
 
  constructor() { }

  createReserva(reserva: ReservaRequest): Observable<ApiResponse> {
    return this._http.post<ApiResponse>(`${environment.API_URL}reservas`, reserva);
  }

  updateReserva(id: string, reserva: ReservaRequest): Observable<ApiResponse> {
    return this._http.patch<ApiResponse>(`${environment.API_URL}reservas/${id}`, reserva);
  }

  getReserva(id: string): Observable<Reserva> {
    return this._http.get<Reserva>(`${environment.API_URL}reservas/${id}`);
  }

  getReservas(): Observable<Reserva[]> {
    return this._http.get<Reserva[]>(`${environment.API_URL}reservas`);
  }

  inactiveOrActiveReserva(id: string, status: boolean): Observable<ApiResponse> {
    return this._http.patch<ApiResponse>(`${environment.API_URL}reservas/inactivoOrActivo/${id}`, { status });
  }
}