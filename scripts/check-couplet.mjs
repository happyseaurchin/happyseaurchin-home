/**
 * check-couplet.mjs — couplet.js reads as the connector reads (node scripts/check-couplet.mjs).
 *
 * The examples and their answers are bsp-mcp-server's own (scripts/fixtures/couplet-vectors.json, made from its
 * src/couplet.ts), copied here as couplet-vectors.json with their runner, couplet-vectors.mjs: the shapes of a couplet, who is
 * counted, what a thing was worth and SQ in both its forms. A change on either side is made on both, or this fails.
 */
import { readFileSync } from 'node:fs';
import kit from '../couplet.js';
import { check } from './couplet-vectors.mjs';
let pass = 0, fail = 0;
await check(kit, JSON.parse(readFileSync(new URL('./couplet-vectors.json', import.meta.url), 'utf8')), (what, ok, note) => { if (ok) pass++; else fail++; console.log(`  ${ok ? '✓' : '✗ FAILED'} ${what}${ok ? '' : '\n      ' + note}`); });
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
