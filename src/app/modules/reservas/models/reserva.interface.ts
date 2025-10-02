import { Sala } from "../../salas/models/sala.interface";
import { Usuario } from "../../usuarios/models/usuario.interface";

export interface ReservaRequest {
    name: string;
    userId: string;
    salaId: string;
    date: string;
    startTime: string;
    endTime: string;
}

export interface Reserva {
  id: string
  name: string
  userId: string
  salaId: string
  date: string
  startTime: string
  endTime: string
  status: boolean
  createdAt: string
  updatedAt: string
  sala: Sala
  user: Usuario
}