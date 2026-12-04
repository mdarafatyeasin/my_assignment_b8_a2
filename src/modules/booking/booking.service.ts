import { pool } from "../../config/db";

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

  console.log(seatUpdateRes);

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

export const bookingService = {
  createBooking,
  getMyBookings,
};
