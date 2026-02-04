import request from "supertest";
import app from "../src/app";
import * as db from "../src/db/index";

let token: string;

// beforeEach(async () => {
// });

beforeAll(async () => {
  await db.query("BEGIN");
  const res = await request(app).post("/auth/register").send({
    username: "tester",
    email: "test@test.com",
    password: "12345678",
    role: "admin",
  });

  token = res.body.data.token;
});

afterAll(async () => {
  await db.query("ROLLBACK");
  await db.query("DELETE FROM users WHERE email=$1", ["test@test.com"]);
  await db.query(
    `
    SELECT setval(pg_get_serial_sequence('users', 'id'), 1, false);
    `,
  );
  await db.query(
    `
    SELECT setval(pg_get_serial_sequence('blogs', 'id'), 1, false);
    `,
  );
});

describe("POST /v1/blogs", () => {
  it("should create a new blog", async () => {
    const res = await request(app)
      .post("/v1/blogs")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Testing blog",
        content: "Hello world",
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.data.title).toBe("Testing blog");
  });

  it("should reject creation of new blog", async () => {
    const res = await request(app)
      .post("/v1/blogs")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "",
        content: "",
      });

    expect(res.statusCode).toBe(400);
  });
});

describe("GET /v1/blogs", () => {
  it("should return list of blogs", async () => {
    const res = await request(app).get("/v1/blogs");

    expect(res.statusCode).toBe(200);
    expect(res.body.data).toBeDefined();
  });
});

describe("GET /v1/blogs/:id", () => {
  it("should return blog with specified id", async () => {
    const res = await request(app).get("/v1/blogs/1");

    expect(res.statusCode).toBe(200);
    expect(res.body.data).toBeDefined();
  });
});

describe("PUT /v1/blogs/:id", () => {
  it("should update blog with new data", async () => {
    const res = await request(app)
      .put("/v1/blogs/1")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Updated title",
        content: "updated content",
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.title).toBe("Updated title");
    expect(res.body.data.content).toBe("updated content");
  });

  it("should reject updation of the blog", async () => {
    const res = await request(app)
      .post("/v1/blogs")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "",
        content: "",
      });

    expect(res.statusCode).toBe(400);
  });
});

describe("DELETE /v1/blogs/:id", () => {
  it("should delete the blog with given id", async () => {
    const res = await request(app)
      .delete("/v1/blogs/1")
      .set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data.id).toBe(1);
  });
});
