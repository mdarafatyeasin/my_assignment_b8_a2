import { pool } from "../../config/db";
import type { IEvent } from "./event.interface";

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

export const eventServices = {
  createEventService,
  getAllEventService,
  getEventByIdService,
};
