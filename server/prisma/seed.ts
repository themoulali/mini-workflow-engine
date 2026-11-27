import { PrismaClient, TaskPriority, TaskStatus } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  if (await prisma.task.count()) return;
  const samples = [
    ["Prepare project proposal", "Draft scope, milestones and delivery risks.", TaskStatus.IN_PROGRESS, TaskPriority.HIGH],
    ["Review API requirements", "Confirm endpoint contracts and validation rules.", TaskStatus.TODO, TaskPriority.MEDIUM],
    ["Set up local database", "Create SQLite schema and run initial migration.", TaskStatus.DONE, TaskPriority.HIGH],
    ["Write test scenarios", "Cover happy paths, invalid input and missing records.", TaskStatus.TODO, TaskPriority.HIGH],
    ["Polish dashboard layout", "Check responsive behaviour on laptop and mobile.", TaskStatus.IN_PROGRESS, TaskPriority.LOW]
  ] as const;
  for (const [title, description, status, priority] of samples) {
    const task = await prisma.task.create({ data: { title, description, status, priority } });
    await prisma.activity.create({ data: { taskId: task.id, action: "CREATED", message: "Task created", changes: JSON.stringify({ title, status, priority }) } });
  }
}
main().finally(() => prisma.$disconnect());
