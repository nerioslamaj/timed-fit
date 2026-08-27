import { CombinedGraphQLErrors, ServerError } from '@apollo/client/errors';

/** True when a query/mutation failed because the session is missing or invalid. */
export function isAuthSessionError(err: unknown): boolean {
  if (ServerError.is(err) && err.statusCode === 401) {
    return true;
  }
  if (CombinedGraphQLErrors.is(err)) {
    return err.errors.some(
      (e) => (e.extensions as { code?: string } | undefined)?.code === 'NOT_AUTHORIZED',
    );
  }
  if (err instanceof Error && err.message.includes('Session expired')) {
    return true;
  }
  return false;
}
