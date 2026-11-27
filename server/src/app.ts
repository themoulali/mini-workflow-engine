import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import taskRoutes from "./routes/tasks";
import { errorHandler, notFound } from "./middleware/errors";

export const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_ORIGIN ?? "http://localhost:5173" }));
app.use(express.json({ limit: "32kb" }));
app.use(morgan("dev"));
app.get("/api/health", (_req, res) => res.json({ status: "ok", service: "mini-workflow-engine" }));
app.use("/api/tasks", taskRoutes);
app.use(notFound);
app.use(errorHandler);
