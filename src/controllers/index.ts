import { Request, Response } from "express";
import axios from "axios";
import type { AskLocationBody } from "../types";
import { ERROR_MESSAGES } from "../constants";
import { ChatHandler } from "../handlers/intent.handler";
import { ValidationUtils } from "../utils";
import SecurityMonitor from "../middleware/security.monitor";

interface ApiError {
  error: string;
  details?: string;
}

export class ChatController {
  static async handleChatRequest(
    req: Request<{}, {}, AskLocationBody>,
    res: Response
  ): Promise<void> {
    try {
      const validationError = ValidationUtils.validateChatRequest(req.body);
      if (validationError) {
        res.status(400).json({ error: validationError } as ApiError);
        return;
      }

      const { prompt } = req.body;

      const result = await ChatHandler.processChat(prompt);
      res.json(result);
    } catch (error) {
      ChatController.handleError(error, res);
    }
  }

  private static handleError(error: unknown, res: Response): void {
    if (axios.isAxiosError(error)) {
      res.status(500).json({
        error: ERROR_MESSAGES.GOOGLE_MAPS_API_FAILED,
        details: error.response?.data || error.message,
      } as ApiError);
      return;
    }

    if (error instanceof Error) {
      switch (error.message) {
        case ERROR_MESSAGES.LLM_PARSE_FAILED:
          res
            .status(500)
            .json({ error: ERROR_MESSAGES.LLM_PARSE_FAILED } as ApiError);
          return;

        case ERROR_MESSAGES.API_KEY_NOT_CONFIGURED:
          res
            .status(500)
            .json({ error: ERROR_MESSAGES.API_KEY_NOT_CONFIGURED } as ApiError);
          return;
      }
    }

    res
      .status(500)
      .json({ error: ERROR_MESSAGES.INTERNAL_SERVER_ERROR } as ApiError);
  }
}

export class HealthController {
  static handleHealthCheck(req: Request, res: Response): void {
    res.json({
      status: "healthy",
      timestamp: new Date().toISOString(),
      service: "maps-api-backend",
    });
  }

  static handleSecurityStatus(req: Request, res: Response): void {
    const apiKey = req.headers["x-api-key"] as string;
    const validApiKey = process.env.API_KEY;

    if (!validApiKey || apiKey !== validApiKey) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const monitor = SecurityMonitor.getInstance();
    const metrics = monitor.getMetrics();
    const alerts = monitor.getAlerts();

    res.json({
      status: "ok",
      timestamp: new Date().toISOString(),
      metrics,
      alerts: alerts.slice(-10),
      securityLevel: SecurityController.calculateSecurityLevel(metrics),
    });
  }
}

class SecurityController {
  static calculateSecurityLevel(metrics: any): string {
    const { totalRequests, rateLimitViolations, invalidApiKeys } = metrics;

    if (totalRequests === 0) return "normal";

    const violationRate =
      (rateLimitViolations + invalidApiKeys) / totalRequests;

    if (violationRate > 0.3) return "high";
    if (violationRate > 0.1) return "medium";
    return "normal";
  }
}
