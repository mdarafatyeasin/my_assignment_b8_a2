import { Router } from "express";
import { bookingController } from "./booking.controller";
import auth from "../../middleware/auth.middleware";

const router = Router();

router.use(auth("attendee", "organizer"));

router.post("/", bookingController.createBookingController);
router.put("/", bookingController.createBookingController);
router.get("/", bookingController.getMyBookings);
router.get("/my-bookings", bookingController.getMyBookings);
router.put("/:id", bookingController.updateBookingStatus);
router.delete("/:id", bookingController.cancelBooking);
router.post("/:id/cancel", bookingController.cancelBooking);

export const bookingRoute = router;
