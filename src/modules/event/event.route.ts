import { Router } from "express";
import { eventControllers } from "./event.controller";
import auth from "../../middleware/auth.middleware";

const router = Router();

router.post("/", auth("organizer"), eventControllers.createEventController);
router.get("/", eventControllers.getAllEventController);
router.get("/:id", eventControllers.getEventByIdController);
router.put("/:id", auth("organizer"), eventControllers.updateEventController);
router.patch("/:id", auth("organizer"), eventControllers.updateEventController);
router.delete("/:id", auth("organizer"), eventControllers.deleteEventController);

export const eventRoute = router;
