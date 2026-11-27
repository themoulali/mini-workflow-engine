import { Router } from "express";
import { ZodError } from "zod";
import { createTaskSchema, listQuerySchema, updateTaskSchema } from "../schemas/task";
import { createTask, deleteTask, getActivity, getTask, listTasks, updateTask } from "../services/taskService";
import { HttpError } from "../middleware/errors";

const router = Router();
const parse = <T,>(fn: () => T): T => {
  try { return fn(); } catch (e) {
    if (e instanceof ZodError) throw new HttpError(400, e.issues.map(i => `${i.path.join(".")}: ${i.message}`).join("; "));
    throw e;
  }
};

router.get("/", async (req, res, next) => {
  try { res.json(await listTasks(parse(() => listQuerySchema.parse(req.query)))); } catch (e) { next(e); }
});
router.post("/", async (req, res, next) => {
  try { const data = parse(() => createTaskSchema.parse(req.body)); res.status(201).json({ item: await createTask(data) }); } catch (e) { next(e); }
});
router.get("/:id", async (req, res, next) => {
  try {
    const item = await getTask(req.params.id);
    if (!item) throw new HttpError(404, "Task not found");
    res.json({ item, activity: await getActivity(item.id) });
  } catch (e) { next(e); }
});
router.patch("/:id", async (req, res, next) => {
  try {
    const data = parse(() => updateTaskSchema.parse(req.body));
    const item = await updateTask(req.params.id, data);
    if (!item) throw new HttpError(404, "Task not found");
    res.json({ item });
  } catch (e) { next(e); }
});
router.delete("/:id", async (req, res, next) => {
  try {
    const item = await deleteTask(req.params.id);
    if (!item) throw new HttpError(404, "Task not found");
    res.json({ message: "Task deleted", item });
  } catch (e) { next(e); }
});
router.get("/:id/activity", async (req, res, next) => {
  try {
    if (!await getTask(req.params.id)) throw new HttpError(404, "Task not found");
    res.json({ items: await getActivity(req.params.id) });
  } catch (e) { next(e); }
});
export default router;
