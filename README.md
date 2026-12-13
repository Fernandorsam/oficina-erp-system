
# ERP para Oficina Automotiva (`oficina-erp-system`)

Sistema ERP para gerenciamento de uma oficina automotiva, desenvolvido para centralizar cadastros, ordens de serviço, serviços, peças e etapas do atendimento.

O projeto representa o fluxo de trabalho de uma oficina, desde o cadastro do cliente e do veículo até o gerenciamento da ordem de serviço, orçamento, serviços e peças utilizadas.

**Documentação detalhada dos requisitos:** [README/requeriments.md](README/requeriments.md).

## Visão geral e fluxo do processo

O sistema busca representar o ciclo operacional da oficina, preservando o histórico das decisões e alterações.

```text
Cliente + Veículo
       |
       v
    Recepção
       |
       v
Ordem de Serviço (OS)
       |
       v
   Diagnóstico
       |
       v
   Orçamento
       |
       v
 Aprovação parcial
       |
       v
Execução dos serviços
       |
       v
Conclusão e entrega
```

## Objetivo

Centralizar as operações da oficina, permitindo o gerenciamento de clientes, veículos, ordens de serviço, serviços e peças.

O desenvolvimento acontece de forma incremental, por meio de User Stories (US), com implementação e testes a cada etapa.

## Principais regras de negócio

- **Abertura de OS (RN003):** permite registrar atendimentos sem agendamento prévio.
- **Aprovação parcial (RN006 e RN007):** o cliente pode autorizar apenas parte dos serviços do orçamento.
- **Execução de serviços (RN009):** a execução deve respeitar os serviços autorizados.
- **Preservação de histórico (RN008 e RN012):** alterações relevantes devem manter a rastreabilidade das informações.
- **Controle de peças e estoque:** o sistema prevê o gerenciamento das peças utilizadas nas ordens de serviço.

O escopo completo, incluindo requisitos funcionais, não funcionais, perfis de usuários e regras de negócio, está documentado em `README/requeriments.md`.

## Tecnologias

- Node.js
- Express
- JavaScript com ES Modules
- Vitest
- Supertest

## Arquitetura

O backend utiliza arquitetura em camadas, com separação de responsabilidades:

```text
Routes
   |
   v
Controllers
   |
   v
Services
   |
   v
Repositories
   |
   v
Persistência
```

- **Routes:** definem os endpoints da API.
- **Controllers:** recebem as requisições e organizam as respostas HTTP.
- **Services:** concentram as regras de negócio.
- **Repositories:** gerenciam o acesso aos dados.

Atualmente, os repositórios utilizam dados em memória (mock). A integração com banco de dados será desenvolvida posteriormente.

## Funcionalidades implementadas

| User Story | Funcionalidade |
|---|---|
| US-01 | Vínculo entre ordens de serviço e serviços |
| US-02 | Autorização individual de serviços |
| US-03 | Cálculo dos totais da ordem de serviço |
| US-04 | Cadastro e gerenciamento de peças |

### Detalhes

- Associação de serviços a ordens de serviço.
- Controle individual de autorização dos serviços.
- Cálculo do total orçado e do total autorizado.
- Cadastro, consulta, atualização e exclusão de peças.
- Validação de dados e prevenção de códigos duplicados.

A integração entre peças e ordens de serviço, incluindo o controle de estoque e a proteção contra exclusões indevidas, faz parte da etapa seguinte do desenvolvimento.

## Estrutura do projeto

```text
oficina-erp-system/
|
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── repositories/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── app.js
│   │   └── server.js
│   |
│   ├── tests/
│   └── package.json
|
├── frontend/
|
├── docs/
│   ├── US-01-vinculo-os-servicos.md
│   ├── US-02-autorizacao-servicos.md
│   ├── US-03-calculo-totais-os.md
│   └── US-04-cadastro-pecas.md
|
├── README/
│   └── requeriments.md
|
└── README.md
```

## Executando o backend

Entre na pasta `backend`:

```bash
cd backend
npm install
npm run dev
```

O servidor será iniciado em:

```text
http://localhost:3000
```

## Testes automatizados

Os testes são executados com Vitest e Supertest.

Para executar a suíte:

```bash
cd backend
npm test
```

Último resultado registrado após a implementação da US-04:

- 3 arquivos de teste aprovados.
- 62 testes aprovados.

## Documentação

Os documentos individuais das User Stories estão na pasta `docs/`.

O levantamento original de requisitos está em:

```text
README/requeriments.md
```

## Próximas etapas

O desenvolvimento continuará por User Stories, ampliando a integração entre peças e ordens de serviço, o controle de estoque e as demais funcionalidades previstas nos requisitos.

## Diretrizes do projeto

- Desenvolvimento incremental.
- Separação de responsabilidades por camadas.
- Testes antes de avançar para novas funcionalidades.
- Validação das regras de negócio.
- Preservação das informações importantes do processo da oficina.
