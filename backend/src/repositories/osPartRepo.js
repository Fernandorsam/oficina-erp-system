const osPartRepo = [];

export function listOsParts() {
  return osPartRepo;
}
// função para buscar todas as peças vinculadas a uma OS específica
export function getOsPartsByOsId(osId) {
    return osPartRepo.filter((osPart) => osPart.osId === osId);
}
// função para buscar todas as peças vinculadas a uma OS específica
export function getOsPartByOsAndPart(osId, partId) {
    return osPartRepo.find((osPart) => osPart.osId === osId && osPart.partId === partId);
}
// função responsável por cadastrar um novo vínculo
export function addOsPart(osPart) {
    osPartRepo.push(osPart);
    return osPart;
}
// implementar a atualização de um vínculo existente, principalmente para somar a quantidade quando a mesma peça for adicionada novamente à OS
export function updateOsPart(id, updatedOsPart) {
    const index = osPartRepo.findIndex((osPart) => osPart.id === id);
    if (index !== -1) {
        osPartRepo[index] = { ...osPartRepo[index], ...updatedOsPart };
        return osPartRepo[index];
    }
    return null;
}

// remover um vínculo pelo seu ID
export function deleteOsPart(id) {
    const index = osPartRepo.findIndex((osPart) => osPart.id === id);
    if (index !== -1) {
        const deletedOsPart = osPartRepo.splice(index, 1);
        return deletedOsPart[0];
    }   
return null;
}
