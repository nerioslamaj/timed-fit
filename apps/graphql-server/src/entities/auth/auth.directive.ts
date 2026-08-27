import { getDirective, MapperKind, mapSchema } from '@graphql-tools/utils';
import { defaultFieldResolver, GraphQLSchema } from 'graphql';
import type { GraphQLContext, ProfileRole } from '../../context';
import { throwNotAuthorized } from '../../errors';

const AUTH_DIRECTIVE = 'auth';

/**
 * Transforms the schema so that types/fields with @auth(roles: [ProfileRole!]!) run the resolver
 * only if context.profile.roles includes at least one of the required roles; otherwise throws.
 */
export function applyAuthDirective(schema: GraphQLSchema): GraphQLSchema {
  const typeDirectiveArgumentMaps: Record<string, { roles: readonly string[] }> = {};

  return mapSchema(schema, {
    [MapperKind.OBJECT_TYPE]: (type) => {
      const authDirective = getDirective(schema, type, AUTH_DIRECTIVE)?.[0] as
        | { roles: readonly string[] }
        | undefined;
      if (authDirective?.roles) {
        typeDirectiveArgumentMaps[type.name] = { roles: authDirective.roles };
      }
      return undefined;
    },
    [MapperKind.OBJECT_FIELD]: (fieldConfig, _fieldName, typeName) => {
      const authDirective =
        (getDirective(schema, fieldConfig, AUTH_DIRECTIVE)?.[0] as
          | { roles: readonly string[] }
          | undefined) ?? typeDirectiveArgumentMaps[typeName];
      if (!authDirective?.roles?.length) return fieldConfig;

      const requiredRoles = new Set(authDirective.roles as ProfileRole[]);
      const { resolve = defaultFieldResolver } = fieldConfig;
      fieldConfig.resolve = function (source, args, context: GraphQLContext, info) {
        const profile = context.profile;
        if (!profile) {
          throwNotAuthorized('Not authorized: authentication required');
        }
        const hasRole = profile.roles.some((r) => requiredRoles.has(r));
        if (!hasRole) {
          throwNotAuthorized('Not authorized: insufficient roles');
        }
        return resolve(source, args, context, info);
      };
      return fieldConfig;
    },
  });
}
