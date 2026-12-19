const diagnosisHistoryRepo = [];

export function listDiagnosisHistory() {
  return diagnosisHistoryRepo;
}
export function getDiagnosisHistoryByDiagnosisId(diagnosisId) {
  return diagnosisHistoryRepo.filter(
    (history) => history.diagnosisId === diagnosisId,
  );
}
export function addDiagnosisHistory(history) {
  diagnosisHistoryRepo.push(history);
  return history;
}
