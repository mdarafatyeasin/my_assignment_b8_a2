import type { Request, Response } from "express";
import { bookingService } from "./booking.service";

const createBookingController = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    if (typeof userId !== "string") {
      return res.status(401).json({
        success: false,
        message: "User ID not found",
      });
    }

    const {
      event_id: eventId,
      tickets_booked: ticketsBooked,
      status,
    } = req.body ?? {};
    if (typeof eventId !== "string" || eventId.length === 0) {
      return res.status(400).json({
        success: false,
        message: "event_id is required",
      });
    }
    if (!Number.isInteger(ticketsBooked) || ticketsBooked <= 0) {
      return res.status(400).json({
        success: false,
        message: "tickets_booked must be a positive integer",
      });
    }
    if (
      status !== undefined &&
      status !== "confirmed" &&
      status !== "cancelled"
    ) {
      return res.status(400).json({
        success: false,
        message: "status must be confirmed or cancelled",
      });
    }

    const result = await bookingService.createBooking(
      userId,
      eventId,
      ticketsBooked,
      status,
    );
    return res.status(201).json({
      success: true,
      message: "Tickets booked successfully",
      data: result,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Failed to create a booking",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

const getMyBookings = async (req: Request, res: Response) => {
  try {
    const result = await bookingService.getMyBookings(req.user?.id as string);
    return res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: result,
    });
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      message: "Failed to retrieve bookings",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

const updateBookingStatus = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    if (typeof userId !== "string") {
      return res.status(401).json({
        success: false,
        message: "User ID not found",
      });
    }

    const { id: bookingId } = req.params ?? {};

    // console.log(bookingId);
    const { status: newStatus } = req.body ?? {};
    if (typeof bookingId !== "string" || bookingId.length === 0) {
      return res.status(400).json({
        success: false,
        message: "bookingId is required",
      });
    }
    if (newStatus !== "confirmed" && newStatus !== "cancelled") {
      return res.status(400).json({
        success: false,
        message: "newStatus must be confirmed or cancelled",
      });
    }

    const result = await bookingService.updateBookingStatus(
      bookingId,
      userId,
      newStatus,
    );
    return res.status(200).json({
      success: true,
      message: "Booking status updated successfully",
      data: result,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Failed to update booking status",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const bookingController = {
  createBookingController,
  getMyBookings,
  updateBookingStatus,
};
