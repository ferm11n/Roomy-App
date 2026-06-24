import { Component, OnInit, inject, signal, viewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { FullCalendarComponent, FullCalendarModule } from '@fullcalendar/angular';
import { CalendarOptions } from '@fullcalendar/core';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import esLocale from '@fullcalendar/core/locales/es';

import { SalasService, Sala } from '../../core/services/salas.service';
import { ReservasService, Reserva } from '../../core/services/reservas.service';
import { ReservasRecurrentesService, ReservaRecurrente } from '../../core/services/reservas-recurrentes.service';
import { AuthService } from '../../core/auth/auth';

@Component({
  selector: 'app-calendar',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FullCalendarModule],
  templateUrl: './calendar.html',
  styleUrl: './calendar.css'
})
export class CalendarComponent implements OnInit {
  private fb = inject(FormBuilder);
  private salasService = inject(SalasService);
  private reservasService = inject(ReservasService);
  private recurrentesService = inject(ReservasRecurrentesService);
  authService = inject(AuthService);

  calendarComponent = viewChild(FullCalendarComponent);

  salas = signal<Sala[]>([]);
  selectedSala = signal<Sala | null>(null);
  
  // Modal states
  showModal = signal(false);
  isEditing = signal(false);
  selectedEventId = signal<string | null>(null);
  selectedEventIsRecurrente = signal(false);
  errorMessage = signal('');

  // Form for reservations
  reservaForm = this.fb.group({
    titulo: ['', [Validators.required, Validators.maxLength(100)]],
    descripcion: [''],
    tipo: ['NORMAL', Validators.required],
    
    // Normal fields
    fecha: [''],
    hora_inicio: [''],
    hora_fin: [''],

    // Recurrente fields
    dia_semana: [1], // Default Lunes
    rec_hora_inicio: [''],
    rec_hora_fin: ['']
  });

  calendarOptions: CalendarOptions = {
    initialView: 'timeGridWeek',
    plugins: [dayGridPlugin, timeGridPlugin, interactionPlugin],
    locale: esLocale,
    headerToolbar: {
      left: 'prev,next today',
      center: 'title',
      right: 'timeGridWeek,timeGridDay'
    },
    slotMinTime: '08:00:00',
    slotMaxTime: '22:00:00',
    allDaySlot: false,
    selectable: true,
    height: 'auto',
    nowIndicator: true,
    editable: true,
    events: [],
    
    // Event handlers
    select: this.handleDateSelect.bind(this),
    eventClick: this.handleEventClick.bind(this),
    eventDrop: this.handleEventDrop.bind(this),
    eventResize: this.handleEventResize.bind(this),
  };

  ngOnInit() {
    this.loadSalas();

    // Listen to tipo changes to toggle validations
    this.reservaForm.get('tipo')?.valueChanges.subscribe(tipo => {
      this.updateFormValidations(tipo || 'NORMAL');
    });
  }

  loadSalas() {
    this.salasService.getSalas().subscribe({
      next: (salas) => {
        const activeSalas = salas.filter(s => s.esta_activa);
        this.salas.set(activeSalas);
        if (activeSalas.length > 0 && !this.selectedSala()) {
          this.selectSala(activeSalas[0]);
        }
      },
      error: () => this.errorMessage.set('Error al cargar las salas')
    });
  }

  selectSala(sala: Sala) {
    this.selectedSala.set(sala);
    this.loadEvents();
  }

