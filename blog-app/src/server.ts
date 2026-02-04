import config from "./config/config";
import app from "./app";
import { connect } from "./rabbitmq/connection";

(async () => {
  await connect();

  app.listen(config.port, () => {
    console.log(`Listening on port ${config.port}`);
  });
})();
