import { Pool } from "pg";
import config from "../config/config";

const pool = new Pool({
  host: "localhost",
  port: 5432,
  user: "postgres",
  password: config.db_password,
  database: config.database,
});

const createTables = async () => {
  // await pool.query(`CREATE TYPE role as ENUM('admin', 'editor', 'user')`);
  // await pool.query(`CREATE TYPE permission AS ENUM('read', 'write')`);
  await pool.query(`CREATE TABLE IF NOT EXISTS users (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    username TEXT NOT NULL CHECK(LENGTH(username) >=3),
    email TEXT NOT NULL UNIQUE CHECK(email LIKE '%_@_%.__%'),
    password_hash TEXT NOT NULL,
    role ROLE NOT NULL DEFAULT 'user',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`);

  await pool.query(`CREATE TABLE IF NOT EXISTS blogs (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title TEXT NOT NULL CHECK(LENGTH(title) > 10 AND LENGTH(title) < 100),
    content TEXT NOT NULL CHECK(LENGTH(content) < 1500),
    user_id INT REFERENCES users(id) ON DELETE CASCADE NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`);

  await pool.query(`CREATE TABLE IF NOT EXISTS blog_photos (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    blog_id INT REFERENCES blogs(id) NOT NULL,
    bucket TEXT NOT NULL,
    object_name TEXT NOT NULL,
    url TEXT NOT NULL
  )`);

  await pool.query(`CREATE TABLE IF NOT EXISTS comments (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id INT REFERENCES users(id) ON DELETE CASCADE NOT NULL,
    blog_id INT REFERENCES blogs(id) ON DELETE CASCADE NOT NULL,
    content TEXT NOT NULL CHECK(LENGTH(content) < 250),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`);

  await pool.query(`CREATE TABLE IF NOT EXISTS likes (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id INT REFERENCES users(id) ON DELETE CASCADE NOT NULL,
    blog_id INT REFERENCES blogs(id) ON DELETE CASCADE NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, blog_id)
  )`);

  await pool.query(`CREATE TABLE IF NOT EXISTS password_reset_tokens (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    token_hash TEXT NOT NULL,
    user_id INT REFERENCES users(id) ON DELETE CASCADE NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NOT NULL DEFAULT (now() + INTERVAL '10 minutes')
  )`);

  await pool.query(`CREATE TABLE IF NOT EXISTS user_permissions (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id INT REFERENCES users(id) ON DELETE CASCADE UNIQUE NOT NULL,
    blogs permission,
    comments permission,
    likes permission,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`);

  await pool.query(`CREATE OR REPLACE FUNCTION assign_permissions_function()
      RETURNS TRIGGER
    AS $$
    BEGIN
      INSERT INTO user_permissions (user_id, blogs, comments, likes) VALUES (NEW.id, 'read', 'read', 'read');

      RETURN NEW;
    END; $$ LANGUAGE PLPGSQL`);

  await pool.query(
    `CREATE OR REPLACE TRIGGER assign_permissions AFTER INSERT ON users FOR EACH ROW EXECUTE FUNCTION assign_permissions_function()`,
  );
};

createTables();

export const query = (text: string, params?: unknown[]) =>
  pool.query(text, params);
