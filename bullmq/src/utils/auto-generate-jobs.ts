import { notificationQueue, mailQueue } from "../bullmq/queues";

function generateJobs() {
  const welcomeJob = {
    to: "test@gmail.com",
    subject: "Test email",
    body: "This auto-generated email is for testing purposes. Do not reply.",
  };

  const notificationJob = {
    title: "Test Notification",
    message: "This is a test notification",
  };

  if (Math.random() > 0.5) {
    mailQueue.add("test-mail", welcomeJob);
    console.log("GENERATED MAIL");
  } else {
    notificationQueue.add("test-notification", notificationJob);
    console.log("GENERATED NOTFICATION");
  }

  const waitTime = Math.floor(Math.random() * 4) + 2;

  setTimeout(generateJobs, waitTime * 1000);
}

generateJobs();
