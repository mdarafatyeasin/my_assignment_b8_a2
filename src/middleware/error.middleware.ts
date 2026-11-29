import type { NextFunction, Request, Response } from "express";

const globalErrorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  console.log(err.stack);
  res.status(500).json({
    success: false,
    massage: err?.massage || "Internal server error",
  });
  next();
};

export default globalErrorHandler;
