
import diagnosisService from '../services/diagnosisService.js';

export const createDiagnosis = (req, res) => {
    try {
        const diagnosis = diagnosisService.createDiagnosis(req.body);
        return res.status(201).json(diagnosis);
    } catch (error) {
        const status = error.message.includes('não encontrada') ||
            error.message.includes('não encontrado') ? 404 : 400;

        return res.status(status).json({ message: error.message });
    }
};

export const getDiagnosesByOsId = (req, res) => {
    try {
        const diagnoses = diagnosisService.getDiagnosesByOsId(req.params.osId);
        return res.status(200).json(diagnoses);
    } catch (error) {
        const status = error.message.includes('não encontrada') ||
            error.message.includes('não encontrado') ? 404 : 400;

        return res.status(status).json({ message: error.message });
    }
};

export const getDiagnosisHistory = (req, res) => {
    try {
        const history = diagnosisService.getDiagnosisHistory(req.params.id);
        return res.status(200).json(history);
    } catch (error) {
        const status = error.message.includes('não encontrado') ? 404 : 400;

        return res.status(status).json({ message: error.message });
    }
};

export const updateDiagnosis = (req, res) => {
    try {
        const diagnosis = diagnosisService.updateDiagnosis(req.params.id, req.body);
        return res.status(200).json(diagnosis);
    } catch (error) {
        const status = error.message.includes('não encontrado') ||
            error.message.includes('não encontrada') ? 404 : 400;

        return res.status(status).json({ message: error.message });
    }
};
