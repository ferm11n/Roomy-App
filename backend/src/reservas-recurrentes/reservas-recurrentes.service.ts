import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReservaRecurrenteDto } from './dto/create-reserva-recurrente.dto';
import { UpdateReservaRecurrenteDto } from './dto/update-reserva-recurrente.dto';
import { AuditoriaService } from '../auditoria/auditoria.service';

function parseTimeToMinutes(timeStr: string): number {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
}

@Injectable()
      export class ReservasRecurrentesService {
  constructor(
    private prisma: PrismaService,
    private auditoriaService: AuditoriaService,
  ) {}

  async create(createDto: CreateReservaRecurrenteDto, usuarioId: string) {
    const startMin = parseTimeToMinutes(createDto.hora_inicio);
    const endMin = parseTimeToMinutes(createDto.hora_fin);

    if (startMin >= endMin) {
      throw new ConflictException('La hora de inicio debe ser menor a la hora de fin');
    }

    return this.prisma.$transaction(async (tx) => {
      // 1. Verificar solapamiento con otras reservas recurrentes
      const overlapRec = await this.checkRecurringOverlap(
        tx,
        createDto.sala_id,
        createDto.dia_semana,
        createDto.hora_inicio,
        createDto.hora_fin,
      );
      if (overlapRec) {
        throw new ConflictException('Ya existe una reserva fija/recurrente en ese horario para esta sala');
      }

      // 2. Verificar solapamiento con reservas normales futuras
      const overlapNormal = await this.checkRecurringOverlapWithNormal(
        tx,
        createDto.sala_id,
        createDto.dia_semana,
        createDto.hora_inicio,
        createDto.hora_fin,
      );
      if (overlapNormal) {
        throw new ConflictException('Existe una reserva normal programada que se solapa con este horario fijo');
      }

      const reservaRecurrente = await tx.reservaRecurrente.create({
        data: {
          sala_id: createDto.sala_id,
          usuario_id: usuarioId,
          dia_semana: createDto.dia_semana,
          hora_inicio: createDto.hora_inicio,
          hora_fin: createDto.hora_fin,
          titulo: createDto.titulo,
          descripcion: createDto.descripcion,
        },
      });

      await this.auditoriaService.registrar(
        usuarioId,
        'CREACION_RESERVA_RECURRENTE',
        undefined,
        { reserva_recurrente_id: reservaRecurrente.id, titulo: createDto.titulo }
      );

      return reservaRecurrente;
    });
  }

  async findAll() {
    return this.prisma.reservaRecurrente.findMany({
      include: {
        sala: true,
        usuario: { select: { nombre: true, email: true } },
      },
      orderBy: [{ dia_semana: 'asc' }, { hora_inicio: 'asc' }],
    });
  }

  async findBySala(salaId: string) {
    return this.prisma.reservaRecurrente.findMany({
      where: { sala_id: salaId },
      include: {
        sala: true,
        usuario: { select: { nombre: true, email: true } },
      },
      orderBy: [{ dia_semana: 'asc' }, { hora_inicio: 'asc' }],
    });
  }

  async findOne(id: string) {
    const r = await this.prisma.reservaRecurrente.findUnique({
      where: { id },
      include: { sala: true, usuario: true },
    });
    if (!r) throw new NotFoundException('Reserva fija no encontrada');
    return r;
  }

  async update(id: string, updateDto: UpdateReservaRecurrenteDto, usuarioId: string) {
    const currentReserva = await this.findOne(id);

    const newDia = updateDto.dia_semana !== undefined ? updateDto.dia_semana : currentReserva.dia_semana;
    const newInicio = updateDto.hora_inicio !== undefined ? updateDto.hora_inicio : currentReserva.hora_inicio;
    const newFin = updateDto.hora_fin !== undefined ? updateDto.hora_fin : currentReserva.hora_fin;
    const newSala = updateDto.sala_id !== undefined ? updateDto.sala_id : currentReserva.sala_id;

    const startMin = parseTimeToMinutes(newInicio);
    const endMin = parseTimeToMinutes(newFin);

    if (startMin >= endMin) {
      throw new ConflictException('La hora de inicio debe ser menor a la hora de fin');
    }

    return this.prisma.$transaction(async (tx) => {
      // 1. Verificar solapamientos con otros recurrentes
      const overlapRec = await this.checkRecurringOverlap(
        tx,
        newSala,
        newDia,
        newInicio,
        newFin,
        id,
      );
      if (overlapRec) {
        throw new ConflictException('Ya existe otra reserva fija/recurrente en ese horario para esta sala');
      }

      // 2. Verificar solapamiento con reservas normales futuras
      const overlapNormal = await this.checkRecurringOverlapWithNormal(
        tx,
        newSala,
        newDia,
        newInicio,
        newFin,
      );
      if (overlapNormal) {
        throw new ConflictException('Existe una reserva normal programada que se solapa con este horario fijo');
      }

      const updated = await tx.reservaRecurrente.update({
        where: { id },
        data: {
          sala_id: updateDto.sala_id,
          dia_semana: updateDto.dia_semana,
          hora_inicio: updateDto.hora_inicio,
          hora_fin: updateDto.hora_fin,
          titulo: updateDto.titulo,
          descripcion: updateDto.descripcion,
        },
      });

      await this.auditoriaService.registrar(
        usuarioId,
        'ACTUALIZACION_RESERVA_RECURRENTE',
        undefined,
        { reserva_recurrente_id: id, cambios: updateDto }
      );

      return updated;
    });
  }

  async remove(id: string, usuarioId: string) {
    const currentReserva = await this.findOne(id);
    await this.auditoriaService.registrar(
      usuarioId,
      'ELIMINACION_RESERVA_RECURRENTE',
      undefined,
      { reserva_recurrente_id: id, titulo: currentReserva.titulo }
    );
    return this.prisma.reservaRecurrente.delete({
      where: { id },
    });
  }

  private async checkRecurringOverlap(
    tx: any,
    salaId: string,
    diaSemana: number,
    horaInicio: string,
    horaFin: string,
    excludeId?: string,
  ): Promise<boolean> {
    const start1 = parseTimeToMinutes(horaInicio);
    const end1 = parseTimeToMinutes(horaFin);

    const existing = await tx.reservaRecurrente.findMany({
      where: {
        sala_id: salaId,
        dia_semana: diaSemana,
        id: excludeId ? { not: excludeId } : undefined,
      },
    });

    for (const r of existing) {
      const start2 = parseTimeToMinutes(r.hora_inicio);
      const end2 = parseTimeToMinutes(r.hora_fin);
      if (start1 < end2 && end1 > start2) {
        return true;
      }
    }
    return false;
  }

  private async checkRecurringOverlapWithNormal(
    tx: any,
    salaId: string,
    diaSemana: number,
    horaInicio: string,
    horaFin: string,
  ): Promise<boolean> {
    const normalReservas = await tx.reserva.findMany({
      where: {
        sala_id: salaId,
        estado: { in: ['PROGRAMADA', 'EN_CURSO'] },
        inicio: { gte: new Date() },
      },
    });

    const start1 = parseTimeToMinutes(horaInicio);
    const end1 = parseTimeToMinutes(horaFin);

    for (const r of normalReservas) {
      if (r.inicio.getDay() === diaSemana) {
        const start2 = r.inicio.getHours() * 60 + r.inicio.getMinutes();
        const end2 = r.fin.getHours() * 60 + r.fin.getMinutes();
        if (start1 < end2 && end1 > start2) {
          return true;
        }
      }
    }
    return false;
  }
}
