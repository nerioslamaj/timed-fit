import { describe, it, expect } from 'vitest';
import { makeExecutableSchema } from '@graphql-tools/schema';
import type { GraphQLResolveInfo } from 'graphql';
import { applyAuthDirective } from '../entities/auth/auth.directive';
import { authSchema } from '../entities/auth/auth.schema';
import type { GraphQLContext, ProfileRole } from '../context';

const baseSchema = `#graphql
  ${authSchema}

  type AthleteBox @auth(roles: [ATHLETE]) {
    value: String
  }

  type Query {
    athleteOnly: String @auth(roles: [ATHLETE])
    adminOnly: String @auth(roles: [ADMIN])
    publicField: String
    athleteBox: AthleteBox @auth(roles: [ATHLETE])
  }
`;

const fakeInfo = {} as GraphQLResolveInfo;

function makeContext(roles: ProfileRole[]): GraphQLContext {
  return {
    connectors: {
      supabase: {} as GraphQLContext['connectors']['supabase'],
      supabaseUser: null,
    },
    accessToken: 'token',
    profile: { id: 'user-1', roles },
    loaders: {} as GraphQLContext['loaders'],
  };
}

async function resolveRootField(
  schema: ReturnType<typeof applyAuthDirective>,
  fieldName: string,
  context: GraphQLContext,
): Promise<unknown> {
  const field = schema.getQueryType()!.getFields()[fieldName];
  return field.resolve!(null, {}, context, fakeInfo);
}

async function resolveAthleteBoxValue(
  schema: ReturnType<typeof applyAuthDirective>,
  context: GraphQLContext,
): Promise<unknown> {
  const box = await resolveRootField(schema, 'athleteBox', context);
  const athleteBoxType = schema.getType('AthleteBox') as {
    getFields(): Record<string, { resolve: Function }>;
  };
  return athleteBoxType.getFields().value.resolve!(box, {}, context, fakeInfo);
}

describe('applyAuthDirective', () => {
  const resolvers = {
    Query: {
      athleteOnly: () => 'athlete',
      adminOnly: () => 'admin',
      publicField: () => 'public',
      athleteBox: () => ({ value: 'boxed' }),
    },
    AthleteBox: {
      value: () => 'boxed',
    },
  };

  const schema = applyAuthDirective(makeExecutableSchema({ typeDefs: baseSchema, resolvers }));

  it('allows public fields without a profile', async () => {
    const result = await resolveRootField(schema, 'publicField', {
      ...makeContext([]),
      profile: null,
    });
    expect(result).toBe('public');
  });

  it('rejects protected fields when unauthenticated', async () => {
    await expect(
      resolveRootField(schema, 'athleteOnly', { ...makeContext([]), profile: null }),
    ).rejects.toMatchObject({ extensions: { code: 'NOT_AUTHORIZED' } });
  });

  it('rejects when profile lacks required role', async () => {
    await expect(resolveRootField(schema, 'adminOnly', makeContext(['ATHLETE']))).rejects.toMatchObject({
      extensions: { code: 'NOT_AUTHORIZED' },
    });
  });

  it('allows when profile has required role', async () => {
    const result = await resolveRootField(schema, 'athleteOnly', makeContext(['ATHLETE']));
    expect(result).toBe('athlete');
  });

  it('allows dual-role users for admin fields', async () => {
    const result = await resolveRootField(schema, 'adminOnly', makeContext(['ATHLETE', 'ADMIN']));
    expect(result).toBe('admin');
  });

  it('enforces type-level @auth on nested fields', async () => {
    await expect(resolveAthleteBoxValue(schema, makeContext(['ADMIN']))).rejects.toMatchObject({
      extensions: { code: 'NOT_AUTHORIZED' },
    });
  });
});
