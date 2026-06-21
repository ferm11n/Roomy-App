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
exports.CreateReservaDto = void 0;
const class_validator_1 = require("class-validator");
class CreateReservaDto {
    sala_id;
    inicio;
    fin;
}
exports.CreateReservaDto = CreateReservaDto;
__decorate([
    (0, class_validator_1.IsUUID)('4', { message: 'El ID de la sala debe ser un UUID válido' }),
    (0, class_validator_1.IsNotEmpty)({ message: 'La sala es obligatoria' }),
    __metadata("design:type", String)
], CreateReservaDto.prototype, "sala_id", void 0);
__decorate([
    (0, class_validator_1.IsDateString)({}, { message: 'La fecha de inicio debe ser una fecha válida ISO8601' }),
    (0, class_validator_1.IsNotEmpty)({ message: 'La fecha de inicio es obligatoria' }),
    __metadata("design:type", String)
], CreateReservaDto.prototype, "inicio", void 0);
__decorate([
    (0, class_validator_1.IsDateString)({}, { message: 'La fecha de fin debe ser una fecha válida ISO8601' }),
    (0, class_validator_1.IsNotEmpty)({ message: 'La fecha de fin es obligatoria' }),
    __metadata("design:type", String)
], CreateReservaDto.prototype, "fin", void 0);
//# sourceMappingURL=create-reserva.dto.js.map