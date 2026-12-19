import { describe, it, expect, vi } from "vitest";

import diagnosisService from "../src/services/diagnosisService.js";
import { createOS } from "../src/repositories/osRepo.js";
import { createPartRepo } from "../src/repositories/partRepo.js";

// Dados necessários para os testes
createOS({
  id: 1001,
  numero: "OS-TESTE-1001",
  clienteId: 1,
  veiculoId: 1,
  status: "ABERTA",
});

createPartRepo({
  id: 1001,
  nome: "Pastilha de freio",
  codigo: "PEC-1001",
  fabricante: "Fabricante Teste",
  valorCompra: 50,
  valorVenda: 85,
  quantidade: 10,
});

describe("Testando validações do diagnosisService", () => {
  it("deve impedir diagnóstico vinculado a uma OS inexistente", () => {
    expect(() =>
      diagnosisService.createDiagnosis({
        osId: 9999,
        problemaIdentificado: "Problema no motor",
      }),
    ).toThrow("Ordem de Serviço com ID 9999 não encontrada.");
  });

  it("deve exigir o problema identificado", () => {
    expect(() =>
      diagnosisService.createDiagnosis({
        osId: 1001,
        problemaIdentificado: "   ",
      }),
    ).toThrow("O problema identificado é obrigatório.");
  });

  it("deve impedir referência a serviço inexistente", () => {
    expect(() =>
      diagnosisService.createDiagnosis({
        osId: 1001,
        problemaIdentificado: "Problema no motor",
        servicosRecomendados: [9999],
        pecasNecessarias: [],
      }),
    ).toThrow("Serviço com ID 9999 não encontrado.");
  });

  it("deve impedir referência a peça inexistente", () => {
    expect(() =>
      diagnosisService.createDiagnosis({
        osId: 1001,
        problemaIdentificado: "Problema no motor",
        servicosRecomendados: [],
        pecasNecessarias: [9999],
      }),
    ).toThrow("Peça com ID 9999 não encontrada.");
  });

  it("deve cadastrar um diagnóstico corretamente", () => {
    const diagnosis = diagnosisService.createDiagnosis({
      osId: 1001,
      problemaIdentificado: "Ruído na suspensão",
      causaProvavel: "Desgaste dos componentes",
      servicosRecomendados: [1],
      pecasNecessarias: [1001],
      observacoes: "Verificar suspensão dianteira",
    });

    expect(diagnosis).toMatchObject({
      osId: 1001,
      problemaIdentificado: "Ruído na suspensão",
      causaProvavel: "Desgaste dos componentes",
      servicosRecomendados: [1],
      pecasNecessarias: [1001],
      observacoes: "Verificar suspensão dianteira",
    });

    expect(diagnosis.id).toBeDefined();
    expect(diagnosis.createdAt).toBeInstanceOf(Date);
    expect(diagnosis.updatedAt).toBeInstanceOf(Date);
  });

  it("deve consultar os diagnósticos vinculados a uma OS", () => {
    const diagnoses = diagnosisService.getDiagnosesByOsId(1001);

    expect(diagnoses.length).toBeGreaterThan(0);
    expect(diagnoses.every((diagnosis) => diagnosis.osId === 1001)).toBe(true);
  });

  it("deve atualizar um diagnóstico e preservar a versão anterior", () => {
    const diagnosis = diagnosisService.getDiagnosesByOsId(1001)[0];

    const updatedDiagnosis = diagnosisService.updateDiagnosis(diagnosis.id, {
      problemaIdentificado: "Ruído na suspensão dianteira",
      observacoes: "Desgaste confirmado",
    });

    expect(updatedDiagnosis.problemaIdentificado).toBe(
      "Ruído na suspensão dianteira",
    );

    expect(updatedDiagnosis.observacoes).toBe("Desgaste confirmado");

    const history = diagnosisService.getDiagnosisHistory(diagnosis.id);

    expect(history.length).toBe(1);
    expect(history[0].version.problemaIdentificado).toBe("Ruído na suspensão");

    expect(updatedDiagnosis.updatedAt).toBeInstanceOf(Date);
  });

  it("deve impedir atualização de diagnóstico inexistente", () => {
    expect(() =>
      diagnosisService.updateDiagnosis(9999, {
        problemaIdentificado: "Problema atualizado",
      }),
    ).toThrow("Diagnóstico com ID 9999 não encontrado.");
  });

  it("deve permitir cadastrar mais de um diagnóstico para a mesma OS", () => {
    const nowSpy = vi
      .spyOn(Date, "now")
      .mockReturnValueOnce(5001)
      .mockReturnValueOnce(5002);

    try {
      diagnosisService.createDiagnosis({
        osId: 1001,
        problemaIdentificado: "Falha no sistema de freios",
      });

      diagnosisService.createDiagnosis({
        osId: 1001,
        problemaIdentificado: "Vazamento de óleo",
      });
    } finally {
      nowSpy.mockRestore();
    }

    const diagnoses = diagnosisService.getDiagnosesByOsId(1001);

    expect(diagnoses.length).toBe(3);
  });
});
