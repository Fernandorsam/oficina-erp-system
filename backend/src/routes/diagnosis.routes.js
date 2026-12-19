import { Router } from "express";

import {
  createDiagnosis,
  getDiagnosesByOsId,
  getDiagnosisHistory,
  updateDiagnosis,
} from "../controllers/diagnosisController.js";

const router = Router();

router.post("/", createDiagnosis);
router.get("/:osId", getDiagnosesByOsId);
router.get("/:id/history", getDiagnosisHistory);
router.put("/:id", updateDiagnosis);

export default router;
