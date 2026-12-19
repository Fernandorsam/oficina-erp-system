import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../src/app.js";

describe("US-06 - Registro e gerenciamento de diagnósticos", () => {
  const createOS = async () => {
    const response = await request(app)
      .post("/api/os")
      .send({ clienteId: 1, veiculoId: 1 });

    expect(response.status).toBe(201);
    return response.body;
  };

  it("deve cadastrar um diagnóstico vinculado a uma OS", async () => {
    const os = await createOS();

    const response = await request(app)
      .post("/api/diagnoses")
      .send({
        osId: os.id,
        problemaIdentificado: "Ruído na suspensão",
        causaProvavel: "Desgaste dos componentes",
        servicosRecomendados: [1],
        pecasNecessarias: [],
        observacoes: "Verificar suspensão dianteira",
      });

    expect(response.status).toBe(201);
    expect(response.body.osId).toBe(os.id);
    expect(response.body.problemaIdentificado).toBe("Ruído na suspensão");
    expect(response.body.servicosRecomendados).toEqual([1]);
    expect(response.body.createdAt).toBeDefined();
    expect(response.body.updatedAt).toBeDefined();
  });

  it("deve listar os diagnósticos vinculados a uma OS", async () => {
    const os = await createOS();

    await request(app).post("/api/diagnoses").send({
      osId: os.id,
      problemaIdentificado: "Falha no sistema de freios",
    });

    const response = await request(app).get(`/api/diagnoses/${os.id}`);

    expect(response.status).toBe(200);
    expect(response.body.length).toBeGreaterThan(0);
    expect(response.body.every((item) => item.osId === os.id)).toBe(true);
  });

  it("deve permitir cadastrar mais de um diagnóstico para a mesma OS", async () => {
    const os = await createOS();

    const primeiro = await request(app).post("/api/diagnoses").send({
      osId: os.id,
      problemaIdentificado: "Ruído no motor",
    });

    const segundo = await request(app).post("/api/diagnoses").send({
      osId: os.id,
      problemaIdentificado: "Vazamento de óleo",
    });

    expect(primeiro.status).toBe(201);
    expect(segundo.status).toBe(201);

    const response = await request(app).get(`/api/diagnoses/${os.id}`);

    expect(response.status).toBe(200);
    expect(response.body.length).toBe(2);
  });

  it("deve atualizar um diagnóstico e permitir consultar seu histórico", async () => {
    const os = await createOS();

    const created = await request(app).post("/api/diagnoses").send({
      osId: os.id,
      problemaIdentificado: "Ruído na suspensão",
      observacoes: "Análise inicial",
    });

    expect(created.status).toBe(201);

    const updated = await request(app)
      .put(`/api/diagnoses/${created.body.id}`)
      .send({
        problemaIdentificado: "Ruído na suspensão dianteira",
        observacoes: "Desgaste confirmado",
      });

    expect(updated.status).toBe(200);
    expect(updated.body.problemaIdentificado).toBe(
      "Ruído na suspensão dianteira",
    );

    const history = await request(app).get(
      `/api/diagnoses/${created.body.id}/history`,
    );

    expect(history.status).toBe(200);
    expect(history.body).toHaveLength(1);
    expect(history.body[0].version.problemaIdentificado).toBe(
      "Ruído na suspensão",
    );
  });

  it("deve retornar 404 ao cadastrar diagnóstico para OS inexistente", async () => {
    const response = await request(app).post("/api/diagnoses").send({
      osId: 999999,
      problemaIdentificado: "Problema no motor",
    });

    expect(response.status).toBe(404);
  });

  it("deve retornar 400 quando o problema identificado não for informado", async () => {
    const os = await createOS();

    const response = await request(app).post("/api/diagnoses").send({
      osId: os.id,
      problemaIdentificado: "   ",
    });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe(
      "O problema identificado é obrigatório.",
    );
  });

  it("deve retornar 404 ao informar serviço inexistente", async () => {
    const os = await createOS();

    const response = await request(app)
      .post("/api/diagnoses")
      .send({
        osId: os.id,
        problemaIdentificado: "Problema no motor",
        servicosRecomendados: [999999],
        pecasNecessarias: [],
      });

    expect(response.status).toBe(404);
  });

  it("deve retornar 404 ao informar peça inexistente", async () => {
    const os = await createOS();

    const response = await request(app)
      .post("/api/diagnoses")
      .send({
        osId: os.id,
        problemaIdentificado: "Problema no motor",
        servicosRecomendados: [],
        pecasNecessarias: [999999],
      });

    expect(response.status).toBe(404);
  });
});
