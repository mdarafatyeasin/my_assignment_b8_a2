import { pool } from "../../config/db";

const statusError = (statusCode: number, message: string) =>
  Object.assign(new Error(message), { statusCode });

const isUuid = (value: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    value,
  );

// create booking
const createBooking = async (
  userId: string,
  eventId: string,
  ticketsBooked: number,
) => {
  if (!isUuid(eventId)) {
    throw statusError(400, "Invalid event ID");
  }

  const client = await pool.connect();
  let transactionStarted = false;
  try {
    await client.query("BEGIN");
    transactionStarted = true;

    const eventResult = await client.query(
      "SELECT * FROM events WHERE id = $1 FOR UPDATE;",
      [eventId],
    );
    const event = eventResult.rows[0];
    if (!event) {
      throw statusError(404, "Event not found");
    }
    if (event.organizer_id === userId) {
      throw statusError(403, "Organizers cannot book their own event");
    }
    if (new Date(event.date).getTime() <= Date.now()) {
      throw statusError(400, "Cannot book an event that has already occurred");
    }
    if (ticketsBooked > event.available_seats) {
      throw statusError(400, "Insufficient seats");
    }

    await client.query(
      `
        UPDATE events
        SET available_seats = available_seats - $1
        WHERE id = $2;
      `,
      [ticketsBooked, eventId],
    );

    const totalPrice = Number(event.price) * ticketsBooked;
    const result = await client.query(
      `
        INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price, status)
        VALUES ($1, $2, $3, $4, 'confirmed')
        RETURNING *;
      `,
      [eventId, userId, ticketsBooked, totalPrice],
    );

    await client.query("COMMIT");
    transactionStarted = false;
    return result.rows[0];
  } catch (error) {
    if (transactionStarted) {
      await client.query("ROLLBACK");
    }
    throw error;
  } finally {
    client.release();
  }
};

// get my bookings
const getMyBookings = async (userId: string) => {
  const myBookings = await pool.query(
    `
    SELECT
        b.id,
        json_build_object(
            'id', e.id,
            'title', e.title,
            'date', e.date,
            'location', e.location
        ) AS event,
        b.tickets_booked,
        b.total_price,
        b.status,
        b.created_at
    FROM bookings b
    INNER JOIN events e ON b.event_id = e.id
    WHERE b.attendee_id = $1
    ORDER BY b.created_at DESC;
    `,
    [userId],
  );
  return myBookings.rows;
};

// update booking status
const updateBookingStatus = async (
  bookingId: string,
  userId: string,
  newStatus: string,
) => {
  if (!isUuid(bookingId)) {
    throw statusError(400, "Invalid booking ID");
  }
  if (newStatus !== "confirmed" && newStatus !== "cancelled") {
    throw statusError(400, "Status must be confirmed or cancelled");
  }

  const client = await pool.connect();
  let transactionStarted = false;
  try {
    await client.query("BEGIN");
    transactionStarted = true;

    const bookingResult = await client.query(
      "SELECT * FROM bookings WHERE id = $1 FOR UPDATE;",
      [bookingId],
    );
    const booking = bookingResult.rows[0];
    if (!booking) {
      throw statusError(404, "Booking not found");
    }
    if (booking.attendee_id !== userId) {
      throw statusError(403, "You are not authorized to update this booking");
    }
    if (booking.status === "cancelled") {
      throw statusError(400, "Booking has already been cancelled");
    }

    if (newStatus === "confirmed") {
      await client.query("COMMIT");
      transactionStarted = false;
      return booking;
    }

    const result = await client.query(
      `
        UPDATE bookings
        SET status = 'cancelled'
        WHERE id = $1
        RETURNING *;
      `,
      [bookingId],
    );
    await client.query(
      `
        UPDATE events
        SET available_seats = available_seats + $1
        WHERE id = $2;
      `,
      [booking.tickets_booked, booking.event_id],
    );

    await client.query("COMMIT");
    transactionStarted = false;
    return result.rows[0];
  } catch (error) {
    if (transactionStarted) {
      await client.query("ROLLBACK");
    }
    throw error;
  } finally {
    client.release();
  }
};

export const bookingService = {
  createBooking,
  getMyBookings,
  updateBookingStatus,
};
