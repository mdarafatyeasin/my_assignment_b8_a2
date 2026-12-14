import type { NextFunction, Request, Response } from "express";
import { type JwtPayload } from "jsonwebtoken";
import jwt from "jsonwebtoken";
import config from "../config/env";
import { pool } from "../config/db";

type UserRole = "attendee" | "organizer";

const auth = (...allRole: UserRole[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      // console.log(allRole);
      // console.log(`This is form auth middleware:------> ${req.headers.authorization}`);
      const authorization = req.headers.authorization;
      const token = authorization?.startsWith("Bearer ")
        ? authorization.slice(7)
        : authorization;
      if (!token) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized access!!!",
        });
      }
      const decoded = (await jwt.verify(
        token as string,
        config.jwt_secret,
      )) as JwtPayload;

      // 1. check if the user is exist with the same role
      // 2. set the data in the body

      // 1
      if (!decoded.email) {
        return res.status(401).json({
          success: false,
          message: "Invalid token!!!",
        });
      }

      const user = await pool.query(
        `
        SELECT id, name, email, role, created_at, updated_at
        FROM users
        WHERE LOWER(email) = LOWER($1)
        LIMIT 1;
        `,
        [decoded.email],
      );

      if (!user.rows[0]) {
        return res.status(401).json({
          success: false,
          message: "user not found",
        });
      }

      if (!allRole.includes(user.rows[0].role)) {
        return res.status(403).json({
          success: false,
          message: "Unauthorized user!!!",
        });
      }

      req.user = decoded;

      // console.log(req.user);

      next();
    } catch (error) {
      if (error instanceof jwt.JsonWebTokenError) {
        return res.status(401).json({
          success: false,
          message: "Invalid or expired token",
        });
      }

      next(error);
    }
  };
};

export default auth;
