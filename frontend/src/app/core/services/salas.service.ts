import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Sala {
  id: string;
  nombre: string;
  capacidad: number;
  descripcion?: string;
  esta_activa: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class SalasService {
  private http = inject(HttpClient);

  getSalas(): Observable<Sala[]> {
    return this.http.get<Sala[]>('/api/salas');
  }

  getSala(id: string): Observable<Sala> {
    return this.http.get<Sala>(`/api/salas/${id}`);
  }

  createSala(sala: Omit<Sala, 'id'>): Observable<Sala> {
    return this.http.post<Sala>('/api/salas', {
      ...sala,
      capacidad: Number(sala.capacidad)
    });
  }

  updateSala(id: string, sala: Partial<Sala>): Observable<Sala> {
    return this.http.patch<Sala>(`/api/salas/${id}`, {
      ...sala,
      capacidad: sala.capacidad ? Number(sala.capacidad) : undefined
    });
  }

  deleteSala(id: string): Observable<any> {
    return this.http.delete<any>(`/api/salas/${id}`);
  }
}
