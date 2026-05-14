import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuditoriaService {
  constructor(private prisma: PrismaService) {}

  async registrar(usuarioId: string, accion: string, reservaId?: string, metadatos?: any) {
    return this.prisma.auditoria.create({
      data: {
        usuario_id: usuarioId,
        accion,
        reserva_id: reservaId,
        metadatos: metadatos ? metadatos : null,
      },
    });
  }

  async obtenerHistorial() {
    return this.prisma.auditoria.findMany({
      orderBy: { timestamp: 'desc' },
      include: {
        usuario: { select: { nombre: true, email: true } },
        reserva: true,
      },
    });
  }
}
