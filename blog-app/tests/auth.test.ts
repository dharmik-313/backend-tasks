import request from "supertest";
import app from "../src/app";
import * as db from "../src/db/index";

beforeAll(async () => {
  await db.query("BEGIN");
});

afterAll(async () => {
  await db.query("ROLLBACK");
  await db.query("DELETE FROM users WHERE email=$1", ["test@test.com"]);
  await db.query(
    `SELECT setval(pg_get_serial_sequence('users', 'id'), 1, false);`,
  );
});

describe("POST /register", () => {
  it("should create a new user account", async () => {
    const res = await request(app).post("/auth/register").send({
      username: "tester",
      email: "test@test.com",
      password: "12345678",
      role: "admin",
    });

    expect(res.statusCode).toBe(201);
    expect(res.body.data.user.email).toBe("test@test.com");
  });

  it("should reject creating a new account", async () => {
    const res = await request(app).post("/auth/register").send({
      username: "tester",
      email: "test@test.com",
      password: "123",
    });

    expect(res.statusCode).toBe(400);
    expect(res.body.data).toBeNull();
  });
});

describe("POST /login", () => {
  it("should log user in and generate jwt", async () => {
    const res = await request(app).post("/auth/login").send({
      email: "test@test.com",
      password: "12345678",
    });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.user.email).toBe("test@test.com");
  });

  it("should prevent login", async () => {
    const res = await request(app).post("/auth/login").send({});

    expect(res.statusCode).toBe(400);
    expect(res.body.data).toBeNull();
  });
});

// describe("POST /forgot-password", () => {
//   it("should send reset email", async () => {
//     const res = await request(app).post("/forgot-password").send({
//       email: "test@test.com",
//     });

//     expect(res.statusCode).toBe(200);
//     expect(res.body.success).toBe(true);
//   });

//   it("should reject reset request", async () => {
//     const res = await request(app).post("/forgot-password").send({});

//     expect(res.statusCode).toBe(400);
//     expect(res.body.success).toBe(false);
//   });
// });

// describe("POST /reset-password", () => {
//   it("should")
// })
