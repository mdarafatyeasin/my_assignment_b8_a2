import { Router } from "express";
import { eventControllers } from "./event.controller";
import auth from "../../middleware/auth.middleware";

const router = Router();

router.post("/", auth("organizer"), eventControllers.createEventController);
router.get("/", eventControllers.getAllEventController);
router.get("/:id", eventControllers.getEventByIdController);

export const eventRoute = router;
