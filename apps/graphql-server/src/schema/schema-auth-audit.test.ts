import { describe, it, expect } from 'vitest';
import { rootSchema } from './root';

/** Root Query/Mutation fields that intentionally have no @auth directive. */
const PUBLIC_ROOT_FIELDS = new Set(['health', 'sendMagicLink', 'verifyOtp', 'refreshSession']);

function rootBlockBody(block: 'Query' | 'Mutation'): string {
  const regex = new RegExp(`type ${block} \\{([\\s\\S]*?)\\n\\}`, 'm');
  return rootSchema.match(regex)?.[1] ?? '';
}

function extractRootFields(block: 'Query' | 'Mutation'): string[] {
  const fields: string[] = [];
  let depth = 0;
  for (const line of rootBlockBody(block).split('\n')) {
    const trimmed = line.trim();
    if (depth === 0 && trimmed && !trimmed.startsWith('#') && !trimmed.startsWith('"')) {
      const nameMatch = /^([a-zA-Z][a-zA-Z0-9]*)\s*[(:@]/.exec(trimmed);
      if (nameMatch) fields.push(nameMatch[1]);
    }
    for (const ch of line) {
      if (ch === '(') depth++;
      else if (ch === ')') depth--;
    }
  }
  return fields;
}

function getRootFieldSdl(block: 'Query' | 'Mutation', field: string): string | undefined {
  const lines = rootBlockBody(block).split('\n');
  const start = lines.findIndex((line) => {
    const trimmed = line.trim();
    return (
      trimmed.startsWith(`${field}(`) ||
      trimmed.startsWith(`${field}:`) ||
      trimmed.startsWith(`${field} `)
    );
  });
  if (start === -1) return undefined;

  const collected: string[] = [];
  let depth = 0;
  for (let i = start; i < lines.length; i++) {
    const line = lines[i];
    collected.push(line);
    for (const ch of line) {
      if (ch === '(') depth++;
      else if (ch === ')') depth--;
    }
    if (depth === 0 && /:\s*[A-Za-z\[]/.test(line)) break;
  }
  return collected.join('\n');
}

describe('root schema auth audit', () => {
  it('requires @auth on every root Query field except allowlisted public fields', () => {
    const fields = extractRootFields('Query');
    for (const field of fields) {
      if (PUBLIC_ROOT_FIELDS.has(field)) continue;
      const fieldSdl = getRootFieldSdl('Query', field);
      expect(fieldSdl, `missing SDL for Query.${field}`).toBeDefined();
      expect(fieldSdl).toMatch(/@auth\(roles:/);
    }
  });

  it('requires @auth on every root Mutation field except allowlisted public auth fields', () => {
    const fields = extractRootFields('Mutation');
    for (const field of fields) {
      if (PUBLIC_ROOT_FIELDS.has(field)) continue;
      const fieldSdl = getRootFieldSdl('Mutation', field);
      expect(fieldSdl, `missing SDL for Mutation.${field}`).toBeDefined();
      expect(fieldSdl).toMatch(/@auth\(roles:/);
    }
  });
});
