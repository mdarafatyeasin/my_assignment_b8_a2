import { Router } from "express";
import { bookingController } from "./booking.controller";
import auth from "../../middleware/auth.middleware";

const router = Router();

router.put(
  "/",
  auth("attendee", "organizer"),
  bookingController.createBookingController,
);
router.get("/", auth("attendee", "organizer"), bookingController.getMyBookings);

export const bookingRoute = router;
