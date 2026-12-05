import { pool } from "../../config/db";

// create booking
const createBooking = async (
  userId: string,
  eventId: string,
  ticketsBooked: number,
  status?: string,
) => {
  const event = await pool.query(
    `
        SELECT * FROM events WHERE id = $1;
        `,
    [eventId],
  );
  //   console.log(event.rows[0]);
  const eventData = await event.rows[0];
  if (!eventData) {
    throw new Error("Event not exist!!!");
  }

  if (eventData.available_seats < ticketsBooked) {
    throw new Error("Insufficient seats");
  }
  const totalPrice: number = (await event.rows[0].price) * ticketsBooked;

  const seatUpdateRes = await pool.query(
    `
      UPDATE events
      SET available_seats = available_seats - $1
      WHERE id = $2 AND available_seats >= $1
      RETURNING id, available_seats;
      `,
    [ticketsBooked, eventId],
  );

//   console.log(seatUpdateRes);

  const result = await pool.query(
    `
        INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price, status)
        VALUES ($1, $2, $3, $4, COALESCE($5, 'confirmed'))
        RETURNING *;

        `,
    [eventId, userId, ticketsBooked, totalPrice, status],
  );
  return result.rows[0];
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
    const booking = await pool.query(
    `
    SELECT * FROM bookings WHERE id = $1 AND attendee_id = $2;
    `,
    [bookingId, userId],
  );

    if (booking.rowCount === 0) {
      throw new Error("Booking not found or you are not authorized to update it.");
    }

    if(booking.rows[0].status === "cancelled") {
      throw new Error("Cannot update a cancelled booking.");
    }

    if(booking.rows[0].date < new Date()) {
      throw new Error("Cannot update a booking for an event that has already occurred.");
    }

  const result = await pool.query(
    `
    UPDATE bookings
    SET status = $1
    WHERE id = $2 AND attendee_id = $3
    RETURNING *;
    `,
    [newStatus, bookingId, userId],
  );
  

  if(result.rowCount !== 0) {
    const updateEventSeats = await pool.query(
      `
      UPDATE events
      SET available_seats = available_seats + $1
      WHERE id = $2
      RETURNING id, available_seats;
      `,
      [booking.rows[0].tickets_booked, booking.rows[0].event_id],
    );
  }

  return result.rows[0];
}

export const bookingService = {
  createBooking,
  getMyBookings,
  updateBookingStatus
};