  loadEvents() {
    const sala = this.selectedSala();
    if (!sala) return;

    // Load both normal reservations and recurring ones
    this.reservasService.getReservas().subscribe({
      next: (reservas) => {
        // Filter normal reservations for the active room
        const salaReservas = reservas.filter(r => r.sala_id === sala.id);

        this.recurrentesService.getReservasRecurrentesBySala(sala.id).subscribe({
          next: (recurrentes) => {
            const calendarEvents: any[] = [];

            // 1. Add normal reservations
            salaReservas.forEach(r => {
              const isCanceled = r.estado === 'CANCELADA';
              const isTerminated = r.estado === 'TERMINADA';
              
              let color = '#4f46e5'; // brand-600
              let border = '#6366f1';
              if (isCanceled) {
                color = '#ef4444'; // red-500
                border = '#f87171';
              } else if (isTerminated) {
                color = '#10b981'; // green-500
                border = '#34d399';
              }

              calendarEvents.push({
                id: r.id,
                title: r.titulo || `Reserva (${r.usuario?.nombre || 'Usuario'})`,
                start: r.inicio,
                end: r.fin,
                backgroundColor: color,
                borderColor: border,
                editable: !isCanceled && !isTerminated,
                extendedProps: {
                  isRecurrente: false,
                  descripcion: r.descripcion,
                  estado: r.estado,
                  usuario: r.usuario,
                  sala_id: r.sala_id
                }
              });
            });

            // 2. Add recurring reservations
            recurrentes.forEach(r => {
              calendarEvents.push({
                id: `recurrente-${r.id}`,
                title: `🔒 [Fijo] ${r.titulo}`,
                daysOfWeek: [r.dia_semana],
                startTime: `${r.hora_inicio}:00`,
                endTime: `${r.hora_fin}:00`,
                backgroundColor: '#374151', // gray-700
                borderColor: '#4b5563', // gray-600
                textColor: '#f3f4f6',
                editable: false, // Cannot drag/resize
                extendedProps: {
                  isRecurrente: true,
                  recurrenteId: r.id,
                  descripcion: r.descripcion,
                  usuario: r.usuario,
                  dia_semana: r.dia_semana,
                  hora_inicio: r.hora_inicio,
                  hora_fin: r.hora_fin,
                  sala_id: r.sala_id
                }
              });
            });

            this.calendarOptions = {
              ...this.calendarOptions,
              events: calendarEvents
            };
          },
          error: () => this.errorMessage.set('Error al cargar las reservas fijas')
        });
      },
      error: () => this.errorMessage.set('Error al cargar las reservas')
    });
  }

  updateFormValidations(tipo: string) {
    const normalFields = ['fecha', 'hora_inicio', 'hora_fin'];
    const recFields = ['dia_semana', 'rec_hora_inicio', 'rec_hora_fin'];

    if (tipo === 'NORMAL') {
      normalFields.forEach(f => this.reservaForm.get(f)?.setValidators([Validators.required]));
      recFields.forEach(f => this.reservaForm.get(f)?.clearValidators());
    } else {
      recFields.forEach(f => this.reservaForm.get(f)?.setValidators([Validators.required]));
      normalFields.forEach(f => this.reservaForm.get(f)?.clearValidators());
    }

    normalFields.concat(recFields).forEach(f => this.reservaForm.get(f)?.updateValueAndValidity());
  }

  handleDateSelect(selectInfo: any) {
    const calendarApi = selectInfo.view.calendar;
    calendarApi.unselect(); // clear selection

    if (!this.selectedSala()) {
      alert('Por favor, selecciona una sala primero.');
      return;
    }

    const start = new Date(selectInfo.start);
    const end = new Date(selectInfo.end);

    // Format date YYYY-MM-DD
    const dateStr = start.toISOString().split('T')[0];
    
    // Format times HH:MM
    const startHours = String(start.getHours()).padStart(2, '0');
    const startMins = String(start.getMinutes()).padStart(2, '0');
    const endHours = String(end.getHours()).padStart(2, '0');
    const endMins = String(end.getMinutes()).padStart(2, '0');

    this.isEditing.set(false);
    this.selectedEventId.set(null);
    this.selectedEventIsRecurrente.set(false);
    this.errorMessage.set('');

    this.reservaForm.reset({
      titulo: '',
      descripcion: '',
      tipo: 'NORMAL',
      fecha: dateStr,
      hora_inicio: `${startHours}:${startMins}`,
      hora_fin: `${endHours}:${endMins}`,
      dia_semana: start.getDay(),
      rec_hora_inicio: `${startHours}:${startMins}`,
      rec_hora_fin: `${endHours}:${endMins}`
    });

    this.showModal.set(true);
  }

