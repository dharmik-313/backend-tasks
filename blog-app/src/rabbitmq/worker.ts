import amqp from "amqplib";
import config from "../config/config";
import { sendMail } from "../utils/mail";
import { ServerError } from "../utils/error";

const MAX_ATTEMPTS = 3;

async function processJob(job: {
  type: "welcome-mail" | "new-login";
  payload: any;
}) {
  try {
    if (!job.payload.to)
      throw new ServerError("email to not received for mail");

    switch (job.type) {
      case "welcome-mail":
        await sendMail({ type: "welcome", to: job.payload.to });
        break;
      case "new-login":
        if (!job.payload.ip)
          throw new ServerError("request ip not received for new login mail");
        await sendMail({
          type: "new-login",
          to: job.payload.to,
          ip: job.payload.ip,
        });
      default:
        break;
    }
  } catch (error) {
    throw error;
  }
}

(async () => {
  try {
    const connection = await amqp.connect(config.rabbitmq_url);
    const channel = await connection.createChannel();

    const queue = "jobs";

    channel.assertQueue(queue, { durable: true });
    channel.prefetch(1);

    channel.consume(queue, async (msg) => {
      const job = JSON.parse(msg.content.toString());
      try {
        console.log("RECEVIED JOB:", job);

        await processJob(job);

        console.log("DONE: ", job);

        channel.ack(msg);
      } catch (error) {
        console.log(error);
        console.log("FAILED JOB: ", msg.content.toString());

        ++job.attempt;

        if (job.attempt > MAX_ATTEMPTS) {
          channel.nack(msg, false, false);
        } else {
          channel.sendToQueue(queue, Buffer.from(JSON.stringify(job)), {
            persistent: true,
          });
          channel.ack(msg);
        }
      }
    });
  } catch (error) {
    console.error(error);
  }
})();
