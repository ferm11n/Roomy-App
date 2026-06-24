import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Sala } from './salas.service';

export interface Reserva {
  id: string;
  sala_id: string;
  usuario_id: string;
  inicio: string;
  fin: string;
  estado: string; // PROGRAMADA, EN_CURSO, TERMINADA, CANCELADA
  titulo?: string;
  descripcion?: string;
  sala?: Sala;
  usuario?: {
    nombre: string;
    email: string;
  };
}


@Injectable({
  providedIn: 'root'
})
export class ReservasService {
  private http = inject(HttpClient);

  getReservas(): Observable<Reserva[]> {
    return this.http.get<Reserva[]>('/api/reservas');
  }

  getReserva(id: string): Observable<Reserva> {
    return this.http.get<Reserva>(`/api/reservas/${id}`);
  }

  createReserva(reserva: { sala_id: string; inicio: string; fin: string }): Observable<Reserva> {
    return this.http.post<Reserva>('/api/reservas', reserva);
  }

  updateReserva(id: string, update: Partial<Reserva>): Observable<Reserva> {
    return this.http.patch<Reserva>(`/api/reservas/${id}`, update);
  }

  deleteReserva(id: string): Observable<any> {
    return this.http.delete<any>(`/api/reservas/${id}`);
  }
}
