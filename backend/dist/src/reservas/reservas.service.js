"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReservasService = void 0;
const common_1 = require("@nestjs/common");
const update_reserva_dto_1 = require("./dto/update-reserva.dto");
const prisma_service_1 = require("../prisma/prisma.service");
const auditoria_service_1 = require("../auditoria/auditoria.service");
let ReservasService = class ReservasService {
    prisma;
    auditoriaService;
    constructor(prisma, auditoriaService) {
        this.prisma = prisma;
        this.auditoriaService = auditoriaService;
    }
    async create(createReservaDto, usuarioId) {
        const inicio = new Date(createReservaDto.inicio);
        const fin = new Date(createReservaDto.fin);
        if (inicio >= fin) {
            throw new common_1.ConflictException('La fecha de inicio debe ser menor a la fecha de fin');
        }
        return this.prisma.$transaction(async (tx) => {
            const solapamiento = await tx.reserva.findFirst({
                where: {
                    sala_id: createReservaDto.sala_id,
                    estado: { in: [update_reserva_dto_1.EstadoReserva.PROGRAMADA, update_reserva_dto_1.EstadoReserva.EN_CURSO] },
                    inicio: { lt: fin },
                    fin: { gt: inicio },
                },
            });
            if (solapamiento) {
                throw new common_1.ConflictException('La sala ya está reservada en ese horario');
            }
            return tx.reserva.create({
                data: {
                    sala_id: createReservaDto.sala_id,
                    usuario_id: usuarioId,
                    inicio,
                    fin,
                    estado: update_reserva_dto_1.EstadoReserva.PROGRAMADA,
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
    async findOne(id) {
        const reserva = await this.prisma.reserva.findUnique({
            where: { id },
            include: { sala: true, usuario: true },
        });
        if (!reserva)
            throw new common_1.NotFoundException('Reserva no encontrada');
        return reserva;
    }
    async update(id, updateReservaDto, usuarioId) {
        const reserva = await this.findOne(id);
        return this.prisma.$transaction(async (tx) => {
            const updated = await tx.reserva.update({
                where: { id },
                data: updateReservaDto,
            });
            if (updateReservaDto.estado === update_reserva_dto_1.EstadoReserva.TERMINADA &&
                reserva.estado !== update_reserva_dto_1.EstadoReserva.TERMINADA) {
                if (new Date() < new Date(reserva.fin)) {
                    await this.auditoriaService.registrar(usuarioId, 'LIBERACION_ANTICIPADA', id, { nota: 'La sala fue liberada antes de su hora de fin programada' });
                }
            }
            if (updateReservaDto.estado === update_reserva_dto_1.EstadoReserva.CANCELADA) {
                await this.auditoriaService.registrar(usuarioId, 'CANCELACION_RESERVA', id);
            }
            return updated;
        });
    }
    async remove(id, usuarioId) {
        await this.auditoriaService.registrar(usuarioId, 'ELIMINACION_RESERVA', id);
        return this.prisma.reserva.delete({
            where: { id },
        });
    }
};
exports.ReservasService = ReservasService;
exports.ReservasService = ReservasService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        auditoria_service_1.AuditoriaService])
], ReservasService);
//# sourceMappingURL=reservas.service.js.map