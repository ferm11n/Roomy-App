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

    // A. Validación de Concurrencia (Solapamiento)
    return this.prisma.$transaction(async (tx) => {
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

      return tx.reserva.create({
        data: {
          sala_id: createReservaDto.sala_id,
          usuario_id: usuarioId,
          inicio,
          fin,
          estado: EstadoReserva.PROGRAMADA,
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

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.reserva.update({
        where: { id },
        data: updateReservaDto,
      });

      // B. Registro de Auditoría para liberación anticipada o reclamación
      if (
        updateReservaDto.estado === EstadoReserva.TERMINADA &&
        reserva.estado !== EstadoReserva.TERMINADA
      ) {
        // Verificar si fue liberada anticipadamente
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

  async remove(id: string, usuarioId: string) {
    // Al eliminar registramos en auditoría (aunque es mejor cancelar en vez de borrar)
    await this.auditoriaService.registrar(usuarioId, 'ELIMINACION_RESERVA', id);
    return this.prisma.reserva.delete({
      where: { id },
    });
  }
}
