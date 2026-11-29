import express, { type Application } from "express";
import { authRoutes } from "./modules/auth/auth.route";
import globalErrorHandler from "./middleware/error.middleware";

const app: Application = express();

// <------------------ middleware ------------------>
app.use(express.json());

// <------------------ Routes ------------------>
app.use("/api/v1/auth", authRoutes);

app.get("/", (req, res) => {
  res.send("Hello World!");
});

app.use(globalErrorHandler);

export default app;
