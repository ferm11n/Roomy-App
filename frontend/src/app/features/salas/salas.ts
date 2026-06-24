import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { SalasService, Sala } from '../../core/services/salas.service';
import { AuthService } from '../../core/auth/auth';

@Component({
  selector: 'app-salas',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './salas.html',
  styleUrl: './salas.css',
})
export class SalasComponent implements OnInit {
  private fb = inject(FormBuilder);
  private salasService = inject(SalasService);
  authService = inject(AuthService);

  salas = signal<Sala[]>([]);
  showModal = signal(false);
  isEditing = signal(false);
  selectedSalaId = signal<string | null>(null);
  errorMessage = signal('');

  salaForm = this.fb.group({
    nombre: ['', [Validators.required, Validators.maxLength(100)]],
    capacidad: [10, [Validators.required, Validators.min(1)]],
    descripcion: ['', Validators.maxLength(250)],
    esta_activa: [true, Validators.required]
  });

  ngOnInit() {
    this.loadSalas();
  }

  loadSalas() {
    this.salasService.getSalas().subscribe({
      next: (data) => this.salas.set(data),
      error: () => this.errorMessage.set('Error al cargar las salas')
    });
  }

  openNewSalaModal() {
    this.isEditing.set(false);
    this.selectedSalaId.set(null);
    this.errorMessage.set('');
    
    this.salaForm.reset({
      nombre: '',
      capacidad: 10,
      descripcion: '',
      esta_activa: true
    });
    
    this.showModal.set(true);
  }

  openEditSalaModal(sala: Sala) {
    this.isEditing.set(true);
    this.selectedSalaId.set(sala.id);
    this.errorMessage.set('');

    this.salaForm.patchValue({
      nombre: sala.nombre,
      capacidad: sala.capacidad,
      descripcion: sala.descripcion || '',
      esta_activa: sala.esta_activa
    });

    this.showModal.set(true);
  }

  closeModal() {
    this.showModal.set(false);
  }

  onSubmit() {
    if (this.salaForm.invalid) return;

    const payload = this.salaForm.value as Omit<Sala, 'id'>;
    this.errorMessage.set('');

    if (this.isEditing() && this.selectedSalaId()) {
      this.salasService.updateSala(this.selectedSalaId()!, payload).subscribe({
        next: () => {
          this.showModal.set(false);
          this.loadSalas();
        },
        error: (err) => this.errorMessage.set(err.error?.message || 'Error al guardar la sala')
      });
    } else {
      this.salasService.createSala(payload).subscribe({
        next: () => {
          this.showModal.set(false);
          this.loadSalas();
        },
        error: (err) => this.errorMessage.set(err.error?.message || 'Error al crear la sala')
      });
    }
  }

  deleteSala(id: string) {
    if (confirm('¿Estás seguro de eliminar esta sala? Se eliminarán todas sus reservas asociadas.')) {
      this.salasService.deleteSala(id).subscribe({
        next: () => this.loadSalas(),
        error: (err) => alert(err.error?.message || 'Error al eliminar la sala')
      });
    }
  }
}
