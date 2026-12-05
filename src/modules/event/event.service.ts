import { pool } from "../../config/db";
import type { IEvent } from "./event.interface";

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
  payload: any,
) => {
  const { title, description, category, date, location, total_seats, price } =
    payload;
  const event = await pool.query(
    `
        SELECT *
            FROM events
        WHERE id = $1 AND organizer_id = $2;
        `,
    [eventId, userId],
  );
  // console.log(event.rows[0]);
  if (!event.rows[0].id || !event.rows[0].id) {
    throw new Error("Event id or author id is not match");
  }

  const bookings = await pool.query(
    `
        SELECT SUM(tickets_booked) AS total_booked
        FROM bookings
        WHERE event_id = $1;
    `,
    [eventId],
  );

  const totalBookedSeats = bookings.rows[0].total_booked || 0;

  if (total_seats < totalBookedSeats) {
    throw new Error("Total seats cannot be less than booked seats");
  }
  const available_seats = total_seats - totalBookedSeats;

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
  const event = await pool.query(
    `
        SELECT *
            FROM events
        WHERE id = $1 AND organizer_id = $2;
        `,
    [eventId, organizerId],
  );
  // console.log(event.rows[0]);
  if (event.rowCount === 0) {
    // console.log("Event not found or you are not the organizer");
    throw new Error("Event not found or you are not the organizer");
  }
  if (event.rows[0].available_seats !== event.rows[0].total_seats) {
    // console.log("Cannot delete event with existing bookings");
    throw new Error("Cannot delete event with existing bookings");
  }
  const result = await pool.query(
    `
        DELETE FROM events
        WHERE id = $1 AND organizer_id = $2
        RETURNING *;
    `,
    [eventId, organizerId],
  );
  return result;
};

export const eventServices = {
  createEventService,
  getAllEventService,
  getEventByIdService,
  updateEventByIdService,
  deleteEventService,
};
