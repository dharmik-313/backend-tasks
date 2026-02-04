class JobScheduler {
  jobs: Map<string, any>;

  constructor() {
    this.jobs = new Map();
  }

  addJob(name: string, job: () => Promise<any>, intervalMs: number) {
    if (this.jobs.has(name)) {
      throw new Error("Job already exists");
    }

    const timer = setInterval(async () => {
      try {
        const data = await job();
        console.log(`${name} - ${data}`);
      } catch (error) {
        console.error(error);
      } finally {
        // this.removeJob(name);
      }
    }, intervalMs);

    this.jobs.set(name, timer);
  }

  // removeJob(name: string) {
  //   const job = this.jobs.get(name);
  //   if (!job) return;

  //   clearInterval(job);
  //   this.jobs.delete(name);
  // }
}

const jobScheduler = new JobScheduler();

jobScheduler.addJob(
  "1",
  () => {
    return Promise.resolve("EVERY 5 SECONDS");
  },
  5000
);
jobScheduler.addJob(
  "2",
  () => {
    return Promise.resolve("EVERY SECOND");
  },
  1000
);
// // jobScheduler.addJob(
// //   "3",
// //   () => {
// //     return Promise.resolve("HELLO");
// //   },
// //   1500
// // );
// // jobScheduler.addJob(
// //   "4",
// //   () => {
// //     return Promise.resolve("HELLO");
// //   },
// //   1000
// // );
