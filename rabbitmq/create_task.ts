import amqp from "amqplib";

(async () => {
  try {
    const con = await amqp.connect("amqp://localhost");
    const channel = await con.createChannel();

    const queue = "task_queue";

    const message = process.argv[2] || "Hello world";

    await channel.assertQueue(queue, { durable: true });

    channel.sendToQueue(queue, Buffer.from(message), { persistent: true });
    console.log("SENT: ", message);

    setTimeout(() => {
      con.close();
    }, 500);
  } catch (error) {
    console.error(error);
  }
})();
