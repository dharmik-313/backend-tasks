import { Pool } from "pg";
import { conversationSchema, messagesSchema, usersSchema } from "./schemas";

const pool = new Pool({
  host: "localhost",
  port: 5432,
  database: "chatsapp",
  user: "postgres",
  password: "admin",
});

export async function initDB() {
  await pool.query(usersSchema);
  await pool.query(conversationSchema);
  await pool.query(messagesSchema);
}

export const query = (text: string, params?: any[]) => pool.query(text, params);
