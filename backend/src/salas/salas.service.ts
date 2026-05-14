import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateSalaDto } from './dto/create-sala.dto';
import { UpdateSalaDto } from './dto/update-sala.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SalasService {
  constructor(private prisma: PrismaService) {}

  async create(createSalaDto: CreateSalaDto) {
    return this.prisma.sala.create({
      data: createSalaDto,
    });
  }

  async findAll() {
    return this.prisma.sala.findMany({
      orderBy: { nombre: 'asc' },
    });
  }

  async findOne(id: string) {
    const sala = await this.prisma.sala.findUnique({
      where: { id },
    });
    if (!sala) throw new NotFoundException('Sala no encontrada');
    return sala;
  }

  async update(id: string, updateSalaDto: UpdateSalaDto) {
    await this.findOne(id); // Verifica existencia
    return this.prisma.sala.update({
      where: { id },
      data: updateSalaDto,
    });
  }

  async remove(id: string) {
    await this.findOne(id); // Verifica existencia
    // Nota: en un sistema real con auditoría podríamos preferir un "soft delete"
    // actualizando esta_activa = false, pero cumplimos el estándar CRUD.
    return this.prisma.sala.delete({
      where: { id },
    });
  }
}
