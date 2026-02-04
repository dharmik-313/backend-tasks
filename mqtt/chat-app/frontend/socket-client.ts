const socket = new WebSocket("ws://localhost:8080");

socket.addEventListener("open", (e) => {
  console.log("SOCKET CONNECTED");
  socket.send("HELLO SERVER!");
});

socket.addEventListener("message", (e) => {
  console.log("Message received: ", e.data);
});

socket.addEventListener("close", (e) => {
  console.log("IM OUT");
});

socket.addEventListener("error", console.error);
