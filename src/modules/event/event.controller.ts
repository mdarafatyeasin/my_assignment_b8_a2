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
  } catch (error: any) {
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

const updateEventController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;
    //   console.log(id);
    const result = await eventServices.updateEventByIdService(
      id as string,
      userId as string,
      req.body,
    );
    if (result) {
      res.status(200).json({
        success: true,
        message: "Event updated successfully",
        data: result,
      });
    }
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: "Failed to update",
      error: error.massage,
    });
  }
};

const deleteEventController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const organizerId = req.user?.id;
    const result = await eventServices.deleteEventService(
      id as string,
      organizerId as string,
    );
    if (result) {
      res.status(200).json({
        success: true,
        message: "Event delete successfully",
        data: null,
      });
    }
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: "Failed to delete",
      error: error.massage,
    });
  }
};

export const eventControllers = {
  createEventController,
  getAllEventController,
  getEventByIdController,
  updateEventController,
  deleteEventController,
};
