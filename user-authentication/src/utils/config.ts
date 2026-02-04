import dotenv from "dotenv";

dotenv.config();

interface DBConfig {
  DB_HOST: string;
  DB_PASSWORD: string;
  DB_USER: string;
  DB_DATABASE: string;
}

interface Config {
  SESSION_SECRET: string;
}

export const db_config: DBConfig = {
  DB_HOST: process.env.DB_HOST || "localhost",
  DB_PASSWORD: process.env.DB_PASSWORD || "admin",
  DB_USER: process.env.DB_USER || "postgres",
  DB_DATABASE: process.env.DB_DATABASE || "user-auth",
};

export const config: Config = {
  SESSION_SECRET: process.env.SESSION_SECRET || "somesecret",
};
