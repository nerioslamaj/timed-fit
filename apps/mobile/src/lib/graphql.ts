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
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { isAccessTokenExpired } from './jwt';

export function resolveGraphqlUri(uri: string): string {
  if (Platform.OS !== 'android') return uri;
  if (!/localhost|127\.0\.0\.1/.test(uri)) return uri;

  const metroHost = Constants.expoConfig?.hostUri?.split(':')[0];
  const host =
    metroHost && metroHost !== 'localhost' && metroHost !== '127.0.0.1'
      ? metroHost
      : '10.0.2.2';
  return uri.replace(/localhost|127\.0\.0\.1/g, host);
}

const graphqlUri = resolveGraphqlUri(
  process.env.EXPO_PUBLIC_GRAPHQL_URI ??
    (Constants.expoConfig?.extra?.graphqlUri as string | undefined) ??
    'http://localhost:4000/graphql',
);

export function getGraphqlUri(): string {
  return graphqlUri;
}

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
        switchMap((newSession: AuthSession | null) => {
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
    const token = getAccessToken();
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
    if (!token) return;

    return from(onRefresh()).pipe(
      switchMap((newSession: AuthSession | null) => {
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

export const AUTH_CALLBACK_URL = 'timed-fit://auth/callback';
