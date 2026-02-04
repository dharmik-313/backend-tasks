import jwt from "jsonwebtoken";

const KEY = "pvt";

export function generateToken(payload: any) {
  return jwt.sign(payload, KEY, {
    expiresIn: "7d",
    algorithm: "HS256",
  });
}

export function verifyToken(token: string) {
  const decoded = jwt.verify(token, KEY, { algorithms: ["HS256"] });

  if (typeof decoded === "string" || !decoded.user) return null;

  return decoded;
}
