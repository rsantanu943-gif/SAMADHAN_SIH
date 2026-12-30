// Simple structured logging for Samadhan360 diagnostics
export const logger = {
  error: (message: string, context?: Record<string, any>) => {
    console.error(`[ERROR] ${new Date().toISOString()}: ${message}`, context || "");
    // Future: Integrate with external error monitoring (e.g., Sentry)
  },
  warn: (message: string, context?: Record<string, any>) => {
    console.warn(`[WARN] ${new Date().toISOString()}: ${message}`, context || "");
  },
  info: (message: string, context?: Record<string, any>) => {
    console.info(`[INFO] ${new Date().toISOString()}: ${message}`, context || "");
  }
};
