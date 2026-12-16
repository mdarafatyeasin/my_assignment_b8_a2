import type { Request, Response } from "express";
import app from "../src/app";
import { initDB } from "../src/config/db";

const databaseReady = initDB();

export default async function handler(req: Request, res: Response) {
  await databaseReady;
  return app(req, res);
}
