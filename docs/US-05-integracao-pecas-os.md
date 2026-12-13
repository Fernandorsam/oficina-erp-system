# US-05 — Integração entre Peças e Ordens de Serviço

## 1. Objetivo

Implementar a integração entre peças e ordens de serviço, permitindo adicionar peças às OS, controlar as quantidades utilizadas, atualizar o estoque automaticamente e registrar o valor unitário no momento do vínculo.

## 2. Dados do vínculo

Cada vínculo entre peça e ordem de serviço possui os seguintes campos:

- `id`: identificador gerado automaticamente.
- `osId`: identificador da ordem de serviço.
- `partId`: identificador da peça.
- `nome`: nome da peça.
- `quantidade`: quantidade utilizada na OS.
- `valorUnitario`: valor de venda da peça registrado no momento do vínculo.

## 3. Endpoints da API

Base: `/api/os-parts`

| Método | Endpoint | Funcionalidade |
|---|---|---|
| GET | `/api/os-parts/:osId` | Listar peças vinculadas a uma OS |
| POST | `/api/os-parts` | Adicionar peça a uma OS |
| DELETE | `/api/os-parts/:id` | Remover vínculo entre peça e OS |

## 4. Regras de negócio

### Cadastro do vínculo

- A ordem de serviço deve existir.
- A peça deve estar cadastrada.
- Os IDs da OS e da peça devem ser inteiros positivos.
- A quantidade deve ser um número inteiro positivo.
- Não permite adicionar quantidade superior ao estoque disponível.
- Ao adicionar uma peça, o estoque é atualizado automaticamente.
- O valor de venda da peça é registrado como valor unitário do vínculo.

### Atualização do vínculo

- Se a mesma peça for adicionada novamente à mesma OS, a quantidade é somada ao vínculo existente.
- Apenas a quantidade adicional é descontada do estoque.
- O valor unitário original do vínculo é preservado, mesmo que o valor de venda da peça seja atualizado posteriormente.

### Consulta

- Permite listar as peças vinculadas a uma OS.
- A consulta verifica se a ordem de serviço existe.
- Uma OS inexistente retorna erro.

### Remoção

- Permite remover um vínculo existente entre peça e OS.
- A quantidade removida é devolvida automaticamente ao estoque.
- Um vínculo inexistente retorna erro.

### Exclusão de peças

- Não permite excluir peças que possuam vínculos com ordens de serviço.
- A tentativa de exclusão de uma peça vinculada retorna HTTP 409 (Conflict).
- Após a remoção do vínculo, a peça pode ser excluída normalmente.

## 5. Testes automatizados

Arquivos:
- `backend/tests/osPart.test.js`
- `backend/tests/osPart.routes.test.js`

Os testes automatizados verificam:

- Adição de peças às ordens de serviço.
- Atualização automática do estoque.
- Listagem de peças vinculadas.
- Remoção de vínculos e restauração do estoque.
- Prevenção de exclusão de peças vinculadas.
- Soma de quantidades quando a mesma peça é adicionada novamente.
- Preservação do valor unitário original.
- Tratamento de OS inexistente.
- Tratamento de peça inexistente.
- Validação de quantidades zero, negativas, decimais e textuais.
- Rejeição de quantidade superior ao estoque.
- Tratamento de vínculo inexistente.
- Exclusão de peça após remoção do vínculo.

## 6. Critérios de aceitação

A implementação contempla os seguintes critérios:

- **CA01:** adicionar peças cadastradas a uma OS existente.
- **CA02:** verificar a existência da OS e da peça.
- **CA03:** validar quantidade inteira positiva.
- **CA04:** impedir utilização de quantidade superior ao estoque.
- **CA05:** atualizar o estoque automaticamente após o vínculo.
- **CA06:** registrar o valor unitário no momento do vínculo.
- **CA07:** listar peças vinculadas a uma OS.
- **CA08:** remover peças da OS e restaurar o estoque.
- **CA09:** impedir exclusão de peças vinculadas a ordens de serviço.
- **CA10:** apresentar erros apropriados para OS ou peça inexistente, quantidade inválida e estoque insuficiente.

## 7. Estrutura do módulo

A implementação segue a arquitetura em camadas do projeto:

- **Routes:** `backend/src/routes/osPart.routes.js`
- **Controller:** `backend/src/controllers/osPartController.js`
- **Service:** `backend/src/services/osPartService.js`
- **Repository:** `backend/src/repositories/osPartRepo.js`
- **Integração com peças:** `backend/src/services/partService.js`
- **Testes:** `backend/tests/osPart.test.js` e `backend/tests/osPart.routes.test.js`

O módulo utiliza repositórios mock com armazenamento em memória e integração com os repositórios de peças e ordens de serviço.

## 8. Resultado

A integração entre peças e ordens de serviço foi implementada e testada.

A suíte automatizada apresentou **84 testes aprovados**, distribuídos em 5 arquivos, sem falhas.

Os critérios de aceitação da US-05 foram contemplados pelos comportamentos implementados e verificados nos testes.