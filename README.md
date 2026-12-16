# EventHive API

EventHive is a REST API for managing events and ticket bookings. It is built
with Express and TypeScript, uses PostgreSQL for persistence, and uses JWTs for
authentication and role-based access.

## Project links

> Replace the deployment URL if you deploy this project elsewhere.

- **Live deployment:** [https://assignment2-event-hive.vercel.app](https://assignment2-event-hive.vercel.app)
- **Interview video:** `https://drive.google.com/file/d/1ZnmZJ8Axr3tJHmMAz6NzqbZ6k3vyAGEs/view?usp=drive_link`

## Requirements

- Node.js (LTS recommended)
- npm
- PostgreSQL

## Setup

1. Install dependencies:

   ```sh
   npm install
   ```

2. Copy the environment template and configure it:

   ```sh
   cp .env.example .env
   ```

   Set `DATABASE_URL` to a PostgreSQL connection string and replace
   `JWT_SECRET` with a long, random secret. `DATABASE_URL_POOLED` is optional
   and is not currently used by the database connection.

3. Start the development server:

   ```sh
   npm run dev
   ```

   The server listens on `PORT` (8000 in `.env.example`). Database tables are
   initialized at startup.

4. Build and run the production bundle:

   ```sh
   npm run build
   npm start
   ```

## Deploy to Vercel

Configure `DATABASE_URL` and `JWT_SECRET` in the Vercel project's environment
variables. Vercel deploys the bundled `dist/server.js` entry point. Since
`dist/` is git-ignored, rebuild it locally before each CLI deployment:

```sh
npm run build
vercel --prod --project assignment2-event-hive
```

Running `vercel` without `--prod` creates a preview deployment and does not
replace the production URL.

## Environment variables

See [.env.example](./.env.example) for a copyable template.

| Variable | Required | Description |
| --- | --- | --- |
| `PORT` | Yes | HTTP port used by the server. |
| `DATABASE_URL` | Yes | PostgreSQL connection string. |
| `DATABASE_URL_POOLED` | No | Optional pooled connection string; currently unused. |
| `JWT_SECRET` | Yes | Secret used to sign and verify JWTs. |

## API

The local base URL is `http://localhost:3000`. All routes are mounted under
`/api/v1`. Requests and responses use JSON unless noted otherwise.

### Authentication

Signup and login are public. Protected routes require:

```http
Authorization: Bearer <token>
```

#### `POST /api/v1/auth/signup`

Create an account. `role` may be `attendee` or `organizer`; it defaults to
`attendee`.

```json
{
  "name": "Alex Example",
  "email": "alex@example.com",
  "password": "choose-a-password",
  "role": "attendee"
}
```

Returns `201` with the created user in `data`.

#### `POST /api/v1/auth/login`

Authenticate an account.

```json
{
  "email": "alex@example.com",
  "password": "choose-a-password"
}
```

Returns `200` with a JWT in `data.token` and the user in `data.user`.

### Events

#### `GET /api/v1/events`

List events. Public.

#### `GET /api/v1/events/:id`

Get one event, including its organizer details. Public.

#### `POST /api/v1/events`

Create an event. Requires an organizer token.

```json
{
  "title": "Community Meetup",
  "description": "A local community gathering",
  "category": "Community",
  "date": "2030-06-15T18:00:00.000Z",
  "location": "Main Hall",
  "total_seats": 50,
  "price": 10
}
```

`available_seats` is initialized from `total_seats`.

#### `PUT /api/v1/events/:id` and `PATCH /api/v1/events/:id`

Update an event. Requires the owning organizer's token. Updates may be partial;
at least one event field must be provided. `total_seats` cannot be reduced below
the number of confirmed tickets, and changing it recalculates
`available_seats`.

Example:

```json
{
  "price": 12
}
```

#### `DELETE /api/v1/events/:id`

Delete an event. Requires the owning organizer's token. Events with confirmed
bookings cannot be deleted. Successful responses include the deleted event in
`data`.

### Bookings

Booking routes require an attendee or organizer token. Users can only view or
cancel their own bookings. Organizers may book other organizers' events, but
cannot book their own events.

#### `POST /api/v1/bookings`

Create a booking for a future event.

```json
{
  "event_id": "EVENT_UUID",
  "tickets_booked": 2
}
```

The request fails if the event does not exist, has already occurred, or does
not have enough available seats. A successful booking reduces
`available_seats`.

`PUT /api/v1/bookings` is also registered as a legacy alias for creating a
booking.

#### `GET /api/v1/bookings` and `GET /api/v1/bookings/my-bookings`

List the authenticated user's bookings. Each result includes a nested `event`
object.

#### `PUT /api/v1/bookings/:id`

Update a booking's status. The authenticated user must own the booking.

```json
{
  "status": "confirmed"
}
```

Accepted statuses are `confirmed` and `cancelled`. Cancelling restores the
booked seats. A cancelled booking cannot be cancelled again.

#### `DELETE /api/v1/bookings/:id`

Cancel a booking owned by the authenticated user. Returns the updated booking.

`POST /api/v1/bookings/:id/cancel` is also registered as an alias for
cancellation.

### Response format

Successful responses use this general shape:

```json
{
  "success": true,
  "message": "Operation completed",
  "data": {}
}
```

Errors use JSON and include a `message`:

```json
{
  "success": false,
  "message": "Description of the error"
}
```

Unknown routes return a JSON `404` response.