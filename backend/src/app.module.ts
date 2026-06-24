import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { UsuariosModule } from './usuarios/usuarios.module';
import { AuthModule } from './auth/auth.module';
import { SalasModule } from './salas/salas.module';
import { ReservasModule } from './reservas/reservas.module';
import { AuditoriaModule } from './auditoria/auditoria.module';
import { ReservasRecurrentesModule } from './reservas-recurrentes/reservas-recurrentes.module';

@Module({
  imports: [
    PrismaModule,
    UsuariosModule,
    AuthModule,
    SalasModule,
    ReservasModule,
    AuditoriaModule,
    ReservasRecurrentesModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}

