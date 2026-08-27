import { config } from 'dotenv';
import { resolve } from 'node:path';

const appRoot = resolve(__dirname, '..');

config({ path: resolve(appRoot, '.env') });
config({ path: resolve(appRoot, '.env.local'), override: true });
