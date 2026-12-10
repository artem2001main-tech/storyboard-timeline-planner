import { createApp } from "./app.js";
import { envConfig } from "./config/env.js";

const app = createApp();

app.listen(envConfig.port, () => {
  console.log(
    `[server] Storyboard API запущено на http://localhost:${envConfig.port} (${envConfig.nodeEnv})`,
  );
});