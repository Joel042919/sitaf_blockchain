import { Context, Contract, Info, Returns, Transaction } from 'fabric-contract-api';

@Info({title: 'MedicamentoContract', description: 'Smart contract for tracing medications'})
export class MedicamentoContract extends Contract {

    @Transaction()
    public async initLedger(ctx: Context): Promise<void> {
        console.log('Ledger initialized');
    }

    @Transaction()
    public async registrarMovimiento(
        ctx: Context,
        idMovimiento: string,
        timestamp: string,
        responsable: string,
        pacienteId: string,
        lote: string,
        codigoSismed: string,
        cantidad: number,
        ubicacion: string
    ): Promise<void> {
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

    @Transaction(false)
    @Returns('string')
    public async consultarHistorial(ctx: Context, lote: string): Promise<string> {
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

    @Transaction()
    public async marcarLoteDefectuoso(ctx: Context, lote: string): Promise<void> {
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

    @Transaction(false)
    @Returns('string')
    public async rastrearPacientesAfectados(ctx: Context, lote: string): Promise<string> {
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
}
