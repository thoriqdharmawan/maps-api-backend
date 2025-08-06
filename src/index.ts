import express from "express";
import dotenv from "dotenv";
import { APP_CONFIG } from "./constants";
import { ChatController, HealthController } from "./controllers";

dotenv.config();

const app = express();
app.use(express.json());

app.post("/chat", ChatController.handleChatRequest);
app.get("/health", HealthController.handleHealthCheck);

app.listen(APP_CONFIG.PORT, () => {
  console.log(`🚀 Server running at http://localhost:${APP_CONFIG.PORT}`);
});
