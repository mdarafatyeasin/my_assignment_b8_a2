import express, { type Application } from "express";
import { authRoutes } from "./modules/auth/auth.route";
import globalErrorHandler from "./middleware/error.middleware";
import { eventRoute } from "./modules/event/event.route";
import { bookingRoute } from "./modules/booking/booking.route";

const app: Application = express();

// <------------------ middleware ------------------>
app.use(express.json());

// <------------------ Routes ------------------>
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/events", eventRoute);
app.use("/api/v1/bookings", bookingRoute);

app.get("/", (req, res) => {
  res.send("Hello World!");
});

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

app.use(globalErrorHandler);

export default app;
