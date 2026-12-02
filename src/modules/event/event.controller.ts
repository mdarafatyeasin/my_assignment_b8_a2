import type { Request, Response } from "express";
import { eventServices } from "./event.service";

const createEventController = async (req: Request, res: Response) => {
  const userId = req.user?.id;
  if (!userId) {
    res.status(500).json({
      success: false,
      massage: "user id not found!!!",
    });
  }

  const result = await eventServices.createEventService(
    req.body,
    userId as string,
  );

  if (result) {
    res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: result,
    });
  } else {
    res.status(500).json({
      success: false,
      message: "Failed to create events!!!",
    });
  }
};

const getAllEventController = async (req: Request, res: Response) => {
  try {
    const result = await eventServices.getAllEventService();
    if (result) {
      res.status(200).json({
        success: true,
        message: "success to get all events",
        data: result,
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to get all the events!!!",
    });
  }
};

const getEventByIdController = async (req: Request, res: Response) => {
  const { id } = req.params;
//   console.log(id);
  const result = await eventServices.getEventByIdService(id as string);
  if (result) {
      res.status(200).json({
        success: true,
        message: "Event retrieved successfully",
        data: result,
      });
    }
};

export const eventControllers = {
  createEventController,
  getAllEventController,
  getEventByIdController,
};
