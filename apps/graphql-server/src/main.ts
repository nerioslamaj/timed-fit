import './env';

import cors from 'cors';
import express from 'express';
import http from 'node:http';
import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@as-integrations/express5';
import { ApolloServerPluginDrainHttpServer } from '@apollo/server/plugin/drainHttpServer';
import { makeExecutableSchema } from '@graphql-tools/schema';
import { applyAuthDirective } from './entities/auth/auth.directive';
import { createSupabaseConnector } from './connectors/supabase';
import type { GraphQLContext, ProfileRole } from './context';
import { createGraphQLLoaders } from './loaders/createGraphQLLoaders';
import { formatError } from './errors';
import { observabilityPlugin } from './plugins/observability.plugin';
import { logger } from './logger';
import { resolvers } from './resolvers';
import { typeDefs } from './schema';

async function loadProfileForContext(
  supabaseUser: NonNullable<GraphQLContext['connectors']['supabaseUser']>,
): Promise<GraphQLContext['profile']> {
  const { data, error } = await supabaseUser.from('profiles').select('id, roles').single();
  if (error || !data?.id) return null;
  const roles = ((data.roles ?? []) as string[]).map((r) =>
    typeof r === 'string' ? (r.toUpperCase() as ProfileRole) : (r as ProfileRole),
  );
  return { id: data.id, roles };
}

async function main() {
  let schema = makeExecutableSchema({ typeDefs, resolvers });
  schema = applyAuthDirective(schema);

  const app = express();
  const httpServer = http.createServer(app);
  const port = Number(process.env.PORT) || 4000;

  const server = new ApolloServer<GraphQLContext>({
    schema,
    formatError,
    plugins: [ApolloServerPluginDrainHttpServer({ httpServer }), observabilityPlugin],
  });
  await server.start();

  app.get('/health', (_req, res) => {
    res.status(200).type('text/plain').send('ok');
  });

  app.use(
    '/graphql',
    cors<cors.CorsRequest>(),
    express.json(),
    expressMiddleware(server, {
      context: async ({ req }): Promise<GraphQLContext> => {
        const authHeader = req.headers.authorization;
        const accessToken =
          typeof authHeader === 'string' && authHeader.startsWith('Bearer ')
            ? authHeader.slice(7)
            : null;
        const connectors = createSupabaseConnector(accessToken);
        let profile: GraphQLContext['profile'] = null;
        if (connectors.supabaseUser) {
          profile = await loadProfileForContext(connectors.supabaseUser);
        }
        const baseContext = {
          connectors,
          accessToken,
          profile,
        };
        return {
          ...baseContext,
          loaders: createGraphQLLoaders(baseContext),
        };
      },
    }),
  );

  await new Promise<void>((resolve) => {
    httpServer.listen({ port }, resolve);
  });
  logger.info({ port }, `GraphQL server ready at http://localhost:${port}/graphql`);
}

main().catch((err) => {
  logger.error({ err }, 'GraphQL server failed to start');
  process.exit(1);
});
