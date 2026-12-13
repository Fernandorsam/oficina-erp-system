import { Router } from "express";
import {
  getOsPartsByOsId,
  addPartToOs,
  removePartFromOs,
} from "../controllers/osPartController.js";

const router = Router();

router.get("/:osId", getOsPartsByOsId);
router.post("/", addPartToOs);
router.delete("/:id", removePartFromOs);

export default router;