import {
  getDiagnosisById,
  getDiagnosesByOsId,
  addDiagnosis,
  updateDiagnosis,
} from "../repositories/diagnosisRepo.js";

import {
  addDiagnosisHistory,
  getDiagnosisHistoryByDiagnosisId,
} from "../repositories/diagnosisHistoryRepo.js";

import osService from "./osService.js";
import { getServiceById } from "../repositories/serviceRepo.js";
import { getPartByIdRepo } from "../repositories/partRepo.js";

class DiagnosisService {
  validateReferences(servicosRecomendados, pecasNecessarias) {
    if (
      !Array.isArray(servicosRecomendados) ||
      !Array.isArray(pecasNecessarias)
    ) {
      throw new Error(
        "Serviços recomendados e peças necessárias devem ser arrays.",
      );
    }

    for (const serviceId of servicosRecomendados) {
      if (!Number.isInteger(serviceId) || !getServiceById(serviceId)) {
        throw new Error(`Serviço com ID ${serviceId} não encontrado.`);
      }
    }

    for (const partId of pecasNecessarias) {
      if (!Number.isInteger(partId) || !getPartByIdRepo(partId)) {
        throw new Error(`Peça com ID ${partId} não encontrada.`);
      }
    }
  }

  createDiagnosis(diagnosis) {
    if (
      !diagnosis ||
      typeof diagnosis !== "object" ||
      Array.isArray(diagnosis)
    ) {
      throw new Error("Dados do diagnóstico inválidos.");
    }

    const osId = Number(diagnosis.osId);

    if (!Number.isInteger(osId) || osId <= 0) {
      throw new Error("ID da Ordem de Serviço inválido.");
    }

    osService.getOSById(osId);

    if (
      typeof diagnosis.problemaIdentificado !== "string" ||
      !diagnosis.problemaIdentificado.trim()
    ) {
      throw new Error("O problema identificado é obrigatório.");
    }

    const servicosRecomendados = diagnosis.servicosRecomendados ?? [];
    const pecasNecessarias = diagnosis.pecasNecessarias ?? [];

    this.validateReferences(servicosRecomendados, pecasNecessarias);

    const now = new Date();

    const newDiagnosis = {
      id: Date.now(),
      osId,
      problemaIdentificado: diagnosis.problemaIdentificado.trim(),
      causaProvavel: diagnosis.causaProvavel ?? "",
      servicosRecomendados: [...servicosRecomendados],
      pecasNecessarias: [...pecasNecessarias],
      observacoes: diagnosis.observacoes ?? "",
      createdAt: now,
      updatedAt: now,
    };

    return addDiagnosis(newDiagnosis);
  }

  getDiagnosesByOsId(osId) {
    const parsedOsId = Number(osId);

    if (!Number.isInteger(parsedOsId) || parsedOsId <= 0) {
      throw new Error("ID da Ordem de Serviço inválido.");
    }

    osService.getOSById(parsedOsId);

    return getDiagnosesByOsId(parsedOsId);
  }

  getDiagnosisHistory(id) {
    const diagnosisId = Number(id);
    const diagnosis = getDiagnosisById(diagnosisId);

    if (!diagnosis) {
      throw new Error(`Diagnóstico com ID ${diagnosisId} não encontrado.`);
    }

    return getDiagnosisHistoryByDiagnosisId(diagnosisId);
  }

  updateDiagnosis(id, updatedDiagnosis) {
    const diagnosisId = Number(id);
    const existingDiagnosis = getDiagnosisById(diagnosisId);

    if (!existingDiagnosis) {
      throw new Error(`Diagnóstico com ID ${diagnosisId} não encontrado.`);
    }

    if (
      !updatedDiagnosis ||
      typeof updatedDiagnosis !== "object" ||
      Array.isArray(updatedDiagnosis)
    ) {
      throw new Error("Dados do diagnóstico inválidos.");
    }

    const problemaIdentificado =
      updatedDiagnosis.problemaIdentificado ??
      existingDiagnosis.problemaIdentificado;

    if (
      typeof problemaIdentificado !== "string" ||
      !problemaIdentificado.trim()
    ) {
      throw new Error("O problema identificado é obrigatório.");
    }

    const servicosRecomendados =
      updatedDiagnosis.servicosRecomendados ??
      existingDiagnosis.servicosRecomendados;

    const pecasNecessarias =
      updatedDiagnosis.pecasNecessarias ?? existingDiagnosis.pecasNecessarias;

    this.validateReferences(servicosRecomendados, pecasNecessarias);

    addDiagnosisHistory({
      diagnosisId,
      version: { ...existingDiagnosis },
      changedAt: new Date(),
    });

    const diagnosisToUpdate = {
      problemaIdentificado: problemaIdentificado.trim(),
      causaProvavel:
        updatedDiagnosis.causaProvavel ?? existingDiagnosis.causaProvavel,
      servicosRecomendados: [...servicosRecomendados],
      pecasNecessarias: [...pecasNecessarias],
      observacoes:
        updatedDiagnosis.observacoes ?? existingDiagnosis.observacoes,
      updatedAt: new Date(),
    };

    return updateDiagnosis(diagnosisId, diagnosisToUpdate);
  }
}

const diagnosisService = new DiagnosisService();

export default diagnosisService;
