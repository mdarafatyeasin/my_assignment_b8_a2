import { Router } from "express";
import { authController } from "./auth.controller";

const router = Router();

router.post("/signup", authController.signUpController);
router.post("/login", authController.logIn);

export const authRoutes = router;
