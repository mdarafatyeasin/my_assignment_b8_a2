import dotenv from "dotenv";
import type { JwtPayload } from "jsonwebtoken";
import path from "path";

dotenv.config({
  path: path.join(process.cwd(), ".env"),
});

const config = {
  port: process.env.PORT,
  database_url: process.env.DATABASE_URL,
  database_url_pooled: process.env.DATABASE_URL_POOLED,
  jwt_secret: process.env.JWT_SECRET as string,
};

export default config;
