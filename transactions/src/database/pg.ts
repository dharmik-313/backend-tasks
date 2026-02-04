import { Pool } from "pg";

const pool = new Pool({
  host: "localhost",
  port: 5432,
  user: "postgres",
  password: "admin",
  database: "transactions",
});

async function createTables() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      post_count INT NOT NULL DEFAULT 0,
      email TEXT NOT NULL UNIQUE CHECK(email LIKE '%_@_%.__%'),
      password_hash TEXT NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    )`);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS posts (
      id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      title TEXT NOT NULL CHECK (LENGTH(title) < 250),
      content TEXT NOT NULL CHECK (LENGTH(content) < 5000),
      user_id INT REFERENCES users(id) ON DELETE CASCADE NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    )`);

  // await pool.query("DROP FUNCTION IF EXISTS delete_post(post_id INT)");

  await pool.query(`
    CREATE OR REPLACE FUNCTION delete_post(post_id INT)
    RETURNS posts AS $$
    DECLARE deleted_post posts;
    BEGIN
      DELETE FROM posts WHERE id = post_id RETURNING * INTO deleted_post;

      IF NOT FOUND THEN
        RAISE EXCEPTION 'Post with id does not exist';
      END IF;

      UPDATE users SET post_count = GREATEST(post_count-1,0) WHERE id = deleted_post.user_id;

      IF NOT FOUND THEN
        RAISE EXCEPTION 'User for post does not exist';
      END IF;

      RETURN deleted_post;
    END;
    $$ LANGUAGE plpgsql
    `);

  await pool.query(`
    CREATE OR REPLACE FUNCTION update_updated_at()
    RETURNS TRIGGER AS $$
    BEGIN
      NEW.updated_at = now();
      RETURN NEW;
    END;
    $$ language 'plpgsql';`);

  await pool.query(`
    CREATE OR REPLACE TRIGGER update_users_time BEFORE UPDATE ON users FOR EACH ROW EXECUTE PROCEDURE update_updated_at();`);

  await pool.query(`
    CREATE OR REPLACE TRIGGER update_posts_time BEFORE UPDATE ON posts FOR EACH ROW EXECUTE PROCEDURE update_updated_at();`);
}

createTables();

export const query = (text: string, params?: any[]) => pool.query(text, params);
