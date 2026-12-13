import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../src/app.js";

describe("US-05 - Integração entre Peças e OS", () => {
  it("deve adicionar uma peça à OS e atualizar o estoque", async () => {
    const os = await request(app)
      .post("/api/os")
      .send({ clienteId: 1, veiculoId: 1 });

    expect(os.status).toBe(201);

    const part = await request(app).post("/api/parts").send({
      nome: "Pastilha de freio",
      codigo: "TESTE-US05-001",
      fabricante: "Nakata",
      valorCompra: 50,
      valorVenda: 85,
      quantidade: 10,
    });

    expect(part.status).toBe(201);

    const response = await request(app).post("/api/os-parts").send({
      osId: os.body.id,
      partId: part.body.id,
      quantidade: 3,
    });

    expect(response.status).toBe(201);
    expect(response.body.osId).toBe(os.body.id);
    expect(response.body.partId).toBe(part.body.id);
    expect(response.body.quantidade).toBe(3);
    expect(response.body.valorUnitario).toBe(85);

    const estoque = await request(app).get(`/api/parts/${part.body.id}`);

    expect(estoque.status).toBe(200);
    expect(estoque.body.quantidade).toBe(7);
  });
  it("deve listar as peças vinculadas a uma OS", async () => {
    const os = await request(app)
      .post("/api/os")
      .send({ clienteId: 1, veiculoId: 1 });

    const part = await request(app).post("/api/parts").send({
      nome: "Filtro de óleo",
      codigo: "TESTE-US05-002",
      fabricante: "Tecfil",
      valorCompra: 20,
      valorVenda: 35,
      quantidade: 8,
    });

    await request(app).post("/api/os-parts").send({
      osId: os.body.id,
      partId: part.body.id,
      quantidade: 2,
    });

    const response = await request(app).get(`/api/os-parts/${os.body.id}`);

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(1);
    expect(response.body[0].nome).toBe("Filtro de óleo");
    expect(response.body[0].quantidade).toBe(2);
  });
  it("deve remover a peça da OS e devolver a quantidade ao estoque", async () => {
    const os = await request(app)
      .post("/api/os")
      .send({ clienteId: 1, veiculoId: 1 });

    const part = await request(app).post("/api/parts").send({
      nome: "Disco de freio",
      codigo: "TESTE-US05-003",
      fabricante: "Fremax",
      valorCompra: 100,
      valorVenda: 150,
      quantidade: 10,
    });

    const vinculo = await request(app).post("/api/os-parts").send({
      osId: os.body.id,
      partId: part.body.id,
      quantidade: 3,
    });

    expect(vinculo.status).toBe(201);

    const remocao = await request(app).delete(
      `/api/os-parts/${vinculo.body.id}`,
    );

    expect(remocao.status).toBe(204);

    const estoque = await request(app).get(`/api/parts/${part.body.id}`);

    expect(estoque.status).toBe(200);
    expect(estoque.body.quantidade).toBe(10);

    const consulta = await request(app).get(`/api/os-parts/${os.body.id}`);

    expect(consulta.status).toBe(200);
    expect(consulta.body).toHaveLength(0);
  });
  it("deve impedir a exclusão de uma peça vinculada a uma OS", async () => {
    const os = await request(app)
      .post("/api/os")
      .send({ clienteId: 1, veiculoId: 1 });

    const part = await request(app).post("/api/parts").send({
      nome: "Amortecedor",
      codigo: "TESTE-US05-004",
      fabricante: "Cofap",
      valorCompra: 200,
      valorVenda: 300,
      quantidade: 5,
    });

    await request(app).post("/api/os-parts").send({
      osId: os.body.id,
      partId: part.body.id,
      quantidade: 1,
    });

    const response = await request(app).delete(`/api/parts/${part.body.id}`);

    expect(response.status).toBe(409);
    expect(response.body.error).toBe(
      "Cannot delete a part linked to a work order.",
    );
  });
  it("deve somar quantidades e preservar o preço original do vínculo", async () => {
    const os = await request(app)
      .post("/api/os")
      .send({ clienteId: 1, veiculoId: 1 });

    const part = await request(app).post("/api/parts").send({
      nome: "Filtro de ar",
      codigo: "TESTE-US05-005",
      fabricante: "Tecfil",
      valorCompra: 30,
      valorVenda: 50,
      quantidade: 10,
    });

    const primeiroVinculo = await request(app).post("/api/os-parts").send({
      osId: os.body.id,
      partId: part.body.id,
      quantidade: 2,
    });

    expect(primeiroVinculo.status).toBe(201);

    const atualizacao = await request(app)
      .put(`/api/parts/${part.body.id}`)
      .send({
        nome: "Filtro de ar",
        codigo: "TESTE-US05-005",
        fabricante: "Tecfil",
        valorCompra: 30,
        valorVenda: 60,
        quantidade: 8,
      });

    expect(atualizacao.status).toBe(200);

    const segundoVinculo = await request(app).post("/api/os-parts").send({
      osId: os.body.id,
      partId: part.body.id,
      quantidade: 3,
    });

    expect(segundoVinculo.status).toBe(201);
    expect(segundoVinculo.body.id).toBe(primeiroVinculo.body.id);
    expect(segundoVinculo.body.quantidade).toBe(5);
    expect(segundoVinculo.body.valorUnitario).toBe(50);

    const estoque = await request(app).get(`/api/parts/${part.body.id}`);

    expect(estoque.body.quantidade).toBe(5);
  });
  it("deve retornar 404 ao tentar vincular uma peça a uma OS inexistente", async () => {
    const part = await request(app).post("/api/parts").send({
      nome: "Vela de ignição",
      codigo: "TESTE-US05-006",
      fabricante: "NGK",
      valorCompra: 20,
      valorVenda: 35,
      quantidade: 5,
    });
    const response = await request(app).post("/api/os-parts").send({
      osId: 999999,
      partId: part.body.id,
      quantidade: 1,
    });
    expect(response.status).toBe(404);
    expect(response.body.error).toBe("Ordem de serviço não encontrada.");
  });
  it("deve retornar 404 ao tentar vincular uma peça inexistente a uma OS", async () => {
    const os = await request(app)
      .post("/api/os")
      .send({ clienteId: 1, veiculoId: 1 });

    const response = await request(app).post("/api/os-parts").send({
      osId: os.body.id,
      partId: 999999,
      quantidade: 1,
    });
    expect(response.status).toBe(404);
    expect(response.body.error).toBe("Peça não encontrada.");
  });
  it.each([
    ["zero", 0],
    ["negativa", -1],
    ["decimal", 1.5],
    ["texto", "dois"],
  ])(
    "deve retornar 400 quando a quantidade for %s",
    async (_tipo, quantidade) => {
      const os = await request(app)
        .post("/api/os")
        .send({ clienteId: 1, veiculoId: 1 });

      const part = await request(app)
        .post("/api/parts")
        .send({
          nome: "Vela de ignição",
          codigo: `TESTE-US05-QT-${Date.now()}-${quantidade}`,
          fabricante: "NGK",
          valorCompra: 20,
          valorVenda: 35,
          quantidade: 5,
        });
      const response = await request(app).post("/api/os-parts").send({
        osId: os.body.id,
        partId: part.body.id,
        quantidade,
      });

      expect(response.status).toBe(400);
      expect(response.body.error).toBe(
        "A quantidade deve ser um número inteiro positivo.",
      );
    },
  );
  it("deve retornar 400 ao tentar vincular quantidade maior que o estoque", async () => {
    const os = await request(app)
      .post("/api/os")
      .send({ clienteId: 1, veiculoId: 1 });

    const part = await request(app)
      .post("/api/parts")
      .send({
        nome: "Pastilha de freio",
        codigo: `TESTE-US05-EST-${Date.now()}`,
        fabricante: "Nakata",
        valorCompra: 50,
        valorVenda: 85,
        quantidade: 2,
      });

    const response = await request(app).post("/api/os-parts").send({
      osId: os.body.id,
      partId: part.body.id,
      quantidade: 3,
    });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe("Estoque insuficiente.");

    const estoque = await request(app).get(`/api/parts/${part.body.id}`);

    expect(estoque.body.quantidade).toBe(2);
  });
  it("deve retornar 404 ao tentar remover um vínculo inexistente", async () => {
    const response = await request(app).delete("/api/os-parts/999999");

    expect(response.status).toBe(404);
    expect(response.body.error).toBe("Vínculo entre peça e OS não encontrado.");
  });
  it("deve permitir excluir a peça após remover seu vínculo com a OS", async () => {
    const os = await request(app)
      .post("/api/os")
      .send({ clienteId: 1, veiculoId: 1 });

    const part = await request(app)
      .post("/api/parts")
      .send({
        nome: "Filtro de óleo",
        codigo: `TESTE-US05-EXC-${Date.now()}`,
        fabricante: "Mann",
        valorCompra: 30,
        valorVenda: 50,
        quantidade: 5,
      });
      expect(part.status).toBe(201)

    const link = await request(app).post("/api/os-parts").send({
      osId: os.body.id,
      partId: part.body.id,
      quantidade: 2,
    });
      expect(os.status).toBe(201)

    const removeLink = await request(app).delete(
      `/api/os-parts/${link.body.id}`,
    );

    expect(removeLink.status).toBe(204);

    const deletePart = await request(app).delete(`/api/parts/${part.body.id}`);

    expect(deletePart.status).toBe(204);

    const getPart = await request(app).get(`/api/parts/${part.body.id}`);

    expect(getPart.status).toBe(404);
  });
});
