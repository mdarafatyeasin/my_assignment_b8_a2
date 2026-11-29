import type { Request, Response } from "express";
import { authService } from "./auth.service";

const signUpController = async (req: Request, res: Response) => {
  try {
    const userData = req.body;
    const result = await authService.signUpService(userData);
    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: result,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const logIn = async (req: Request, res: Response) => {
  try {
    const userData = req.body;
    const result = await authService.logInService(userData);
    res.status(200).json({
      success: true,
      message: "Login successful",
      data: result,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const authController = {
  signUpController,
  logIn,
};
