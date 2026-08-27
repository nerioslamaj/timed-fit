/**
 * Writes merged GraphQL SDL for client code generation (mobile + admin).
 * Must be run with cwd `apps/graphql-server` (see nx target `export-schema`).
 */
import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { printSchema } from 'graphql';
import { makeExecutableSchema } from '@graphql-tools/schema';
import { applyAuthDirective } from '../src/entities/auth/auth.directive';
import { resolvers } from '../src/resolvers/index';
import { typeDefs } from '../src/schema/index';

let schema = makeExecutableSchema({ typeDefs, resolvers });
schema = applyAuthDirective(schema);

const sdl = `${printSchema(schema)}\n`;
const outputs = [
  path.resolve(process.cwd(), '../mobile/schema.graphql'),
  path.resolve(process.cwd(), '../admin/schema.graphql'),
];
for (const outPath of outputs) {
  writeFileSync(outPath, sdl, 'utf8');
  console.log(`Wrote ${outPath}`);
}
