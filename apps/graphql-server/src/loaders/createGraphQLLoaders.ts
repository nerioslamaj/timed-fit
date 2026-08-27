import type { GraphQLContext, GraphQLLoaders } from '../context';

type ContextWithoutLoaders = Omit<GraphQLContext, 'loaders'>;

/**
 * Per-request loaders to batch repeated lookups within one GraphQL execution.
 * Empty until domain entities need DataLoaders.
 */
export function createGraphQLLoaders(
  _context: ContextWithoutLoaders,
): GraphQLLoaders {
  return {};
}