  handleEventClick(clickInfo: any) {
    const event = clickInfo.event;
    const isRecurrente = event.extendedProps.isRecurrente;

    this.isEditing.set(true);
    this.errorMessage.set('');

    if (isRecurrente) {
      const recId = event.extendedProps.recurrenteId;
      this.selectedEventId.set(recId);
      this.selectedEventIsRecurrente.set(true);

      this.reservaForm.patchValue({
        titulo: event.title.replace('🔒 [Fijo] ', ''),
        descripcion: event.extendedProps.descripcion || '',
        tipo: 'RECURRENTE',
        dia_semana: event.extendedProps.dia_semana,
        rec_hora_inicio: event.extendedProps.hora_inicio,
        rec_hora_fin: event.extendedProps.hora_fin
      });
    } else {
      this.selectedEventId.set(event.id);
      this.selectedEventIsRecurrente.set(false);

      const start = event.start as Date;
      const end = event.end as Date;

      const dateStr = start.toISOString().split('T')[0];
      const startHours = String(start.getHours()).padStart(2, '0');
      const startMins = String(start.getMinutes()).padStart(2, '0');
      const endHours = String(end.getHours()).padStart(2, '0');
      const endMins = String(end.getMinutes()).padStart(2, '0');

      this.reservaForm.patchValue({
        titulo: event.title,
        descripcion: event.extendedProps.descripcion || '',
        tipo: 'NORMAL',
        fecha: dateStr,
        hora_inicio: `${startHours}:${startMins}`,
        hora_fin: `${endHours}:${endMins}`
      });
    }

    this.showModal.set(true);
  }

  handleEventDrop(dropInfo: any) {
    const event = dropInfo.event;
    if (event.extendedProps.isRecurrente) return; // shouldn't happen as editable=false for recurrent

    const updateData = {
      inicio: event.start.toISOString(),
      fin: event.end.toISOString()
    };

    this.reservasService.updateReserva(event.id, updateData).subscribe({
      next: () => this.loadEvents(),
      error: (err) => {
        alert(err.error?.message || 'Error al mover la reserva');
        dropInfo.revert();
      }
    });
  }

  handleEventResize(resizeInfo: any) {
    const event = resizeInfo.event;
    if (event.extendedProps.isRecurrente) return;

    const updateData = {
      inicio: event.start.toISOString(),
      fin: event.end.toISOString()
    };

    this.reservasService.updateReserva(event.id, updateData).subscribe({
      next: () => this.loadEvents(),
      error: (err) => {
        alert(err.error?.message || 'Error al redimensionar la reserva');
        resizeInfo.revert();
      }
    });
  }

  openNewReserva() {
    if (!this.selectedSala()) {
      alert('Por favor, selecciona una sala primero.');
      return;
    }

    this.isEditing.set(false);
    this.selectedEventId.set(null);
    this.selectedEventIsRecurrente.set(false);
    this.errorMessage.set('');

    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];
    const startStr = '09:00';
    const endStr = '10:00';

    this.reservaForm.reset({
      titulo: '',
      descripcion: '',
      tipo: 'NORMAL',
      fecha: dateStr,
      hora_inicio: startStr,
      hora_fin: endStr,
      dia_semana: 1,
      rec_hora_inicio: startStr,
      rec_hora_fin: endStr
    });

