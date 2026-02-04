import { ConnectionOptions, Worker } from "bullmq";
import IORedis from "ioredis";
import notifier from "node-notifier";

const connection = new IORedis({ maxRetriesPerRequest: null });

const worker = new Worker<{ title: string; message: string }>(
  "notification",
  async (job) => {
    await new Promise((resovle) => {
      setTimeout(() => {
        notifier.notify({
          title: job.data.title,
          message: job.data.message,
        });
        resovle(true);
      }, 2000);
    });
  },
  {
    connection: connection as ConnectionOptions,
    removeOnComplete: {
      count: 100,
    },
    removeOnFail: {
      count: 500,
    },
  },
);

worker.on("active", (job) => {
  console.log(`${job.id} activated by notification worker ${worker.id}`);
});

worker.on("completed", (job) => {
  console.log(`${job.id} completed by notification worker ${worker.id}`);
});

worker.on("failed", (job) => {
  console.log(`Failed Job ${job?.id} Reason: ${job?.failedReason}`);
});

worker.on("error", (err) => {
  console.error(err);
});
