import dotenv from "dotenv";

dotenv.config();

type Config = {
  port: number;
  db_password: string;
  database: string;
};

export const config: Config = {
  port: Number(process.env.PORT) || 3000,
  db_password: process.env.DB_PASSWORD || "admin",
  database: process.env.DATABASE || "mail",
};
