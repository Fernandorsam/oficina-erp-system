import { describe, it, expect } from "vitest";
import osPartsService from "../src/services/osPartService.js";
import { createOS } from "../src/repositories/osRepo.js";
import { createPartRepo, getPartByIdRepo } from "../src/repositories/partRepo.js";
import { getOsPartsByOsId } from "../src/repositories/osPartRepo.js";
import partService from "../src/services/partService.js";

const osTeste = {
    id: 1001,
    numero: "OS-TESTE-1001",
    clienteId: 1,
    veiculoId: 1,
    status: "ABERTA"
};

const pecaTeste = {
    id: 1001,
    nome: "Pastilha de freio",
    codigo: "TESTE-OS-001",
    fabricante: "Nakata",
    valorCompra: 50,
    valorVenda: 85,
    quantidade: 10
};

describe("Integração entre Peças e OS", () => {
    it("deve adicionar uma peça à OS e atualizar o estoque", () => {
        createOS(osTeste);
        createPartRepo(pecaTeste);

        const resultado = osPartsService.addPartToOs({
            osId: 1001,
            partId: 1001,
            quantidade: 3
        });

        expect(resultado.osId).toBe(1001);
        expect(resultado.partId).toBe(1001);
        expect(resultado.quantidade).toBe(3);
        expect(getPartByIdRepo(1001).quantidade).toBe(7);
        expect(resultado.valorUnitario).toBe(85);
    });
    it("não deve permitir adicionar quantidade maior que o estoque", () => {
    expect(() => {
        osPartsService.addPartToOs({
            osId: 1001,
            partId: 1001,
            quantidade: 8
        });
    }).toThrow("Estoque insuficiente.");
    });
    it("deve somar a quantidade ao adicionar a mesma peça novamente à OS", () => {
    const resultado = osPartsService.addPartToOs({
        osId: 1001,
        partId: 1001,
        quantidade: 2
    });

    expect(resultado.quantidade).toBe(5);
    expect(getPartByIdRepo(1001).quantidade).toBe(5);
    });
     it("não deve permitir excluir uma peça vinculada a uma OS", () => {
    expect(() => {
        partService.deletePart(1001);
    }).toThrow("Cannot delete a part linked to a work order.");
    });
    it("deve remover o vínculo e devolver a quantidade ao estoque", () => {
    const vinculo = getOsPartsByOsId(1001)[0];

    const resultado = osPartsService.removePartFromOs(vinculo.id);

    expect(resultado.id).toBe(vinculo.id);
    expect(getOsPartsByOsId(1001)).toHaveLength(0);
    expect(getPartByIdRepo(1001).quantidade).toBe(10);
    });
    it("não deve adicionar peça a uma OS inexistente", () => {
    expect(() => {
        osPartsService.addPartToOs({
            osId: 9999,
            partId: 1001,
            quantidade: 1
        });
    }).toThrow("Ordem de serviço não encontrada.");
    });
    it("não deve adicionar uma peça inexistente à OS", () => {
    expect(() => {
        osPartsService.addPartToOs({
            osId: 1001,
            partId: 9999,
            quantidade: 1
        });
    }).toThrow("Peça não encontrada.");
    });
    it("não deve aceitar quantidade zero", () => {
    expect(() => {
        osPartsService.addPartToOs({
            osId: 1001,
            partId: 1001,
            quantidade: 0
        });
    }).toThrow("A quantidade deve ser um número inteiro positivo.");
});
    
});
   
