import { pool } from "../../config/db";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import config from "../../config/env";
import type { IAuth } from "./auth.interface";

const signUpService = async (payload: IAuth) => {
  const { name, email, password, role } = payload;

  const existingUser = await pool.query(
    `SELECT id FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1;`,
    [email],
  );

  if (existingUser.rows.length > 0) {
    throw new Error("Email already exists");
  }

  const hashPassword = await bcrypt.hash(password, 10);

  const result = await pool.query(
    `
        INSERT INTO users (name, email, password, role)
        VALUES ($1,$2,$3,COALESCE($4, 'attendee')) RETURNING *;
        `,
    [name, email, hashPassword, role],
  );
  delete result.rows[0].password;
  return result.rows[0];
};

// login service
const logInService = async (payload: any) => {
  const { email: userEmail, password } = payload;
  const user = await pool.query(
    `SELECT *
   FROM users
   WHERE LOWER(email) = LOWER($1)
   LIMIT 1`,
    [userEmail.trim()],
  );
  // console.log(user.rowCount);
  // if (user.rowCount === 0) {
  //   throw new Error("User not found!!!");
  // }

  const matchPass = await bcrypt.compare(password, user.rows[0].password);
  if (user.rowCount === 0 || !matchPass) {
    throw new Error("invalid email or password");
  }
  const { id, name, email, role } = user.rows[0];
  const payloadData = {
    id: id,
    name: name,
    email: email,
    role: role,
  };

  const token = jwt.sign(payloadData, config.jwt_secret as string, {
    expiresIn: "1h",
  });

  delete user.rows[0].password;
  delete user.rows[0].created_at;
  delete user.rows[0].updated_at;

  return { token, user: user.rows[0] };
};

export const authService = {
  signUpService,
  logInService,
};
