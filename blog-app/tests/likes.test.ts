import request from "supertest";
import app from "../src/app";
import * as db from "../src/db/index";

let token: string;

beforeAll(async () => {
  await db.query("BEGIN");
  const res = await request(app).post("/auth/register").send({
    username: "tester",
    email: "test@test.com",
    password: "12345678",
    role: "admin",
  });

  token = res.body.data.token;

  await request(app)
    .post("/v1/blogs")
    .set("Authorization", `Bearer ${token}`)
    .send({
      title: "Testing blog",
      content: "Testing blog content",
    });
});

afterAll(async () => {
  await db.query("ROLLBACK");
  await db.query("DELETE FROM users WHERE email=$1", ["test@test.com"]);
  await db.query(
    `SELECT setval(pg_get_serial_sequence('users', 'id'), 1, false);`,
  );
  await db.query(
    `SELECT setval(pg_get_serial_sequence('blogs', 'id'), 1, false);`,
  );
  await db.query(
    `SELECT setval(pg_get_serial_sequence('likes', 'id'), 1, false);`,
  );
});

describe("POST /v1/blogs/:id/likes", () => {
  it("should add a like to blog with given id", async () => {
    const res = await request(app)
      .post("/v1/blogs/1/likes")
      .set("Authorization", `Bearer ${token}`)
      .send();

    expect(res.statusCode).toBe(201);
    expect(res.body.data.blog_id).toBe(1);
  });
});
