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
router.put("/:id", auth("attendee", "organizer"), bookingController.updateBookingStatus);

export const bookingRoute = router;
