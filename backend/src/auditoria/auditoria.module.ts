import { Module } from '@nestjs/common';
import { AuditoriaService } from './auditoria.service';

@Module({
  providers: [AuditoriaService],
  exports: [AuditoriaService], // <-- Para que reservas.module lo pueda importar
})
export class AuditoriaModule {}
