const diagnosisRepo = [];

export function listDiagnoses() {
  return diagnosisRepo;
}
export function getDiagnosesByOsId(osId) {
  return diagnosisRepo.filter((diagnosis) => diagnosis.osId === osId);
}
export function getDiagnosisById(id) {
  return diagnosisRepo.find((diagnosis) => diagnosis.id === id);
}
export function addDiagnosis(diagnosis) {
  diagnosisRepo.push(diagnosis);
  return diagnosis;
}
export function updateDiagnosis(id, updatedDiagnosis) {
  const index = diagnosisRepo.findIndex((diagnosis) => diagnosis.id === id);
  if (index !== -1) {
    diagnosisRepo[index] = {
      ...diagnosisRepo[index],
      ...updatedDiagnosis,
    };
    return diagnosisRepo[index];
  }
  return null;
}
