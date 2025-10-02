import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { Usuario, UsuarioRequest } from "../models/usuario.interface";
import { Observable } from "rxjs";
import { ApiResponse } from "../../../utils/response.interface";
import { environment } from "../../../../environments/environment";

@Injectable({
  providedIn: 'root'
})
export class UsuarioService {
  private readonly _http = inject(HttpClient);
 
  constructor() { }

  createUsuario(usuario: UsuarioRequest): Observable<ApiResponse> {
    return this._http.post<ApiResponse>(`${environment.API_URL}users`, usuario);
  }

  updateUsuario(id: string, usuario: UsuarioRequest): Observable<ApiResponse> {
    return this._http.patch<ApiResponse>(`${environment.API_URL}users/${id}`, usuario);
  }

  getUsuario(id: string): Observable<Usuario> {
    return this._http.get<Usuario>(`${environment.API_URL}users/${id}`);
  }

  getUsuarios(): Observable<Usuario[]> {
    return this._http.get<Usuario[]>(`${environment.API_URL}users`);
  }

  getActiveUsuarioSelect(): Observable<Usuario[]> {
    return this._http.get<Usuario[]>(`${environment.API_URL}users/actives`);
  }

  inactiveOrActiveUsuario(id: string, status: boolean): Observable<ApiResponse> {
    return this._http.patch<ApiResponse>(`${environment.API_URL}users/inactivoOrActivo/${id}`, { status });
  }
}