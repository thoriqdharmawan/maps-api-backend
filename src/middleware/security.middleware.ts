import { Request, Response, NextFunction } from "express";
import rateLimit from "express-rate-limit";
import { body, validationResult } from "express-validator";
import { APP_CONFIG } from "../constants";

export const chatRateLimit = rateLimit({
  windowMs: APP_CONFIG.RATE_LIMIT_WINDOW,
  max: APP_CONFIG.RATE_LIMIT_MAX_REQUESTS,
  message: {
    error: "Too many requests from this IP, please try again after 15 minutes.",
    retryAfter: "15 minutes",
  },
  standardHeaders: true,
  legacyHeaders: false,
  // Skip rate limiting for requests with valid API key
  skip: (req: Request) => {
    const apiKey = req.headers["x-api-key"] as string;
    const validApiKey = process.env.API_KEY;
    return !!(validApiKey && apiKey === validApiKey);
  },
});

// More restrictive rate limit for unauthenticated requests
export const strictRateLimit = rateLimit({
  windowMs: APP_CONFIG.RATE_LIMIT_WINDOW,
  max: APP_CONFIG.RATE_LIMIT_MAX_REQUESTS_UNAUTH,
  message: {
    error: "Too many requests. Please use API key for higher rate limits.",
    retryAfter: "15 minutes",
  },
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req: Request) => {
    const apiKey = req.headers["x-api-key"] as string;
    const validApiKey = process.env.API_KEY;
    return !!(validApiKey && apiKey === validApiKey);
  },
});

export const apiKeyAuth = (req: Request, res: Response, next: NextFunction) => {
  const apiKey = req.headers["x-api-key"] as string;
  const validApiKey = process.env.API_KEY;

  if (!validApiKey) {
    console.warn("API_KEY not configured. API key authentication is disabled.");
    return next();
  }

  if (apiKey) {
    if (apiKey === validApiKey) {
      return next();
    } else {
      return res.status(401).json({
        error: "Invalid API key",
      });
    }
  }

  next();
};

export const requestSizeLimit = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const maxSize = 10 * 1024; // 10KB max request size

  if (req.headers["content-length"]) {
    const contentLength = parseInt(req.headers["content-length"]);
    if (contentLength > maxSize) {
      return res.status(413).json({
        error: "Request too large. Maximum size is 10KB.",
      });
    }
  }

  next();
};

export const validateChatInput = [
  body("prompt")
    .trim()
    .isLength({ min: 1, max: 1000 })
    .withMessage("Prompt must be between 1 and 1000 characters")
    .matches(/^[a-zA-Z0-9\s\.,\?\!\-\(\)\/\:\;\"\']+$/)
    .withMessage("Prompt contains invalid characters"),

  (req: Request, res: Response, next: NextFunction) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: "Invalid input",
        details: errors.array(),
      });
    }
    next();
  },
];

export const securityHeaders = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("X-XSS-Protection", "1; mode=block");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.removeHeader("X-Powered-By");
  next();
};

export const securityLogger = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const timestamp = new Date().toISOString();
  const ip = req.ip || req.connection.remoteAddress;
  const userAgent = req.headers["user-agent"];
  const hasApiKey = !!req.headers["x-api-key"];

  console.log(
    `[${timestamp}] ${req.method} ${req.path} - IP: ${ip} - API Key: ${
      hasApiKey ? "Yes" : "No"
    } - UA: ${userAgent}`
  );

  next();
};
