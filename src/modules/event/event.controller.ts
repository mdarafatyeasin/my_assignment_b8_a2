import type { Request, Response } from "express";
import { eventServices } from "./event.service";

// create event
const createEventController = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(500).json({
        success: false,
        message: "user id not found!!!",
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
    }
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: "Failed to create event",
      error: error?.message,
    });
  }
};

// get all events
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

// get single event
const getEventByIdController = async (req: Request, res: Response) => {
  try {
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
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: "Failed to get event by id",
      error: error?.message,
    });
  }
};

// update event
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

// delete event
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
      error: error?.message,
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
