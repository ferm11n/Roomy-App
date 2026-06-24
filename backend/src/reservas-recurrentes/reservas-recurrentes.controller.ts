import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request } from '@nestjs/common';
import { ReservasRecurrentesService } from './reservas-recurrentes.service';
import { CreateReservaRecurrenteDto } from './dto/create-reserva-recurrente.dto';
import { UpdateReservaRecurrenteDto } from './dto/update-reserva-recurrente.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('reservas-recurrentes')
export class ReservasRecurrentesController {
  constructor(private readonly service: ReservasRecurrentesService) {}

  @Post()
  create(@Body() createDto: CreateReservaRecurrenteDto, @Request() req: any) {
    const usuarioId = req.user.id;
    return this.service.create(createDto, usuarioId);
  }

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Get('sala/:salaId')
  findBySala(@Param('salaId') salaId: string) {
    return this.service.findBySala(salaId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateDto: UpdateReservaRecurrenteDto,
    @Request() req: any,
  ) {
    const usuarioId = req.user.id;
    return this.service.update(id, updateDto, usuarioId);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req: any) {
    const usuarioId = req.user.id;
    return this.service.remove(id, usuarioId);
  }
}
