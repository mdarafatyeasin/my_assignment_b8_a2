import { Router } from "express";
import { bookingController } from "./booking.controller";
import auth from "../../middleware/auth.middleware";

const router = Router();

router.use(auth("attendee", "organizer"));

router.post("/", bookingController.createBookingController);
router.put("/", bookingController.createBookingController);
router.get("/", bookingController.getMyBookings);
router.put("/:id", bookingController.updateBookingStatus);

export const bookingRoute = router;
