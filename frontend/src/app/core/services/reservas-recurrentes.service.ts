import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Sala } from './salas.service';

export interface ReservaRecurrente {
  id: string;
  sala_id: string;
  usuario_id: string;
  dia_semana: number; // 0 = Domingo, 1 = Lunes, etc.
  hora_inicio: string; // HH:MM
  hora_fin: string; // HH:MM
  titulo: string;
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
export class ReservasRecurrentesService {
  private http = inject(HttpClient);

  getReservasRecurrentes(): Observable<ReservaRecurrente[]> {
    return this.http.get<ReservaRecurrente[]>('/api/reservas-recurrentes');
  }

  getReservasRecurrentesBySala(salaId: string): Observable<ReservaRecurrente[]> {
    return this.http.get<ReservaRecurrente[]>(`/api/reservas-recurrentes/sala/${salaId}`);
  }

  getReservaRecurrente(id: string): Observable<ReservaRecurrente> {
    return this.http.get<ReservaRecurrente>(`/api/reservas-recurrentes/${id}`);
  }

  createReservaRecurrente(reserva: Omit<ReservaRecurrente, 'id' | 'usuario_id'>): Observable<ReservaRecurrente> {
    return this.http.post<ReservaRecurrente>('/api/reservas-recurrentes', {
      ...reserva,
      dia_semana: Number(reserva.dia_semana)
    });
  }

  updateReservaRecurrente(id: string, update: Partial<ReservaRecurrente>): Observable<ReservaRecurrente> {
    return this.http.patch<ReservaRecurrente>(`/api/reservas-recurrentes/${id}`, {
      ...update,
      dia_semana: update.dia_semana !== undefined ? Number(update.dia_semana) : undefined
    });
  }

  deleteReservaRecurrente(id: string): Observable<any> {
    return this.http.delete<any>(`/api/reservas-recurrentes/${id}`);
  }
}
