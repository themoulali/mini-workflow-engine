import { beforeAll, afterAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { app } from "../app";
import { prisma } from "../lib/prisma";

beforeAll(async () => { await prisma.$connect(); });
beforeEach(async () => { await prisma.activity.deleteMany(); await prisma.task.deleteMany(); });
afterAll(async () => { await prisma.$disconnect(); });

describe("Mini Workflow Engine API", () => {
  it("creates a task and a creation activity atomically", async () => {
    const res = await request(app).post("/api/tasks").send({ title: "Ship workflow", priority: "HIGH" });
    expect(res.status).toBe(201);
    const history = await prisma.activity.findMany({ where: { taskId: res.body.item.id } });
    expect(history).toHaveLength(1);
    expect(history[0].action).toBe("CREATED");
  });
  it("rejects an invalid title", async () => {
    const res = await request(app).post("/api/tasks").send({ title: "x" });
    expect(res.status).toBe(400);
  });
  it("returns 404 for an unknown task", async () => {
    const res = await request(app).get("/api/tasks/missing");
    expect(res.status).toBe(404);
  });
  it("records status changes in the activity timeline", async () => {
    const created = await request(app).post("/api/tasks").send({ title: "Move me" });
    const id = created.body.item.id;
    const changed = await request(app).patch(`/api/tasks/${id}`).send({ status: "IN_PROGRESS" });
    expect(changed.status).toBe(200);
    const history = await request(app).get(`/api/tasks/${id}/activity`);
    expect(history.body.items.some((x: any) => x.action === "STATUS_CHANGED")).toBe(true);
  });
  it("filters and paginates on the server", async () => {
    await request(app).post("/api/tasks").send({ title: "Alpha", priority: "HIGH" });
    await request(app).post("/api/tasks").send({ title: "Beta", priority: "LOW" });
    const res = await request(app).get("/api/tasks?priority=HIGH&page=1&limit=1");
    expect(res.body.items).toHaveLength(1);
    expect(res.body.pagination.total).toBe(1);
  });
  it("retains deletion history after removing the task", async () => {
    const created = await request(app).post("/api/tasks").send({ title: "Archive me" });
    const id = created.body.item.id;
    await request(app).delete(`/api/tasks/${id}`);
    expect(await prisma.task.findUnique({ where: { id } })).toBeNull();
    expect(await prisma.activity.count({ where: { taskId: id, action: "DELETED" } })).toBe(1);
  });
  it("rejects unsupported status transitions", async () => {
    const created = await request(app).post("/api/tasks").send({ title: "Transition check", status: "DONE" });
    const res = await request(app).patch(`/api/tasks/${created.body.item.id}`).send({ status: "IN_PROGRESS" });
    expect(res.status).toBe(422);
  });
});
