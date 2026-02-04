import winston from "winston";
import "winston-daily-rotate-file";
import config from "../config/config";

const fileRotateTransport = new winston.transports.DailyRotateFile({
  filename: "./logs/server-%DATE%.log",
});

const logger = winston.createLogger({
  level: config.level,
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json(),
    // winston.format.printf(
    //   (info) => `[${info.timestamp}] ${info.level}: ${info.message}`
    // )
  ),
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.timestamp(),
        winston.format.printf(
          ({ message, level, timestamp }) => `${level} ${message}`,
        ),
      ),
    }),
    // new winston.transports.File({
    //   filename: "server.log",
    // }),
    // new winston.transports.File({
    //   filename: "server-errors.log",
    //   level: "error",
    // }),
    fileRotateTransport,
  ],
});

export default logger;
