import { NextFunction, Request, Response } from "express";
export class HttpError extends Error {
  constructor(public statusCode: number, message: string) { super(message); }
}
export function errorHandler(err: any, _req: Request, res: Response, _next: NextFunction) {
  const status = Number(err.statusCode) || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: { code: status === 500 ? "INTERNAL_ERROR" : "REQUEST_ERROR", message: status === 500 ? "An unexpected error occurred" : err.message } });
}
export function notFound(_req: Request, res: Response) {
  res.status(404).json({ error: { code: "NOT_FOUND", message: "Route not found" } });
}
