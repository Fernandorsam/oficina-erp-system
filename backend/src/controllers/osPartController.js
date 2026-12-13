import osPartsService from "../services/osPartService.js";

export const getOsPartsByOsId = (req, res) => {
  try {
    const osId = parseInt(req.params.osId);
    const parts = osPartsService.getOsPartsByOsId(osId);
    res.status(200).json(parts);
  } catch (error) {
    if (error.message.includes("não encontrada")) {
      res.status(404).json({ error: error.message });
    } else {
      res.status(400).json({ error: error.message });
    }
  }
};

export const addPartToOs = (req, res) => {
  try {
    const osPartData = req.body;
    const newOsPart = osPartsService.addPartToOs(osPartData);
    res.status(201).json(newOsPart);
  } catch (error) {
    if (
      error.message.includes("não encontrada") ||
      error.message.includes("não encontrado")
    ) {
      res.status(404).json({ error: error.message });
    } else {
      res.status(400).json({ error: error.message });
    }
  }
};

export const removePartFromOs = (req, res) => {
  try {
    const osPartId = parseInt(req.params.id);
    osPartsService.removePartFromOs(osPartId);
    res.status(204).send();
  } catch (error) {
    if (error.message.includes("não encontrado")) {
      res.status(404).json({ error: error.message });
    } else {
      res.status(400).json({ error: error.message });
    }
  }
};