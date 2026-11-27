import { Prisma, TaskStatus } from "@prisma/client";
import { prisma } from "../lib/prisma";

const allowedTransitions: Record<TaskStatus, TaskStatus[]> = {
  TODO: ["IN_PROGRESS"],
  IN_PROGRESS: ["DONE", "TODO"],
  DONE: ["TODO"]
};

export async function listTasks(input: {
  q?: string; status?: TaskStatus; priority?: "LOW" | "MEDIUM" | "HIGH";
  page: number; limit: number; sortBy: "createdAt" | "updatedAt" | "dueDate" | "title";
  sortOrder: "asc" | "desc";
}) {
  const where: Prisma.TaskWhereInput = {
    ...(input.status ? { status: input.status } : {}),
    ...(input.priority ? { priority: input.priority } : {}),
    ...(input.q ? { OR: [
      { title: { contains: input.q } },
      { description: { contains: input.q } }
    ] } : {})
  };
  const [items, total] = await prisma.$transaction([
    prisma.task.findMany({
      where, skip: (input.page - 1) * input.limit, take: input.limit,
      orderBy: { [input.sortBy]: input.sortOrder }
    }),
    prisma.task.count({ where })
  ]);
  return { items, pagination: { page: input.page, limit: input.limit, total, totalPages: Math.ceil(total / input.limit) } };
}

export async function createTask(data: {
  title: string; description?: string; status?: TaskStatus;
  priority?: "LOW" | "MEDIUM" | "HIGH"; dueDate?: string | null
}) {
  return prisma.$transaction(async tx => {
    const task = await tx.task.create({ data: {
      title: data.title, description: data.description ?? "",
      status: data.status ?? "TODO", priority: data.priority ?? "MEDIUM",
      dueDate: data.dueDate ? new Date(data.dueDate) : null
    }});
    await tx.activity.create({ data: {
      taskId: task.id, action: "CREATED", message: "Task created",
      changes: JSON.stringify({ title: task.title, status: task.status, priority: task.priority })
    }});
    return task;
  });
}

export async function getTask(id: string) {
  return prisma.task.findUnique({ where: { id } });
}

export async function getActivity(id: string) {
  return prisma.activity.findMany({ where: { taskId: id }, orderBy: { createdAt: "desc" } });
}

export async function updateTask(id: string, data: {
  title?: string; description?: string; status?: TaskStatus;
  priority?: "LOW" | "MEDIUM" | "HIGH"; dueDate?: string | null
}) {
  return prisma.$transaction(async tx => {
    const before = await tx.task.findUnique({ where: { id } });
    if (!before) return null;
    if (data.status && data.status !== before.status && !allowedTransitions[before.status].includes(data.status)) {
      throw Object.assign(new Error(`Cannot move task from ${before.status} to ${data.status}`), { statusCode: 422 });
    }
    const after = await tx.task.update({ where: { id }, data: {
      ...data,
      ...(data.dueDate !== undefined ? { dueDate: data.dueDate ? new Date(data.dueDate) : null } : {})
    }});
    const changes: Record<string, { from: unknown; to: unknown }> = {};
    for (const key of Object.keys(data) as (keyof typeof data)[]) {
      const oldValue = key === "dueDate" ? before.dueDate?.toISOString() ?? null : before[key as keyof typeof before];
      const newValue = key === "dueDate" ? data.dueDate ?? null : data[key];
      if (oldValue !== newValue) changes[key] = { from: oldValue, to: newValue };
    }
    if (Object.keys(changes).length) {
      const statusChanged = Boolean(changes.status);
      await tx.activity.create({ data: {
        taskId: id, action: statusChanged ? "STATUS_CHANGED" : "UPDATED",
        message: statusChanged ? `Status changed to ${after.status}` : "Task details updated",
        changes: JSON.stringify(changes)
      }});
    }
    return after;
  });
}

export async function deleteTask(id: string) {
  return prisma.$transaction(async tx => {
    const task = await tx.task.findUnique({ where: { id } });
    if (!task) return null;
    await tx.activity.create({ data: {
      taskId: id, action: "DELETED", message: "Task deleted",
      changes: JSON.stringify({ title: task.title, status: task.status })
    }});
    await tx.task.delete({ where: { id } });
    return task;
  });
}
