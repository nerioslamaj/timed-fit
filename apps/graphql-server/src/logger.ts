import pino from 'pino';

/**
 * Shared structured logger. `@opentelemetry/instrumentation-pino` (enabled in instrumentation.ts)
 * auto-injects `trace_id`/`span_id` into every log line emitted inside an active span.
 */
export const logger = pino({
  level: process.env.LOG_LEVEL ?? 'info',
  transport:
    process.env.NODE_ENV === 'production'
      ? undefined
      : { target: 'pino-pretty', options: { colorize: true } },
});
