import { Module } from '@nestjs/common';
import { ReservasRecurrentesService } from './reservas-recurrentes.service';
import { ReservasRecurrentesController } from './reservas-recurrentes.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { AuditoriaModule } from '../auditoria/auditoria.module';

@Module({
  imports: [PrismaModule, AuditoriaModule],
  controllers: [ReservasRecurrentesController],
  providers: [ReservasRecurrentesService],
  exports: [ReservasRecurrentesService],
})
export class ReservasRecurrentesModule {}
