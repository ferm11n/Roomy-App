import { PartialType } from '@nestjs/mapped-types';
import { CreateReservaRecurrenteDto } from './create-reserva-recurrente.dto';

export class UpdateReservaRecurrenteDto extends PartialType(CreateReservaRecurrenteDto) {}
