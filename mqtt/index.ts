import mqtt from "mqtt";
// const mqtt = require("mqtt");
const client = mqtt.connect("mqtt://test.mosquitto.org");

client.on("connect", () => {
  client.subscribe("temprature", (err) => {
    if (!err) {
      client.publish("temprature", "temperature is 30C");
    }
  });
});

client.on("error", (error) => {
  console.log("Can't connect", error);
});

client.on("message", (topic, message) => {
  console.log(`TOPIC: ${topic} MESSAGE: ${message.toString()}`);
  // client.end();
});

// CLI
// mqtt sub -t 'temp' -h 'test.mosquitto.org' -v

// mqtt pub -t 'temp' -h 'test.mosquitto.org' -m 'message here'
