import { Request, Response } from "express";
import { checkHealth } from "./health.service";

export const healthController = async (_req: Request, res: Response) => {
  const result = await checkHealth();
  res.json(result);
};
