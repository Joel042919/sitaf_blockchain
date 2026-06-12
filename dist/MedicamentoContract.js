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
exports.MedicamentoContract = void 0;
const fabric_contract_api_1 = require("fabric-contract-api");
let MedicamentoContract = class MedicamentoContract extends fabric_contract_api_1.Contract {
    async initLedger(ctx) {
        console.log('Ledger initialized');
    }
    async registrarMovimiento(ctx, idMovimiento, timestamp, responsable, pacienteId, lote, codigoSismed, cantidad, ubicacion) {
        const movimiento = {
            docType: 'movimiento',
            timestamp,
            responsable,
            pacienteId,
            lote,
            codigoSismed,
            cantidad,
            ubicacion,
            estadoDefectuoso: false
        };
        await ctx.stub.putState(idMovimiento, Buffer.from(JSON.stringify(movimiento)));
    }
    async consultarHistorial(ctx, lote) {
        const iterator = await ctx.stub.getQueryResult(`{"selector":{"docType":"movimiento","lote":"${lote}"}}`);
        const allResults = [];
        let res = await iterator.next();
        while (!res.done) {
            if (res.value && res.value.value) {
                allResults.push(JSON.parse(Buffer.from(res.value.value).toString('utf8')));
            }
            res = await iterator.next();
        }
        iterator.close();
        return JSON.stringify(allResults);
    }
    async marcarLoteDefectuoso(ctx, lote) {
        const iterator = await ctx.stub.getQueryResult(`{"selector":{"docType":"movimiento","lote":"${lote}"}}`);
        let res = await iterator.next();
        while (!res.done) {
            if (res.value && res.value.value) {
                const item = JSON.parse(Buffer.from(res.value.value).toString('utf8'));
                item.estadoDefectuoso = true;
                await ctx.stub.putState(res.value.key, Buffer.from(JSON.stringify(item)));
            }
            res = await iterator.next();
        }
        iterator.close();
    }
    async rastrearPacientesAfectados(ctx, lote) {
        const iterator = await ctx.stub.getQueryResult(`{"selector":{"docType":"movimiento","lote":"${lote}", "pacienteId": {"$ne": ""}}}`);
        const pacientes = [];
        let res = await iterator.next();
        while (!res.done) {
            if (res.value && res.value.value) {
                const item = JSON.parse(Buffer.from(res.value.value).toString('utf8'));
                if (item.pacienteId) {
                    pacientes.push(item.pacienteId);
                }
            }
            res = await iterator.next();
        }
        iterator.close();
        return JSON.stringify([...new Set(pacientes)]); // Pacientes únicos
    }
};
__decorate([
    (0, fabric_contract_api_1.Transaction)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [fabric_contract_api_1.Context]),
    __metadata("design:returntype", Promise)
], MedicamentoContract.prototype, "initLedger", null);
__decorate([
    (0, fabric_contract_api_1.Transaction)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [fabric_contract_api_1.Context, String, String, String, String, String, String, Number, String]),
    __metadata("design:returntype", Promise)
], MedicamentoContract.prototype, "registrarMovimiento", null);
__decorate([
    (0, fabric_contract_api_1.Transaction)(false),
    (0, fabric_contract_api_1.Returns)('string'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [fabric_contract_api_1.Context, String]),
    __metadata("design:returntype", Promise)
], MedicamentoContract.prototype, "consultarHistorial", null);
__decorate([
    (0, fabric_contract_api_1.Transaction)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [fabric_contract_api_1.Context, String]),
    __metadata("design:returntype", Promise)
], MedicamentoContract.prototype, "marcarLoteDefectuoso", null);
__decorate([
    (0, fabric_contract_api_1.Transaction)(false),
    (0, fabric_contract_api_1.Returns)('string'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [fabric_contract_api_1.Context, String]),
    __metadata("design:returntype", Promise)
], MedicamentoContract.prototype, "rastrearPacientesAfectados", null);
MedicamentoContract = __decorate([
    (0, fabric_contract_api_1.Info)({ title: 'MedicamentoContract', description: 'Smart contract for tracing medications' })
], MedicamentoContract);
exports.MedicamentoContract = MedicamentoContract;
