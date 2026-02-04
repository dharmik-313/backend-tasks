import { Pool } from "pg";
import { db_config as config } from "../utils/config";

const pool = new Pool({
  database: config.DB_DATABASE,
  user: config.DB_USER,
  password: config.DB_PASSWORD,
  host: config.DB_HOST,
  port: 5432,
});

(async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      email TEXT UNIQUE NOT NULL CHECK(email LIKE '%_@_%.__%'),
      password_hash TEXT NOT NULL,
      username TEXT UNIQUE NOT NULL CHECK (LENGTH(username) >= 3),
      createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
      `);

  await pool.query(`
    CREATE OR REPLACE FUNCTION update_modified_column()
    RETURNS TRIGGER AS $$
    BEGIN
    NEW.updated_at = now();
    RETURN NEW;
    END;
    $$ language 'plpgsql';`);

  await pool.query(
    `CREATE OR REPLACE TRIGGER update_modified_time BEFORE UPDATE ON users FOR EACH ROW EXECUTE PROCEDURE update_modified_column()`,
  );
})();

export const query = (text: string, params?: any[]) => pool.query(text, params);
