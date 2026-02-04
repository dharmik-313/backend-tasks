import { CronJob } from "cron";

new CronJob(
  "* * * * * *",
  () => {
    console.log("EVERY SECOND");
  },
  null,
  true
);

new CronJob(
  "*/3 * * * * *",
  () => {
    console.log("EVERY 3 SECONDS");
  },
  null,
  true
);
