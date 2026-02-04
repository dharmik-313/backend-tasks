import WebSocket, { WebSocketServer } from "ws";

const wss = new WebSocketServer({
  port: 8080,
});

wss.addListener("connection", (ws) => {
  ws.on("error", console.error);

  ws.on("message", (message) => {
    console.log("message received: ", message.toString());
  });
  ws.send("Welcome to the server");

  ws.on("close", () => {
    console.log("VISIT SOON");
  });
});
