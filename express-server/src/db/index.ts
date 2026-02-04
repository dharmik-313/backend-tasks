import { Pool } from "pg";

const pool = new Pool({
  database: "express-server",
  user: "postgres",
  password: "admin",
  host: "localhost",
  port: 5432,
});

(async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS USERS (
      id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      username TEXT NOT NULL CHECK (LENGTH(username) >= 3),
      password TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL CHECK (email LIKE '%_@_%.__%'),
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      ) `);

  await pool.query(`
   CREATE OR REPLACE FUNCTION update_modified_column()
    RETURNS TRIGGER AS $$
    BEGIN
    NEW.updated_at = now();
    RETURN NEW;
    END;
    $$ language 'plpgsql'; `);

  await pool.query(
    ` CREATE OR REPLACE TRIGGER update_modified_time BEFORE UPDATE ON users FOR EACH ROW EXECUTE PROCEDURE update_modified_column(); `,
  );
})();

export const query = (text: string, params?: any[]) => pool.query(text, params);
