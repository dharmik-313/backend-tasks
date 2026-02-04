import { ConnectionOptions, Worker } from "bullmq";
import IORedis from "ioredis";
import { mail } from "../utils/mail";

const connection = new IORedis({ maxRetriesPerRequest: null });

const worker = new Worker<{ to: string; subject: string; body: string }>(
  "mail",
  async (job) => {
    const { to, subject, body } = job.data;

    await mail(to, subject, body);
  },
  {
    connection: connection as ConnectionOptions,
    removeOnComplete: { count: 100 },
    removeOnFail: { count: 500 },
  },
);

worker.on("active", (job) => {
  console.log(`${job.name} activated by email worker ${worker.id}`);
});

worker.on("completed", (job) => {
  console.log(`${job.name} completed by email worker ${worker.id}`);
});

worker.on("failed", (job) => {
  console.log(`Failed Job ${job?.name} Reason: ${job?.failedReason}`);
});

worker.on("error", (err) => {
  console.error(err);
});
