import type { NextFunction, Request, Response } from "express";
import { bookingService } from "./booking.service";

const createBookingController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const userId = req.user?.id;
    if (typeof userId !== "string") {
      return next(
        Object.assign(new Error("User ID not found"), { statusCode: 401 }),
      );
    }

    const { event_id: eventId, tickets_booked: ticketsBooked } =
      req.body ?? {};
    if (typeof eventId !== "string" || eventId.length === 0) {
      return next(
        Object.assign(new Error("event_id is required"), { statusCode: 400 }),
      );
    }
    if (!Number.isInteger(ticketsBooked) || ticketsBooked <= 0) {
      return next(
        Object.assign(
          new Error("tickets_booked must be a positive integer"),
          { statusCode: 400 },
        ),
      );
    }

    const result = await bookingService.createBooking(
      userId,
      eventId,
      ticketsBooked,
    );
    return res.status(201).json({
      success: true,
      message: "Tickets booked successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getMyBookings = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const userId = req.user?.id;
    if (typeof userId !== "string") {
      return next(
        Object.assign(new Error("User ID not found"), { statusCode: 401 }),
      );
    }

    const result = await bookingService.getMyBookings(userId);
    return res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const setBookingStatus = async (
  req: Request,
  res: Response,
  next: NextFunction,
  forcedStatus?: "cancelled",
) => {
  try {
    const userId = req.user?.id;
    if (typeof userId !== "string") {
      return next(
        Object.assign(new Error("User ID not found"), { statusCode: 401 }),
      );
    }

    const { id: bookingId } = req.params ?? {};

    const newStatus = forcedStatus ?? req.body?.status;
    if (typeof bookingId !== "string" || bookingId.length === 0) {
      return next(
        Object.assign(new Error("bookingId is required"), { statusCode: 400 }),
      );
    }
    if (newStatus !== "confirmed" && newStatus !== "cancelled") {
      return next(
        Object.assign(
          new Error("newStatus must be confirmed or cancelled"),
          { statusCode: 400 },
        ),
      );
    }

    const result = await bookingService.updateBookingStatus(
      bookingId,
      userId,
      newStatus,
    );
    return res.status(200).json({
      success: true,
      message:
        newStatus === "cancelled"
          ? "Booking cancelled successfully"
          : "Booking status updated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const updateBookingStatus = (
  req: Request,
  res: Response,
  next: NextFunction,
) => setBookingStatus(req, res, next);

const cancelBooking = (req: Request, res: Response, next: NextFunction) =>
  setBookingStatus(req, res, next, "cancelled");

export const bookingController = {
  createBookingController,
  getMyBookings,
  updateBookingStatus,
  cancelBooking,
};
