import { Request, Response, NextFunction } from "express";

interface SecurityMetrics {
  rateLimitViolations: number;
  invalidApiKeys: number;
  requestSizeViolations: number;
  validationErrors: number;
  totalRequests: number;
  lastReset: Date;
}

class SecurityMonitor {
  private static instance: SecurityMonitor;
  private metrics: SecurityMetrics;
  private alerts: string[] = [];

  private constructor() {
    this.metrics = {
      rateLimitViolations: 0,
      invalidApiKeys: 0,
      requestSizeViolations: 0,
      validationErrors: 0,
      totalRequests: 0,
      lastReset: new Date(),
    };

    // Reset metrics every hour
    setInterval(() => {
      this.resetMetrics();
    }, 60 * 60 * 1000);
  }

  static getInstance(): SecurityMonitor {
    if (!SecurityMonitor.instance) {
      SecurityMonitor.instance = new SecurityMonitor();
    }
    return SecurityMonitor.instance;
  }

  incrementRateLimitViolations() {
    this.metrics.rateLimitViolations++;
    this.checkThresholds();
  }

  incrementInvalidApiKeys() {
    this.metrics.invalidApiKeys++;
    this.checkThresholds();
  }

  incrementRequestSizeViolations() {
    this.metrics.requestSizeViolations++;
    this.checkThresholds();
  }

  incrementValidationErrors() {
    this.metrics.validationErrors++;
    this.checkThresholds();
  }

  incrementTotalRequests() {
    this.metrics.totalRequests++;
  }

  private checkThresholds() {
    const { rateLimitViolations, invalidApiKeys, totalRequests } = this.metrics;

    if (totalRequests > 10 && rateLimitViolations / totalRequests > 0.5) {
      this.addAlert(
        `High rate limit violation rate: ${rateLimitViolations}/${totalRequests}`
      );
    }

    if (invalidApiKeys > 10) {
      this.addAlert(
        `High number of invalid API key attempts: ${invalidApiKeys}`
      );
    }
  }

  private addAlert(message: string) {
    const timestamp = new Date().toISOString();
    const alert = `[${timestamp}] SECURITY ALERT: ${message}`;
    this.alerts.push(alert);
    console.warn(alert);

    if (this.alerts.length > 100) {
      this.alerts = this.alerts.slice(-100);
    }
  }

  private resetMetrics() {
    console.log(
      `[${new Date().toISOString()}] Security metrics reset. Previous hour stats:`,
      this.metrics
    );
    this.metrics = {
      rateLimitViolations: 0,
      invalidApiKeys: 0,
      requestSizeViolations: 0,
      validationErrors: 0,
      totalRequests: 0,
      lastReset: new Date(),
    };
  }

  getMetrics(): SecurityMetrics {
    return { ...this.metrics };
  }

  getAlerts(): string[] {
    return [...this.alerts];
  }

  trackRequest(req: Request, res: Response, next: NextFunction) {
    this.incrementTotalRequests();

    const originalSend = res.send;
    res.send = function (data) {
      const statusCode = res.statusCode;

      switch (statusCode) {
        case 429:
          SecurityMonitor.getInstance().incrementRateLimitViolations();
          break;
        case 401:
          SecurityMonitor.getInstance().incrementInvalidApiKeys();
          break;
        case 413:
          SecurityMonitor.getInstance().incrementRequestSizeViolations();
          break;
        case 400:
          SecurityMonitor.getInstance().incrementValidationErrors();
          break;
      }

      return originalSend.call(this, data);
    };

    next();
  }
}

export default SecurityMonitor;
