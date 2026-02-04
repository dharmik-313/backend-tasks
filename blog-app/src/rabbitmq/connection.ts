import amqp, { Channel, ChannelModel } from "amqplib";

let connection: ChannelModel;
let channel: Channel;

export const connect = async () => {
  try {
    connection = await amqp.connect("amqp://localhost");
    channel = await connection.createChannel();
  } catch (error) {
    throw error;
  }
};

export const getChannel = async () => {
  await connect();
  if (!channel) throw new Error("Channel not initialized");
  return channel;
};
