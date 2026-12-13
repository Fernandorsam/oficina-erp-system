import {listOsParts, getOsPartsByOsId,
     getOsPartByOsAndPart, addOsPart,
      updateOsPart, deleteOsPart}
 from '../repositories/osPartRepo.js';
 import { getOSById } from '../repositories/osRepo.js';
 import { getPartByIdRepo, updatePartRepo } from '../repositories/partRepo.js';

 class OsPartsService {
    // consultar as peças vinculadas a uma OS,verifica se a OS existe antes de retornar seus vínculos
    getOsPartsByOsId(id) {
        const osId = Number(id);
        if(!getOSById(osId)){
            throw new Error(`ordem de serviço não encontrada`);
    }
    return getOsPartsByOsId(osId);
}
/* implementar o método para adicionar uma peça à OS
 * Esse método contempla a validação
 * o desconto do estoque e a atualização do vínculo existente quando a mesma peça for adicionada novamente à OS.
 */
addPartToOs(osPart) {
    if(!osPart || typeof osPart !== 'object' || Array.isArray(osPart)){
        throw new Error('Dados do vínculo inválidos');
    }
    const osId = Number(osPart.osId);
    const partId = Number(osPart.partId);
    const quantidade = osPart.quantidade;

    if (!Number.isInteger(osId) || osId <= 0) {
        throw new Error("ID da ordem de serviço inválido.");
    }

    if (!Number.isInteger(partId) || partId <= 0) {
        throw new Error("ID da peça inválido.");
    }

    if (!Number.isInteger(quantidade) || quantidade <= 0) {
        throw new Error("A quantidade deve ser um número inteiro positivo.");
    }

    const os = getOSById(osId);
    if (!os) {
        throw new Error("Ordem de serviço não encontrada.");
    }

    const part = getPartByIdRepo(partId);
    if (!part) {
        throw new Error("Peça não encontrada.");
    }

    if (quantidade > part.quantidade) {
        throw new Error("Estoque insuficiente.");
    }

    const existingLink = getOsPartByOsAndPart(osId, partId);

    if (existingLink) {
        const updatedLink = updateOsPart(existingLink.id, {
            quantidade: existingLink.quantidade + quantidade
        });

        updatePartRepo(partId, {
            quantidade: part.quantidade - quantidade
        });

        return updatedLink;
    }

    const newOsPart = {
        id: Date.now(),
        osId,
        partId,
        nome: part.nome,
        quantidade,
        valorUnitario: part.valorVenda
    };

    addOsPart(newOsPart);

    updatePartRepo(partId, {
        quantidade: part.quantidade - quantidade
    });

    return newOsPart;
}
// completar o Service com o método de remoção do vínculo, que também deverá devolver ao estoque a quantidade utilizada.
removePartFromOs(id) {
    const osPartId = Number(id);

    const osPart = listOsParts().find(
        (item) => item.id === osPartId
    );

    if (!osPart) {
        throw new Error("Vínculo entre peça e OS não encontrado.");
    }

    const part = getPartByIdRepo(osPart.partId);

    if (!part) {
        throw new Error("Peça não encontrada.");
    }

    updatePartRepo(part.id, {
        quantidade: part.quantidade + osPart.quantidade
    });

    return deleteOsPart(osPartId);
}
 }

 const osPartsService = new OsPartsService();
 export default osPartsService;