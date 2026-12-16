import { pool } from "../../config/db";
import type { IEvent } from "./event.interface";

type EventUpdatePayload = Partial<
  Pick<
    IEvent,
    | "title"
    | "description"
    | "category"
    | "date"
    | "location"
    | "total_seats"
    | "price"
  >
>;

// create event
const createEventService = async (payload: IEvent, userId: string) => {
  // console.log(payload);
  const { title, description, category, date, location, total_seats, price } =
    payload;

  const available_seats = total_seats;
  // console.log(userId);
  const result = await pool.query(
    `
        INSERT INTO events 
        (
            title,
            description,
            category,
            date,
            location,
            total_seats,
            available_seats,
            price,
            organizer_id
        )
  VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
    RETURNING *;
  `,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      available_seats,
      price,
      userId,
    ],
  );

  return result.rows[0];
};

// get all events
const getAllEventService = async () => {
  const result = await pool.query(`
        SELECT * FROM events;
        `);
  return result.rows;
};

// get single event
const getEventByIdService = async (eventId: string) => {
  const result = await pool.query(
    `
    SELECT
        e.*,
        json_build_object(
            'id', u.id,
            'name', u.name,
            'email', u.email
        ) AS organizer
    FROM events e
    INNER JOIN users u ON e.organizer_id = u.id
    WHERE e.id = $1;
    `,
    [eventId],
  );

  return result.rows[0] || null;
};

// update event
const updateEventByIdService = async (
  eventId: string,
  userId: string,
  payload: EventUpdatePayload = {},
) => {
  const eventResult = await pool.query(
    `
        SELECT *
            FROM events
        WHERE id = $1;
        `,
    [eventId],
  );
  const event = eventResult.rows[0];
  if (!event) {
    throw Object.assign(new Error("Event not found"), { statusCode: 404 });
  }
  if (event.organizer_id !== userId) {
    throw Object.assign(
      new Error("You are not authorized to update this event"),
      { statusCode: 403 },
    );
  }

  const { title, description, category, date, location, total_seats, price } =
    payload ?? {};
  if (
    [title, description, category, date, location, total_seats, price].every(
      (value) => value === undefined || value === null,
    )
  ) {
    throw Object.assign(new Error("At least one event field must be provided"), {
      statusCode: 400,
    });
  }

  const bookings = await pool.query(
    `
        SELECT SUM(tickets_booked) AS total_booked
        FROM bookings
        WHERE event_id = $1 AND status = 'confirmed';
    `,
    [eventId],
  );

  const totalBookedSeats = Number(bookings.rows[0].total_booked ?? 0);
  const updatedTotalSeats = total_seats ?? event.total_seats;

  if (updatedTotalSeats < totalBookedSeats) {
    throw Object.assign(
      new Error("Total seats cannot be less than booked seats"),
      { statusCode: 400 },
    );
  }
  const available_seats = updatedTotalSeats - totalBookedSeats;

  const result = await pool.query(
    `
        UPDATE events
SET
    title = COALESCE($1, title),
    description = COALESCE($2, description),
    category = COALESCE($3, category),
    date = COALESCE($4, date),
    location = COALESCE($5, location),
    total_seats = COALESCE($6, total_seats),
    available_seats = COALESCE($7, available_seats),
    price = COALESCE($8, price)
WHERE id = $9 AND organizer_id = $10
RETURNING *;
    `,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      available_seats,
      price,
      eventId,
      userId,
    ],
  );

  return result.rows[0] || null;
};

// delete event
const deleteEventService = async (eventId: string, organizerId: string) => {
  const eventResult = await pool.query(
    `
        SELECT *
            FROM events
        WHERE id = $1;
        `,
    [eventId],
  );
  const event = eventResult.rows[0];
  if (!event) {
    throw Object.assign(new Error("Event not found"), { statusCode: 404 });
  }
  if (event.organizer_id !== organizerId) {
    throw Object.assign(
      new Error("You are not authorized to delete this event"),
      { statusCode: 403 },
    );
  }

  const confirmedBookings = await pool.query(
    `
      SELECT 1
      FROM bookings
      WHERE event_id = $1 AND status = 'confirmed'
      LIMIT 1;
    `,
    [eventId],
  );
  if (confirmedBookings.rows.length > 0) {
    throw Object.assign(
      new Error("Cannot delete an event with confirmed bookings"),
      { statusCode: 400 },
    );
  }

  await pool.query(
    `
      DELETE FROM bookings
      WHERE event_id = $1 AND status = 'cancelled';
    `,
    [eventId],
  );

  const result = await pool.query(
    `
        DELETE FROM events
        WHERE id = $1 AND organizer_id = $2
        RETURNING *;
    `,
    [eventId, organizerId],
  );
  return result.rows[0] ?? null;
};

export const eventServices = {
  createEventService,
  getAllEventService,
  getEventByIdService,
  updateEventByIdService,
  deleteEventService,
};
