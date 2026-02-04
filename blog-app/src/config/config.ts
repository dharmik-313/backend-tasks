import dotenv from "dotenv";
import type { StringValue } from "ms";

dotenv.config();

// type LoggerLevel =
//   | "error"
//   | "warn"
//   | "info"
//   | "http"
//   | "verbose"
//   | "debug"
//   | "silly";

interface Config {
  port: number;
  db_password: string;
  database: string;
  jwt_secret: string;
  token_expire: StringValue;
  level: string;
  smtp_user: string;
  smtp_password: string;
  rabbitmq_url: string;
  caching: {
    popularity_ttl: number;
    popularity_threshold: number;
    popular_ttl: number;
    default_ttl: number;
  };
  minio: {
    endpoint: string;
    port: number;
    accesskey: string;
    secretkey: string;
    buckets: {
      blog_photos: string;
    };
  };
}

const config: Config = {
  port: Number(process.env.PORT) || 3000,
  db_password: process.env.DB_PASSWORD || "admin",
  database: process.env.DATABASE || "blog-app",
  jwt_secret: process.env.JWT_SECRET || "secret",
  token_expire: (process.env.TOKEN_EXPIRE as StringValue) || "1d",
  level: process.env.LOGGER_LEVEL || "info",
  smtp_user: process.env.STMP_USER || "mathew95@ethereal.email",
  smtp_password: process.env.SMTP_PASSWORD!,
  rabbitmq_url: process.env.RABBITMQ_URL || "amqp://localhost",
  caching: {
    popularity_ttl: Number(process.env.POPULARITY_TTL) || 60 * 60 * 5,
    popularity_threshold: Number(process.env.POPULARITY_THRESHOLD) || 5,
    popular_ttl: Number(process.env.POPULAR_THRESHOLD) || 60 * 60 * 24,
    default_ttl: Number(process.env.POPULAR_THRESHOLD) || 60 * 30,
  },
  minio: {
    endpoint: process.env.MINIO_ENDPOINT || "http://localhost",
    port: Number(process.env.MINIO_PORT) || 9000,
    accesskey: process.env.MINIO_ACCESS_KEY,
    secretkey: process.env.MINIO_SECRET_KEY,
    buckets: {
      blog_photos: "blog-photos",
    },
  },
};

export default config;
