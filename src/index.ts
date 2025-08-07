import express from "express";
import dotenv from "dotenv";
import helmet from "helmet";
import cors from "cors";
import { APP_CONFIG } from "./constants";
import { ChatController, HealthController } from "./controllers";
import {
  chatRateLimit,
  strictRateLimit,
  apiKeyAuth,
  requestSizeLimit,
  validateChatInput,
  securityHeaders,
  securityLogger,
} from "./middleware/security.middleware";
import SecurityMonitor from "./middleware/security.monitor";

dotenv.config();

const app = express();
const securityMonitor = SecurityMonitor.getInstance();

app.use(helmet());
app.use(securityHeaders);
app.use(securityLogger);
app.use(securityMonitor.trackRequest.bind(securityMonitor));

app.use(
  cors({
    origin: process.env.ALLOWED_ORIGINS?.split(",") || [
      "http://localhost:3000",
    ],
    credentials: true,
    methods: ["GET", "POST"],
    allowedHeaders: ["Content-Type", "Authorization", "X-API-Key"],
  })
);

app.use(express.json({ limit: APP_CONFIG.MAX_REQUEST_SIZE }));
app.use(requestSizeLimit);

app.post(
  "/chat",
  apiKeyAuth,
  chatRateLimit,
  strictRateLimit,
  validateChatInput,
  ChatController.handleChatRequest
);
app.get("/health", HealthController.handleHealthCheck);
app.get("/security/status", HealthController.handleSecurityStatus);

app.listen(APP_CONFIG.PORT, () => {
  console.log(`🚀 Server running at http://localhost:${APP_CONFIG.PORT}`);
});