    this.showModal.set(true);
  }

  closeModal() {
    this.showModal.set(false);
  }

  onSubmit() {
    if (this.reservaForm.invalid) return;

    const sala = this.selectedSala();
    if (!sala) return;

    const formVal = this.reservaForm.value;
    const isRec = formVal.tipo === 'RECURRENTE';

    this.errorMessage.set('');

    if (isRec) {
      const payload = {
        sala_id: sala.id,
        dia_semana: Number(formVal.dia_semana),
        hora_inicio: formVal.rec_hora_inicio!,
        hora_fin: formVal.rec_hora_fin!,
        titulo: formVal.titulo!,
        descripcion: formVal.descripcion || ''
      };

      if (this.isEditing() && this.selectedEventId()) {
        this.recurrentesService.updateReservaRecurrente(this.selectedEventId()!, payload).subscribe({
          next: () => {
            this.showModal.set(false);
            this.loadEvents();
          },
          error: (err) => this.errorMessage.set(err.error?.message || 'Error al guardar la reserva fija')
        });
      } else {
        this.recurrentesService.createReservaRecurrente(payload).subscribe({
          next: () => {
            this.showModal.set(false);
            this.loadEvents();
          },
          error: (err) => this.errorMessage.set(err.error?.message || 'Error al crear la reserva fija')
        });
      }
    } else {
      // Normal Reservation
      const dateStr = formVal.fecha!;
      const startIso = `${dateStr}T${formVal.hora_inicio!}:00`;
      const endIso = `${dateStr}T${formVal.hora_fin!}:00`;

      // Create start and end Date objects in local time
      const inicio = new Date(startIso);
      const fin = new Date(endIso);

      const payload = {
        sala_id: sala.id,
        inicio: inicio.toISOString(),
        fin: fin.toISOString(),
        titulo: formVal.titulo!,
        descripcion: formVal.descripcion || ''
      };

      if (this.isEditing() && this.selectedEventId()) {
        this.reservasService.updateReserva(this.selectedEventId()!, {
          titulo: payload.titulo,
          descripcion: payload.descripcion,
          inicio: payload.inicio,
          fin: payload.fin
        } as any).subscribe({
          next: () => {
            this.showModal.set(false);
            this.loadEvents();
          },
          error: (err) => this.errorMessage.set(err.error?.message || 'Error al guardar la reserva')
        });
      } else {
        // Unfortunately standard reservation payload in backend lacks 'titulo' & 'descripcion' in original CreateReservaDto?
        // Wait! Let's check CreateReservaDto. It has only sala_id, inicio, fin.
        // Wait, did we check CreateReservaDto? Let's check if the backend supports 'titulo' or 'descripcion' in Reserva.
        // Looking at the schema.prisma:
        // model Reserva { id, sala_id, usuario_id, inicio, fin, estado }
        // Oh! The database model Reserva does NOT have 'titulo' or 'descripcion'!
        // Ah! But wait! The schema.prisma does NOT have 'titulo' or 'descripcion' in Reserva!
        // But in ReservasService, it retrieves:
        // { title: 'Reunión de Equipo', ... } mock.
        // Wait, since we are doing this for real, can we modify the Reserva schema to include 'titulo' and 'descripcion'?
        // Absolutely! Adding 'titulo' and 'descripcion' to Reserva makes it so much more professional and matching what is expected.
        // Let's check if we should do that. Or does the backend allow it?
        // Wait! Let's check schema.prisma again.
        // Yes, Reserva has: `id`, `sala_id`, `usuario_id`, `inicio`, `fin`, `estado`. It has NO title or description!
        // Let's add them to the database model so we don't have to mock them!
        // Wait, let's write the code assuming Reserva has `titulo` and `descripcion` (optional). We will add them to schema.prisma and create a migration!
        this.reservasService.createReserva({
          sala_id: payload.sala_id,
          inicio: payload.inicio,
          fin: payload.fin,
          titulo: payload.titulo,
          descripcion: payload.descripcion
        } as any).subscribe({
          next: () => {
            this.showModal.set(false);
            this.loadEvents();
          },
          error: (err) => this.errorMessage.set(err.error?.message || 'Error al crear la reserva')
        });
      }
    }
  }

  cancelOrDeleteEvent() {
    const id = this.selectedEventId();
    if (!id) return;

    if (this.selectedEventIsRecurrente()) {
      if (confirm('¿Estás seguro de eliminar esta reserva fija/bloqueo? Ya no se bloqueará este horario.')) {
        this.recurrentesService.deleteReservaRecurrente(id).subscribe({
          next: () => {
            this.showModal.set(false);
            this.loadEvents();
          },
          error: () => this.errorMessage.set('Error al eliminar la reserva fija')
        });
      }
    } else {
      if (confirm('¿Deseas CANCELAR esta reserva de sala?')) {
        this.reservasService.updateReserva(id, { estado: 'CANCELADA' }).subscribe({
          next: () => {
            this.showModal.set(false);
            this.loadEvents();
          },
          error: () => this.errorMessage.set('Error al cancelar la reserva')
        });
      }
    }
  }
}
