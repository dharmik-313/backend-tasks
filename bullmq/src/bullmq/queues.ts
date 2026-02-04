import { ConnectionOptions, Queue } from "bullmq";
import IORedis from "ioredis";

const connection = new IORedis();

export const mailQueue = new Queue("mail", {
  connection: connection as ConnectionOptions,
  defaultJobOptions: {
    attempts: 3,
  },
});

export const notificationQueue = new Queue("notification", {
  connection: connection as ConnectionOptions,
});
