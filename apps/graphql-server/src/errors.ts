import { GraphQLError } from 'graphql';
import { trace } from '@opentelemetry/api';

/**
 * Error codes for response.errors[].extensions.code (Zalando-style).
 * - NOT_FOUND: Resource missing; front-end can show 404 or retry.
 * - NOT_AUTHORIZED: Auth required or insufficient roles; front-end shows login or forbidden.
 * - BAD_USER_INPUT: Validation failures (prefer Problem types in schema for mutation inputs).
 * - INTERNAL_SERVER_ERROR: Bugs / runtime errors; front-end shows generic error or retry.
 */
export const ErrorCode = {
  NOT_FOUND: 'NOT_FOUND',
  NOT_AUTHORIZED: 'NOT_AUTHORIZED',
  BAD_USER_INPUT: 'BAD_USER_INPUT',
  INTERNAL_SERVER_ERROR: 'INTERNAL_SERVER_ERROR',
} as const;

export type ErrorCodeType = (typeof ErrorCode)[keyof typeof ErrorCode];

export function throwNotFound(message = 'Not found'): never {
  throw new GraphQLError(message, {
    extensions: { code: ErrorCode.NOT_FOUND },
  });
}

export function throwNotAuthorized(message = 'Not authorized'): never {
  throw new GraphQLError(message, {
    extensions: { code: ErrorCode.NOT_AUTHORIZED },
  });
}

export function throwBadUserInput(message: string): never {
  throw new GraphQLError(message, {
    extensions: { code: ErrorCode.BAD_USER_INPUT },
  });
}

export function throwInternal(message = 'Internal server error'): never {
  throw new GraphQLError(message, {
    extensions: { code: ErrorCode.INTERNAL_SERVER_ERROR },
  });
}

interface FormattedError {
  message: string;
  locations?: ReadonlyArray<{ line: number; column: number }>;
  path?: ReadonlyArray<string | number>;
  extensions?: Record<string, unknown>;
}

/**
 * Apollo formatError hook: preserve extensions.code on known errors; for unknown errors
 * set code to INTERNAL_SERVER_ERROR and sanitize message in production.
 */
export function formatError(
  formattedError: FormattedError,
  _error: unknown,
): FormattedError {
  const ext = formattedError.extensions ?? {};
  const code = ext.code as string | undefined;
  const isKnownCode = code && Object.values(ErrorCode).includes(code as ErrorCodeType);
  const traceId = trace.getActiveSpan()?.spanContext().traceId;

  if (isKnownCode) {
    return { ...formattedError, extensions: { ...ext, ...(traceId ? { traceId } : {}) } };
  }

  return {
    ...formattedError,
    message:
      process.env.NODE_ENV === 'production' ? 'Internal server error' : formattedError.message,
    extensions: {
      ...ext,
      code: ErrorCode.INTERNAL_SERVER_ERROR,
      ...(traceId ? { traceId } : {}),
    },
  };
}
