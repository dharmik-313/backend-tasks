import amqp from "amqplib";

(async () => {
  try {
    const con = await amqp.connect("amqp://localhost");

    const channel = await con.createChannel();
    const queue = "task_queue";

    channel.prefetch(1);

    await channel.assertQueue(queue, { durable: true });

    await channel.consume(queue, (message) => {
      if (!message) return;

      const seconds = message?.content.toString().split(".").length - 1;

      console.log("RECEIVED ", message.content.toString());

      setTimeout(() => {
        console.log("DONE ", message?.content.toString());
        channel.ack(message);
      }, seconds * 1000);
    });
  } catch (error) {
    console.error(error);
  }
})();
