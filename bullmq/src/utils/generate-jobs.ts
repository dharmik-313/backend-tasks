import { exit } from "process";
import { notificationQueue, mailQueue } from "../bullmq/queues";

const testMailJob = {
  to: "test@gmail.com",
  subject: "Test email",
  body: "This auto-generated email is for testing purposes. Do not reply.",
};

const testNotificationJob = {
  title: "Test Notification",
  message: "This is a test notification",
};

const DEFAULT_TEST_PRIORITY = 99;

async function addJob(
  queue: "notification" | "mail",
  idx: number,
  priority: number = DEFAULT_TEST_PRIORITY,
) {
  switch (queue) {
    case "mail":
      await mailQueue.add(
        "test-mail",
        { ...testMailJob, subject: `Test email ${idx}` },
        { priority },
      );
      break;
    case "notification":
      await notificationQueue.add(
        "test-notification",
        { ...testNotificationJob, title: `Test notification ${idx}` },
        { priority },
      );
      break;
  }
}

async function generateJobs() {
  const queue = (process.argv[2] as "mail" | "notification") ?? "notification";
  const count = Number(process.argv[3]) ?? 5;

  console.log(`-----GENERATING ${count} JOBS-----`);
  for (let i = 0; i < count; i++) {
    await addJob(queue, i);
  }

  console.log(`-----FINISHED GENERATING ${count} JOBS-----`);
  exit();
}

generateJobs();
