import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { CreateReservaDto } from './dto/create-reserva.dto';
import { EstadoReserva, UpdateReservaDto } from './dto/update-reserva.dto';
import { PrismaService } from '../prisma/prisma.service';
import { AuditoriaService } from '../auditoria/auditoria.service';

@Injectable()
export class ReservasService {
  constructor(
    private prisma: PrismaService,
    private auditoriaService: AuditoriaService,
  ) {}

  async create(createReservaDto: CreateReservaDto, usuarioId: string) {
    const inicio = new Date(createReservaDto.inicio);
    const fin = new Date(createReservaDto.fin);

    if (inicio >= fin) {
      throw new ConflictException('La fecha de inicio debe ser menor a la fecha de fin');
    }

    return this.prisma.$transaction(async (tx) => {
      // 1. A. Validación de Concurrencia (Solapamiento con otras normales)
      const solapamiento = await tx.reserva.findFirst({
        where: {
          sala_id: createReservaDto.sala_id,
          estado: { in: [EstadoReserva.PROGRAMADA, EstadoReserva.EN_CURSO] },
          inicio: { lt: fin },
          fin: { gt: inicio },
        },
      });

      if (solapamiento) {
        throw new ConflictException('La sala ya está reservada en ese horario');
      }

      // 2. Validación de Concurrencia (Solapamiento con recurrentes/fijas)
      const solapamientoRecurrente = await this.checkOverlapWithRecurring(
        tx,
        createReservaDto.sala_id,
        inicio,
        fin,
      );

      if (solapamientoRecurrente) {
        throw new ConflictException('La sala está reservada de forma fija en este horario');
      }

      return tx.reserva.create({
        data: {
          sala_id: createReservaDto.sala_id,
          usuario_id: usuarioId,
          inicio,
          fin,
          estado: EstadoReserva.PROGRAMADA,
          titulo: createReservaDto.titulo,
          descripcion: createReservaDto.descripcion,
        },
      });
    });
  }

  findAll() {
    return this.prisma.reserva.findMany({
      include: {
        sala: true,
        usuario: { select: { nombre: true, email: true } },
      },
      orderBy: { inicio: 'asc' },
    });
  }

  async findOne(id: string) {
    const reserva = await this.prisma.reserva.findUnique({
      where: { id },
      include: { sala: true, usuario: true },
    });
    if (!reserva) throw new NotFoundException('Reserva no encontrada');
    return reserva;
  }

  async update(id: string, updateReservaDto: UpdateReservaDto, usuarioId: string) {
    const reserva = await this.findOne(id);

    const newInicio = updateReservaDto.inicio ? new Date(updateReservaDto.inicio) : reserva.inicio;
    const newFin = updateReservaDto.fin ? new Date(updateReservaDto.fin) : reserva.fin;
    const newSalaId = updateReservaDto.sala_id ? updateReservaDto.sala_id : reserva.sala_id;

    if (newInicio >= newFin) {
      throw new ConflictException('La fecha de inicio debe ser menor a la fecha de fin');
    }

    return this.prisma.$transaction(async (tx) => {
      // Si cambiamos horarios o sala, hay que verificar solapamientos
      if (updateReservaDto.inicio || updateReservaDto.fin || updateReservaDto.sala_id) {
        // Verificar solapamiento con normales (excluyendo a sí misma)
        const solapamiento = await tx.reserva.findFirst({
          where: {
            id: { not: id },
            sala_id: newSalaId,
            estado: { in: [EstadoReserva.PROGRAMADA, EstadoReserva.EN_CURSO] },
            inicio: { lt: newFin },
            fin: { gt: newInicio },
          },
        });

        if (solapamiento) {
          throw new ConflictException('La sala ya está reservada en ese horario');
        }

        // Verificar solapamiento con recurrentes
        const solapamientoRecurrente = await this.checkOverlapWithRecurring(
          tx,
          newSalaId,
          newInicio,
          newFin,
        );

        if (solapamientoRecurrente) {
          throw new ConflictException('La sala está reservada de forma fija en este horario');
        }
      }

      const updated = await tx.reserva.update({
        where: { id },
        data: {
          estado: updateReservaDto.estado,
          inicio: updateReservaDto.inicio ? new Date(updateReservaDto.inicio) : undefined,
          fin: updateReservaDto.fin ? new Date(updateReservaDto.fin) : undefined,
          sala_id: updateReservaDto.sala_id,
          titulo: updateReservaDto.titulo,
          descripcion: updateReservaDto.descripcion,
        },
      });

      // B. Registro de Auditoría para liberación anticipada o reclamación
      if (
        updateReservaDto.estado === EstadoReserva.TERMINADA &&
        reserva.estado !== EstadoReserva.TERMINADA
      ) {
        if (new Date() < new Date(reserva.fin)) {
          await this.auditoriaService.registrar(
            usuarioId,
            'LIBERACION_ANTICIPADA',
            id,
            { nota: 'La sala fue liberada antes de su hora de fin programada' },
          );
        }
      }

      if (updateReservaDto.estado === EstadoReserva.CANCELADA) {
        await this.auditoriaService.registrar(
          usuarioId,
          'CANCELACION_RESERVA',
          id,
        );
      }

      return updated;
    });
  }

  private async checkOverlapWithRecurring(
    tx: any,
    salaId: string,
    inicio: Date,
    fin: Date,
  ): Promise<boolean> {
    const recurring = await tx.reservaRecurrente.findMany({
      where: { sala_id: salaId },
    });

    let current = new Date(inicio.getTime());
    while (current < fin) {
      const dayOfWeek = current.getDay();
      const activeRecurring = recurring.filter((r: any) => r.dia_semana === dayOfWeek);

      for (const r of activeRecurring) {
        const rStart = new Date(current.getTime());
        const [sh, sm] = r.hora_inicio.split(':').map(Number);
        rStart.setHours(sh, sm, 0, 0);

        const rEnd = new Date(current.getTime());
        const [eh, em] = r.hora_fin.split(':').map(Number);
        rEnd.setHours(eh, em, 0, 0);

        const overlapStart = inicio > rStart ? inicio : rStart;
        const overlapEnd = fin < rEnd ? fin : rEnd;
        if (overlapStart < overlapEnd) {
          return true;
        }
      }

      if (current.getDay() === fin.getDay()) {
        break;
      }
      current.setDate(current.getDate() + 1);
      current.setHours(0, 0, 0, 0);
    }
    return false;
  }


  async remove(id: string, usuarioId: string) {
    // Al eliminar registramos en auditoría (aunque es mejor cancelar en vez de borrar)
    await this.auditoriaService.registrar(usuarioId, 'ELIMINACION_RESERVA', id);
    return this.prisma.reserva.delete({
      where: { id },
    });
  }
}
