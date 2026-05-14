import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request } from '@nestjs/common';
import { ReservasService } from './reservas.service';
import { CreateReservaDto } from './dto/create-reserva.dto';
import { UpdateReservaDto } from './dto/update-reserva.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('reservas')
export class ReservasController {
  constructor(private readonly reservasService: ReservasService) {}

  @Post()
  create(@Body() createReservaDto: CreateReservaDto, @Request() req: any) {
    const usuarioId = req.user.id;
    return this.reservasService.create(createReservaDto, usuarioId);
  }

  @Get()
  findAll() {
    return this.reservasService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.reservasService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateReservaDto: UpdateReservaDto, @Request() req: any) {
    const usuarioId = req.user.id;
    return this.reservasService.update(id, updateReservaDto, usuarioId);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req: any) {
    const usuarioId = req.user.id;
    return this.reservasService.remove(id, usuarioId);
  }
}
