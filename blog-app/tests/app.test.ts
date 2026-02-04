import request from "supertest";
import app from "../src/app";

describe("GET /ping", () => {
  it("should return pong message", async () => {
    const response = await request(app).get("/ping");
    expect(response.statusCode).toBe(200);
    expect(response.text).toBe("pong");
  });
});
