import {
  ApolloClient,
  HttpLink,
  InMemoryCache,
  ApolloLink,
} from '@apollo/client';
import { onError } from '@apollo/client/link/error';
import { CombinedGraphQLErrors, ServerError } from '@apollo/client/errors';
import { from, throwError } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import type { GraphQLFormattedError } from 'graphql';
import { isAccessTokenExpired } from './jwt';

const graphqlUri = import.meta.env.VITE_GRAPHQL_URI ?? 'http://localhost:4000/graphql';

export interface AuthSession {
  accessToken: string;
  refreshToken: string;
}

export function createApolloClient(
  getAccessToken: () => string | null,
  onRefresh: () => Promise<AuthSession | null>,
) {
  const httpLink = new HttpLink({ uri: graphqlUri });

  const authLink = new ApolloLink((operation, forward) => {
    const token = getAccessToken();
    if (token && isAccessTokenExpired(token)) {
      return from(onRefresh()).pipe(
        switchMap((newSession) => {
          const nextToken = newSession?.accessToken ?? token;
          operation.setContext({
            headers: { authorization: `Bearer ${nextToken}` },
          });
          return forward(operation);
        }),
      );
    }
    if (token) {
      operation.setContext({
        headers: { authorization: `Bearer ${token}` },
      });
    }
    return forward(operation);
  });

  const errorLink = onError(({ error, operation, forward }) => {
    const isAuthError = ServerError.is(error) && error.statusCode === 401;
    const isNotAuthorized =
      CombinedGraphQLErrors.is(error) &&
      error.errors.some(
        (e: GraphQLFormattedError) =>
          (e.extensions as { code?: string } | undefined)?.code === 'NOT_AUTHORIZED',
      );

    if (!isAuthError && !isNotAuthorized) {
      return;
    }

    return from(onRefresh()).pipe(
      switchMap((newSession) => {
        if (!newSession) {
          return throwError(() => new Error('Session expired; sign in again.'));
        }
        operation.setContext({
          headers: {
            ...operation.getContext().headers,
            authorization: `Bearer ${newSession.accessToken}`,
          },
        });
        return forward(operation);
      }),
    );
  });

  return new ApolloClient({
    link: authLink.concat(errorLink).concat(httpLink),
    cache: new InMemoryCache(),
  });
}
