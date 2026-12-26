import path from 'node:path';
import { fileURLToPath } from 'node:url';
export const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
export const DATA = process.env.DATA_DIR || path.join(ROOT, 'data');
